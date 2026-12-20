import test from 'node:test'
import assert from 'node:assert/strict'
import {explicitPrismPath,pickPathEditor,prismOwnsNode,prismSessionId} from '../src/client/features/reading-nav.js'
import {loadedQuestions} from '../src/client/features/turn-outline.js'

test('File operations accept explicit local paths only',()=>{
  for (const bad of ['Title.md','../path',null,42,'https://host/doc','//host/file','/bad\ntext','file://a']) assert.equal(explicitPrismPath(bad),'')
  for (const good of ['C:\\local\\A B.md','/tmp/文档.md']) assert.equal(explicitPrismPath(good),good)
})
test('Session tags must match; stale or unidentified sessions cannot claim tagged nodes',()=>{
  const node={closest:()=>({getAttribute:()=>'a'})}
  assert.equal(prismOwnsNode(node,'b'),false)
  assert.equal(prismOwnsNode(node,null),false)
  assert.equal(prismOwnsNode(node,'a'),true)
  assert.equal(prismSessionId({get:()=>({mounted:{getSnapshot:()=>'b'}})}),'b')
})
test('Question outline filters ownership before resolving turn targets',()=>{
  const nodes=['a','b'].map(textContent=>({textContent,closest:()=>null}))
  assert.deepEqual(loadedQuestions({querySelectorAll:()=>nodes},x=>x===nodes[1]).map(x=>x.prompt),['b'])
})
test('Path insertion prefers the last focused editor when the dialog steals focus',()=>{
  const first = {}
  const second = {}
  assert.equal(pickPathEditor([first, second], null, second), second)
  assert.equal(pickPathEditor([first, second], null, {}), null)
})
