/**
 * Page lifecycle + DSH host hot-reload bridge.
 *
 * A normal page refresh creates a new client realm, but a soft rebuild can keep
 * the old realm alive for a moment.  The pagehide hook lets the Prism owner
 * tear down every listener/surface before that happens.  The host bridge uses
 * dsh-unlag's documented reload endpoint when it is available; it never turns
 * a failed host request into a destructive navigation.
 */

const HOST_RELOAD_PATH = '/dsh-unlag/reload'

function defaultFetch() {
  try {
    return typeof fetch === 'function' ? fetch.bind(globalThis) : null
  } catch {
    return null
  }
}

function defaultLocation() {
  try {
    return typeof location !== 'undefined' ? location : null
  } catch {
    return null
  }
}

function refreshPage(locationLike) {
  if (locationLike && typeof locationLike.reload === 'function') {
    locationLike.reload()
    return true
  }
  if (locationLike && typeof locationLike.replace === 'function' && typeof locationLike.href === 'string') {
    locationLike.replace(locationLike.href)
    return true
  }
  return false
}

function requestId(now) {
  let stamp = 0
  try { stamp = Number(now?.()) || Date.now() } catch { stamp = Date.now() }
  return `dsh-obsidian-prism:${stamp}`
}

/**
 * Create a safe, single-flight bridge to DSH's running-plugin replacement.
 * The dependencies are injectable so the contract can be tested without a
 * desktop window or a network request.
 */
export function createHostHotReloadBridge({
  fetchImpl = defaultFetch(),
  locationLike = defaultLocation(),
  now = Date.now,
  reloadPath = HOST_RELOAD_PATH,
} = {}) {
  let disposed = false
  let inFlight = null
  let wantRefresh = false

  const reloadHost = ({ refresh = true } = {}) => {
    if (disposed) return Promise.resolve({ ok: false, status: 'disposed' })
    if (inFlight) {
      wantRefresh = wantRefresh || Boolean(refresh)
      return inFlight
    }
    if (typeof fetchImpl !== 'function') {
      return Promise.resolve({ ok: false, status: 'unavailable', reason: 'fetch-unavailable' })
    }

    wantRefresh = Boolean(refresh)
    const url = `${reloadPath}?requestId=${encodeURIComponent(requestId(now))}`
    inFlight = (async () => {
      try {
        const response = await fetchImpl(url, {
          method: 'POST',
          cache: 'no-store',
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json', 'x-dsh-unlag': '1' },
          // Current dsh-unlag accepts the same switch shape as its refresh
          // button. Older hosts ignore the extra fields and keep the request
          // backward-compatible with the empty-body contract.
          body: JSON.stringify({ plugins: true, page: true }),
        })
        const contentType = typeof response.headers?.get === 'function'
          ? String(response.headers.get('content-type') || '')
          : ''
        const nonJsonHeader = Boolean(contentType && !/\bjson\b/i.test(contentType))
        let data = null
        if (!nonJsonHeader) {
          try { data = await response.json() } catch { /* non-JSON host errors stay observable */ }
        }
        if (!response.ok) {
          return { ok: false, status: 'failed', httpStatus: response.status, data }
        }
        if (nonJsonHeader || !data || typeof data !== 'object' || Array.isArray(data)) {
          return { ok: false, status: 'unavailable', httpStatus: response.status, reason: 'non-json-response' }
        }

        const pending = Array.isArray(data?.pending) ? data.pending.slice() : []
        const restartReason = typeof data?.restartReason === 'string' ? data.restartReason : ''
        const status = typeof data?.status === 'string' ? data.status : 'done'
        const replaceable = pending.length === 0 && restartReason === ''
          && (status === 'done' || status === 'ok')
        let reloaded = false
        if (!disposed && replaceable && wantRefresh) reloaded = refreshPage(locationLike)
        return {
          ok: true,
          status,
          replaceable,
          reloaded,
          pending,
          restartReason,
          operationId: typeof data?.operationId === 'number' ? data.operationId : null,
          data,
        }
      } catch (error) {
        return { ok: false, status: 'lost', error: error?.message || String(error) }
      } finally {
        inFlight = null
        wantRefresh = false
      }
    })()
    return inFlight
  }

  return {
    reloadHost,
    dispose() {
      disposed = true
    },
    isDisposed() {
      return disposed
    },
  }
}

/** Attach a non-cancelable page lifecycle hook and return its cleanup. */
export function attachPageReloadLifecycle(windowLike, dispose, { hotReload = null, locationLike = defaultLocation(), isEnabled = null } = {}) {
  if (!windowLike || typeof windowLike.addEventListener !== 'function' || typeof dispose !== 'function') {
    return () => {}
  }
  const onPageHide = () => {
    try { dispose() } catch { /* teardown is best-effort during navigation */ }
  }
  const onRefreshGesture = (event) => {
    if (!hotReload || event?.defaultPrevented || event?.repeat || event?.isComposing || event?.keyCode === 229) return
    if (typeof isEnabled === 'function' && !isEnabled()) return
    const key = String(event?.key || '').toLowerCase()
    const ctrlRefresh = key === 'r' && (event?.ctrlKey || event?.metaKey)
      && !event?.altKey && !event?.shiftKey
    const f5Refresh = String(event?.key || '') === 'F5'
      && !event?.ctrlKey && !event?.altKey && !event?.shiftKey && !event?.metaKey
    if (!ctrlRefresh && !f5Refresh) return
    event.preventDefault?.()
    Promise.resolve(hotReload.reloadHost({ refresh: true })).then((result) => {
      // If dsh-unlag is absent, preserve the normal refresh gesture. A pending
      // host response is intentionally not followed by a stale-page reload.
      if (!result?.ok && result?.status !== 'disposed') refreshPage(locationLike)
    }).catch(() => refreshPage(locationLike))
  }
  windowLike.addEventListener('pagehide', onPageHide, { once: true })
  if (hotReload && typeof hotReload.reloadHost === 'function') {
    windowLike.addEventListener('keydown', onRefreshGesture, true)
  }
  return () => {
    try { windowLike.removeEventListener('pagehide', onPageHide) } catch { /* ignore */ }
    try { windowLike.removeEventListener('keydown', onRefreshGesture, true) } catch { /* ignore */ }
  }
}

