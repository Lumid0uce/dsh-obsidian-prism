import test from 'node:test'
import assert from 'node:assert/strict'
import { codexFlowSnapshot, normalizeCodexFlowState } from '../src/client/features/codex-flow.js'

function node(attrs = {}, turn = false) {
  return {
    matches(selector) { return turn && selector === '[data-turn-process]' },
    getAttribute(name) { return attrs[name] ?? null },
  }
}

test('CodexFlow maps DSH process statuses to stable visual states', () => {
  assert.equal(normalizeCodexFlowState(node({ 'data-status': 'running' })), 'running')
  assert.equal(normalizeCodexFlowState(node({ 'data-state': 'completed' })), 'done')
  assert.equal(normalizeCodexFlowState(node({ 'data-status': 'failed' })), 'error')
  assert.equal(normalizeCodexFlowState(node({ 'aria-busy': 'true' })), 'running')
  assert.equal(normalizeCodexFlowState(node({})), 'idle')
})

test('CodexFlow snapshot remains DOM-only and preserves process type', () => {
  const snapshot = codexFlowSnapshot([
    node({ 'data-status': 'completed' }),
    node({ 'data-chat-running': '1' }, true),
  ])
  assert.deepEqual(snapshot, [{ state: 'done', type: 'step' }, { state: 'running', type: 'turn' }])
})
