/**
 * Prism Dock AI Prompt Enhancer Configuration Card (`src/client/features/prompt-enhancer-ui.js`).
 *
 * Pure DOM (no raw HTML injection, zero runtime dependencies), unified with Prism Dock's
 * frosted-glass subcard materials, dark/light polarity, and lossless teardown.
 * Talks exclusively to the authenticated host route `/api/dsh-obsidian-prism/prompt-enhancer/*`
 * so custom API keys are never persisted in browser `localStorage`.
 */

const PEUI_API_BASE = '/api/dsh-obsidian-prism/prompt-enhancer'
const PEUI_CTX_CHOICES = Object.freeze([0, 2, 3, 5])
const PEUI_PROTO_CHOICES = Object.freeze([
  ['openai-compat', 'peProtoOpenai'],
  ['anthropic', 'peProtoAnthropic'],
  ['gemini', 'peProtoGemini'],
])

function peuiFmt(tpl, vars) {
  let out = String(tpl || '')
  if (!vars || typeof vars !== 'object') return out
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll(`{${k}}`, String(v ?? ''))
  }
  return out
}

export function createPromptEnhancerStudioCard(opts = {}) {
  const doc = opts.document || (typeof document !== 'undefined' ? document : null)
  const win = opts.window || (typeof window !== 'undefined' ? window : globalThis)
  const t = typeof opts.t === 'function' ? opts.t : (k) => k
  const fetchFn = typeof opts.fetchImpl === 'function'
    ? opts.fetchImpl
    : (typeof win?.fetch === 'function' && !/^https?:\/\/example\.invalid\b/i.test(String(win?.location?.origin || ''))
      ? win.fetch.bind(win)
      : null)

  let disposed = false
  let statusCtl = null
  let actionCtl = null
  let configRevision = 0
  const state = {
    loading: false,
    routeMissing: false,
    dshLlmAvailable: true,
    models: [],
    recommended: null,
    activeModel: '',
    config: {
      backend: 'dsh',
      dshProvider: '',
      dshModel: '',
      customProtocol: 'openai-compat',
      customBaseUrl: '',
      customApiKeyMasked: '',
      hasCustomApiKey: false,
      customModel: '',
      maxContextTurns: 3,
      autoFallbackLocal: true,
    },
    // /status and partial saves return the entire committed config. Keep the
    // custom form separate until the user explicitly saves that form.
    draft: {},
    draftCustomApiKey: '',
    clearCustomApiKey: false,
    statusText: '',
    statusTone: '',
    busy: false,
    savingCustom: false,
  }

  const root = doc.createElement('div')
  root.className = 'op-we-subcard op-pe-ai-card'
  root.setAttribute('data-testid', 'prism-pe-ai-card')

  const mk = (tag, cls, text) => {
    const el = doc.createElement(tag)
    if (cls) el.className = cls
    if (text !== undefined) el.textContent = text
    return el
  }

  const abortCtl = (slot) => {
    if (slot === 'status') {
      if (statusCtl) { try { statusCtl.abort() } catch { /* ignore */ }; statusCtl = null }
    } else if (slot === 'action') {
      if (actionCtl) { try { actionCtl.abort() } catch { /* ignore */ }; actionCtl = null }
    } else {
      if (statusCtl) { try { statusCtl.abort() } catch { /* ignore */ }; statusCtl = null }
      if (actionCtl) { try { actionCtl.abort() } catch { /* ignore */ }; actionCtl = null }
    }
  }

  const apiCall = async (subPath, init = {}, slot = 'action') => {
    if (!fetchFn) {
      const err = new Error('fetch unavailable')
      err.code = 'fetch_unavailable'
      throw err
    }
    abortCtl(slot)
    const ctl = new AbortController()
    if (slot === 'status') statusCtl = ctl
    else actionCtl = ctl
    try {
      const res = await fetchFn(`${PEUI_API_BASE}${subPath}`, {
        ...init,
        signal: ctl.signal,
      })
      let data = null
      try { data = await res.json() } catch { data = null }
      if (ctl.signal.aborted) throw Object.assign(new Error('Cancelled'), { name: 'AbortError' })
      if (!res.ok || data?.ok === false) {
        const err = new Error(data?.error || `HTTP ${res.status}`)
        err.status = res.status
        err.code = data?.code || (res.status === 404 ? 'route_not_found' : `http_${res.status}`)
        throw err
      }
      return data || { ok: true }
    } finally {
      if (slot === 'status' && statusCtl === ctl) statusCtl = null
      else if (slot !== 'status' && actionCtl === ctl) actionCtl = null
    }
  }

  const currentConfig = () => ({ ...state.config, ...state.draft })
  const endpointChanged = (url, protocol) =>
    url.trim() !== state.config.customBaseUrl.trim() || protocol !== state.config.customProtocol
  const notifyConfig = () => {
    const { maxContextTurns, autoFallbackLocal } = state.config
    const CustomEventCtor = doc.defaultView?.CustomEvent || win?.CustomEvent
    if (typeof CustomEventCtor === 'function') {
      doc.dispatchEvent?.(new CustomEventCtor('prism:prompt-enhancer-config', {
        detail: { maxContextTurns, autoFallbackLocal },
      }))
    }
  }

  const applyServerStatus = (data, applyConfig = true) => {
    state.routeMissing = false
    state.dshLlmAvailable = data?.dshLlmAvailable !== false
    state.models = Array.isArray(data?.models) ? data.models : []
    state.recommended = data?.recommended || null
    state.activeModel = String(data?.activeModel || '')
    if (applyConfig && data?.config && typeof data.config === 'object') {
      state.config = { ...state.config, ...data.config }
    }
  }

  const refreshStatus = async (force = false) => {
    if (disposed || !fetchFn || state.busy || state.loading) return
    const rev = configRevision
    state.loading = true
    render()
    try {
      const data = await apiCall(`/status${force ? '?refresh=1' : ''}`, { method: 'GET' }, 'status')
      if (disposed) return
      applyServerStatus(data, rev === configRevision)
      if (force) {
        state.statusText = ''
        state.statusTone = ''
      }
    } catch (err) {
      if (disposed || err?.name === 'AbortError') return
      if (err?.status === 404 || err?.code === 'route_not_found') {
        state.routeMissing = true
        state.statusText = t('peHostRouteMissing')
        state.statusTone = 'error'
      } else {
        state.statusText = String(err?.message || 'Failed to load AI config')
        state.statusTone = 'error'
      }
    } finally {
      if (!disposed) {
        state.loading = false
        render()
      }
    }
  }

  const savePatch = async (patch, silent = false) => {
    if (disposed || !fetchFn || state.busy) return false
    state.busy = true
    state.savingCustom = patch.backend === 'custom'
    state.statusText = ''
    render()
    try {
      const data = await apiCall('/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      }, 'action')
      if (disposed) return false
      if (!data?.config || typeof data.config !== 'object') throw new Error('Invalid configuration response')
      configRevision += 1
      state.config = { ...state.config, ...data.config }
      state.routeMissing = false
      if (patch.backend) delete state.draft.backend
      if (patch.backend === 'custom') {
        state.draft = {}
        state.draftCustomApiKey = ''
        state.clearCustomApiKey = false
      }
      notifyConfig()
      if (!silent) {
        state.statusText = t('peSavedNotice')
        state.statusTone = 'ok'
      }
      return true
    } catch (err) {
      if (disposed || err?.name === 'AbortError') return false
      state.statusText = err?.status === 404 ? t('peHostRouteMissing') : String(err?.message || 'Save failed')
      state.statusTone = 'error'
      return false
    } finally {
      if (!disposed) {
        state.busy = false
        state.savingCustom = false
        render()
      }
    }
  }

  const buildSavePayload = () => {
    const c = currentConfig()
    if (c.backend === 'dsh') return { backend: 'dsh', dshProvider: c.dshProvider, dshModel: c.dshModel }
    const payload = {
      backend: c.backend,
      customProtocol: c.customProtocol,
      customBaseUrl: c.customBaseUrl,
      customModel: c.customModel,
    }
    if (state.draftCustomApiKey.trim()) {
      payload.customApiKey = state.draftCustomApiKey.trim()
    } else if (state.clearCustomApiKey || endpointChanged(c.customBaseUrl, c.customProtocol)) {
      payload.clearCustomApiKey = true
    }
    return payload
  }

  const runTest = async () => {
    if (disposed || !fetchFn || state.busy) return
    state.busy = true
    state.statusText = t('peTestingNotice')
    state.statusTone = ''
    render()
    try {
      const data = await apiCall('/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildSavePayload()),
      })
      if (disposed) return
      const ms = Number(data?.latencyMs) || 0
      const c = currentConfig()
      const model = String(data?.model || (c.backend === 'custom' ? c.customModel : c.dshModel) || 'OK')
      state.statusText = peuiFmt(t('peTestOk'), { ms, model })
      state.statusTone = 'ok'
    } catch (err) {
      if (disposed || err?.name === 'AbortError') return
      const msg = err?.status === 404 ? t('peHostRouteMissing') : String(err?.message || 'Error')
      state.statusText = peuiFmt(t('peTestFail'), { err: msg })
      state.statusTone = 'error'
    } finally {
      if (!disposed) {
        state.busy = false
        render()
      }
    }
  }

  const renderSeg = (items, currentVal, onPick) => {
    const box = mk('div', 'seg')
    for (const [val, label] of items) {
      const btn = mk('button', 'seg-btn', label)
      btn.type = 'button'
      btn.disabled = state.busy
      btn.setAttribute('aria-pressed', currentVal === val ? 'true' : 'false')
      if (currentVal === val) btn.classList.add('active')
      btn.addEventListener('click', () => {
        if (currentVal === val || state.busy) return
        onPick(val)
      })
      box.appendChild(btn)
    }
    return box
  }

  const renderField = (labelText, controlEl) => {
    const wrap = mk('div', 'op-pe-field')
    const lbl = mk('div', 'op-pe-field-lbl', labelText)
    wrap.append(lbl, controlEl)
    return wrap
  }

  const render = () => {
    if (disposed) return
    const focused = root.getRootNode?.().activeElement
    const editing = focused?.tagName === 'INPUT' && root.contains(focused)
      ? { type: focused.type, start: focused.selectionStart, end: focused.selectionEnd }
      : null
    while (root.firstChild) root.removeChild(root.firstChild)

    const c = currentConfig()
    const head = mk('div', 'op-pe-card-head')
    const titleWrap = mk('div', 'op-pe-card-titles')
    titleWrap.append(
      mk('div', 'op-pe-card-title', t('peCardTitle')),
      mk('div', 'op-pe-card-sub', t('peCardSub')),
    )
    const autoLabel = [state.recommended?.provider, state.recommended?.model].filter(Boolean).join(' / ')
    const badgeModel = c.backend === 'custom'
      ? (c.customModel || 'Custom')
      : (c.dshModel ? [c.dshProvider, c.dshModel].filter(Boolean).join(' / ') : autoLabel)
    if (badgeModel) {
      const badge = mk('span', 'op-pe-model-badge', badgeModel.length > 24 ? `${badgeModel.slice(0, 22)}…` : badgeModel)
      badge.title = badgeModel
      head.append(titleWrap, badge)
    } else {
      head.append(titleWrap)
    }
    root.appendChild(head)

    // 1. Inference backend switch (`dsh` vs `custom`)
    root.appendChild(renderField(
      t('peBackendLabel'),
      renderSeg(
        [
          ['dsh', t('peBackendDsh')],
          ['custom', t('peBackendCustom')],
        ],
        c.backend,
        (next) => {
          if (next === 'dsh') {
            void savePatch({ backend: 'dsh' }, true)
          } else {
            state.draft.backend = next
            state.statusText = ''
            render()
          }
        },
      ),
    ))

    // 2. Backend-specific controls
    if (c.backend === 'dsh') {
      const modelRow = mk('div', 'op-pe-select-row')
      const sel = doc.createElement('select')
      sel.className = 'op-we-input op-pe-select'
      sel.disabled = state.busy
      sel.setAttribute('aria-label', t('peModelLabel'))

      const autoOpt = doc.createElement('option')
      autoOpt.value = ''
      autoOpt.textContent = state.recommended?.model
        ? peuiFmt(t('peModelAutoPicked'), { model: autoLabel })
        : t('peModelAuto')
      sel.appendChild(autoOpt)

      const curVal = c.dshProvider && c.dshModel ? `${c.dshProvider}/${c.dshModel}` : ''
      let foundCurrent = !curVal
      for (const m of state.models) {
        const val = `${m.provider}/${m.model}`
        const opt = doc.createElement('option')
        opt.value = val
        const label = m.name && m.name !== m.model ? `${m.name} (${m.provider})` : `${m.model} (${m.provider})`
        opt.textContent = label
        if (val === curVal) foundCurrent = true
        sel.appendChild(opt)
      }
      if (!foundCurrent && curVal) {
        const extra = doc.createElement('option')
        extra.value = curVal
        extra.textContent = curVal
        sel.appendChild(extra)
      }
      sel.value = curVal
      sel.addEventListener('change', () => {
        const v = sel.value
        const slash = v.indexOf('/')
        void savePatch({
          backend: 'dsh',
          dshProvider: slash > 0 ? v.slice(0, slash) : '',
          dshModel: slash > 0 ? v.slice(slash + 1) : v,
        })
      })

      const refreshBtn = mk('button', 'op-we-btn op-we-btn-sm', t('peRefreshModels'))
      refreshBtn.type = 'button'
      refreshBtn.disabled = state.loading || state.busy
      refreshBtn.addEventListener('click', () => { void refreshStatus(true) })

      modelRow.append(sel, refreshBtn)
      root.appendChild(renderField(t('peModelLabel'), modelRow))
      root.appendChild(mk('div', 'op-pe-card-sub', t('peModelNotice')))

      if (!state.loading && state.models.length === 0 && !state.routeMissing) {
        const hint = mk('div', 'op-we-status-line', t('peNoDshModels'))
        root.appendChild(hint)
      }
    } else {
      // Custom fast endpoint form
      root.appendChild(renderField(
        t('peProtoLabel'),
        renderSeg(
          PEUI_PROTO_CHOICES.map(([id, k]) => [id, t(k)]),
          c.customProtocol,
          (next) => {
            state.draft.backend = 'custom'
            if (next !== c.customProtocol) state.draftCustomApiKey = ''
            state.draft.customProtocol = next
            render()
          },
        ),
      ))

      const urlIn = doc.createElement('input')
      urlIn.type = 'url'
      urlIn.className = 'op-we-input'
      urlIn.placeholder = t('peBaseUrlPh')
      urlIn.setAttribute('aria-label', t('peBaseUrlLabel'))
      urlIn.disabled = state.savingCustom
      urlIn.value = c.customBaseUrl || ''
      root.appendChild(renderField(t('peBaseUrlLabel'), urlIn))

      const keyIn = doc.createElement('input')
      keyIn.type = 'password'
      keyIn.autocomplete = 'off'
      keyIn.className = 'op-we-input'
      keyIn.setAttribute('aria-label', t('peApiKeyLabel'))
      keyIn.disabled = state.savingCustom
      keyIn.value = state.draftCustomApiKey
      root.appendChild(renderField(t('peApiKeyLabel'), keyIn))

      const keyHint = mk('div', 'op-pe-card-sub')
      keyHint.setAttribute('role', 'status')
      const clearBtn = mk('button', 'op-we-btn op-we-btn-sm', t('peClearApiKey'))
      clearBtn.type = 'button'
      clearBtn.disabled = state.savingCustom
      const updateKeyHint = () => {
        const changed = endpointChanged(urlIn.value, c.customProtocol)
        const canReuse = !changed && !state.clearCustomApiKey && c.hasCustomApiKey
        keyIn.placeholder = canReuse && c.customApiKeyMasked
          ? peuiFmt(t('peApiKeySavedPh'), { mask: c.customApiKeyMasked })
          : t('peApiKeyPh')
        clearBtn.hidden = !c.hasCustomApiKey || changed
        clearBtn.setAttribute('aria-pressed', String(state.clearCustomApiKey))
        keyHint.textContent = changed && c.hasCustomApiKey ? t('peKeyChangeHint')
          : state.clearCustomApiKey ? t('peClearKeyHint') : ''
        keyHint.hidden = !keyHint.textContent
      }
      urlIn.addEventListener('input', () => {
        if (urlIn.value.trim() !== currentConfig().customBaseUrl.trim()) {
          // A typed key belongs only to the endpoint it was entered for.
          keyIn.value = state.draftCustomApiKey = ''
        }
        state.draft.backend = 'custom'
        state.draft.customBaseUrl = urlIn.value
        updateKeyHint()
      })
      keyIn.addEventListener('input', () => {
        state.draft.backend = 'custom'
        state.draft.customBaseUrl = urlIn.value
        state.draft.customProtocol = c.customProtocol
        state.draftCustomApiKey = keyIn.value
        if (keyIn.value.trim()) state.clearCustomApiKey = false
        updateKeyHint()
      })
      clearBtn.addEventListener('click', () => {
        state.draft.backend = 'custom'
        state.clearCustomApiKey = !state.clearCustomApiKey
        keyIn.value = state.draftCustomApiKey = ''
        updateKeyHint()
      })
      updateKeyHint()
      root.append(keyHint, clearBtn)

      const modIn = doc.createElement('input')
      modIn.type = 'text'
      modIn.className = 'op-we-input'
      modIn.placeholder = t('peCustomModelPh')
      modIn.setAttribute('aria-label', t('peCustomModelLabel'))
      modIn.disabled = state.savingCustom
      modIn.value = c.customModel || ''
      modIn.addEventListener('input', () => {
        state.draft.backend = 'custom'
        state.draft.customModel = modIn.value
      })
      root.appendChild(renderField(t('peCustomModelLabel'), modIn))
    }

    // 3. Context turns budget
    root.appendChild(renderField(
      t('peCtxTurnsLabel'),
      renderSeg(
        PEUI_CTX_CHOICES.map((n) => [String(n), n === 0 ? t('peCtxTurnsOff') : peuiFmt(t('peCtxTurnsN'), { n })]),
        String(c.maxContextTurns ?? 3),
        (next) => {
          void savePatch({ maxContextTurns: Number(next) }, true)
        },
      ),
    ))
    root.appendChild(mk('div', 'op-pe-card-sub', t('peContextNotice')))

    // 4. Auto-fallback toggle
    const fbRow = mk('div', 'op-pe-toggle-row')
    const fbText = mk('div', 'op-pe-toggle-text')
    fbText.append(
      mk('div', 'op-pe-field-lbl', t('peAutoFallbackLabel')),
      mk('div', 'op-pe-card-sub', t('peAutoFallbackDesc')),
    )
    const fbSwitch = mk('button', 'switch')
    fbSwitch.type = 'button'
    fbSwitch.setAttribute('role', 'switch')
    fbSwitch.setAttribute('aria-label', t('peAutoFallbackLabel'))
    fbSwitch.disabled = state.busy
    fbSwitch.setAttribute('aria-checked', c.autoFallbackLocal !== false ? 'true' : 'false')
    fbSwitch.addEventListener('click', () => {
      void savePatch({ autoFallbackLocal: c.autoFallbackLocal === false }, true)
    })
    fbRow.append(fbText, fbSwitch)
    root.appendChild(fbRow)

    // 5. Actions: Save + Test Latency
    const btnRow = mk('div', 'op-we-btn-row')
    if (c.backend === 'custom') {
      const saveBtn = mk('button', 'op-we-btn op-we-btn-primary', t('peSaveBtn'))
      saveBtn.type = 'button'
      saveBtn.disabled = state.busy || state.loading || !fetchFn
      saveBtn.addEventListener('click', () => { void savePatch(buildSavePayload(), false) })
      btnRow.appendChild(saveBtn)
    }
    const testBtn = mk('button', 'op-we-btn', t('peTestBtn'))
    testBtn.type = 'button'
    testBtn.disabled = state.busy || state.loading || !fetchFn
    testBtn.addEventListener('click', () => { void runTest() })
    btnRow.appendChild(testBtn)
    root.appendChild(btnRow)

    if (state.statusText) {
      const statusEl = mk('div', 'op-we-status-line', state.statusText)
      if (state.statusTone) statusEl.setAttribute('data-tone', state.statusTone)
      root.appendChild(statusEl)
    }
    if (editing) {
      const input = root.querySelector(`input[type="${editing.type}"]`)
      input?.focus({ preventScroll: true })
      if (editing.start != null) input?.setSelectionRange(editing.start, editing.end)
    }
  }

  render()
  if (fetchFn) void refreshStatus(false)

  return {
    element: root,
    refresh: () => refreshStatus(true),
    dispose() {
      disposed = true
      abortCtl('all')
      state.draftCustomApiKey = ''
      const key = root.querySelector('input[type="password"]')
      if (key) key.value = ''
    },
  }
}
