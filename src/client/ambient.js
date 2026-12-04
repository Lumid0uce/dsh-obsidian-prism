/**
 * Phase 1 GPU-composited bottom aura mount (`#dsh-prism-aura`).
 * Zero JavaScript animation loops — cleanly removed on plugin dispose.
 */

const AURA_ID = 'dsh-prism-aura'

export function mountAmbientAura() {
  if (typeof document === 'undefined' || !document.body) {
    return () => {}
  }
  let node = document.getElementById(AURA_ID)
  if (!node) {
    node = document.createElement('div')
    node.id = AURA_ID
    node.setAttribute('aria-hidden', 'true')
    document.body.appendChild(node)
  }
  return () => {
    try {
      const current = document.getElementById(AURA_ID)
      if (current && current.parentNode) current.parentNode.removeChild(current)
    } catch {
      // ignore teardown errors
    }
  }
}
