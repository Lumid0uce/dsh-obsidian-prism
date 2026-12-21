import test from 'node:test'
import assert from 'node:assert/strict'
import { buildPromptFollowupKeys, buildPromptHints, buildPromptScaffold, formatPromptFollowups, formatPromptHints, hasPromptGoalSignal, normalizePromptScaffoldPreset } from '../src/client/features/prompt-hints.js'

test('prompt hints expose a complete checklist for an empty draft', () => {
  assert.deepEqual(buildPromptHints(''), [
    'promptHintGoal', 'promptHintContext', 'promptHintConstraints', 'promptHintFormat',
  ])
})

test('prompt hints identify missing structure without rewriting text', () => {
  const draft = 'Please fix this bug'
  const hints = buildPromptHints(draft)
  assert.ok(!hints.includes('promptHintGoal'))
  assert.ok(hints.includes('promptHintContext'))
  assert.ok(hints.includes('promptHintConstraints'))
  assert.ok(hints.includes('promptHintFormat'))
  assert.equal(draft, 'Please fix this bug')
})

test('prompt goal detection handles adjacent CJK verbs without a word-boundary false negative', () => {
  assert.equal(hasPromptGoalSignal('请帮我修复这个 bug'), true)
  assert.equal(buildPromptHints('请帮我修复这个 bug').includes('promptHintGoal'), false)
  assert.equal(hasPromptGoalSignal('Please fix this bug'), true)
})

test('prompt hints format through the supplied translator', () => {
  const labels = { promptHintGoal: 'Goal', promptHintReady: 'Ready' }
  assert.equal(formatPromptHints(['promptHintGoal', 'promptHintReady'], key => labels[key]), '• Goal\n• Ready')
})

test('prompt scaffold is deterministic and leaves the source draft untouched', () => {
  const draft = '请帮我修复这个 bug'
  const labels = {
    promptHintGoal: '目标', promptHintContext: '背景', promptHintConstraints: '约束', promptHintFormat: '格式', promptHintsDraft: '草稿',
  }
  assert.equal(buildPromptScaffold(draft, key => labels[key]), '目标:\n\n背景:\n\n约束:\n\n格式:\n\n草稿:\n请帮我修复这个 bug')
  assert.equal(draft, '请帮我修复这个 bug')
})

test('prompt scaffold presets stay bounded and expose debug/planning sections', () => {
  assert.equal(normalizePromptScaffoldPreset('DEBUG'), 'debug')
  assert.equal(normalizePromptScaffoldPreset('unknown'), 'general')
  const t = key => key
  assert.match(buildPromptScaffold('', t, 'debug'), /promptHintReproduction:/)
  assert.match(buildPromptScaffold('', t, 'planning'), /promptHintMilestones:/)
})

test('prompt follow-up keys stay deterministic and bounded to three local questions', () => {
  assert.deepEqual(buildPromptFollowupKeys(''), ['promptFollowupGoal', 'promptFollowupContext', 'promptFollowupFormat'])
  const keys = buildPromptFollowupKeys('Please fix this bug')
  assert.equal(keys.length, 3)
  assert.ok(keys.includes('promptFollowupContext'))
  assert.equal(formatPromptFollowups(keys, key => key), keys.map(key => `• ${key}`).join('\n'))
})
