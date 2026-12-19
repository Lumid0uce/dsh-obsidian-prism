import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {JSDOM}=createRequire(import.meta.url)('jsdom')
const src=fs.readFileSync(new URL('../client.js',import.meta.url),'utf8')
for (const language of ['zh-CN','en']) {
  const {window:w}=new JSDOM('<body><button id="trigger"></button></body>',{runScripts:'outside-only',pretendToBeVisual:true,url:'https://example.invalid/'})
  const d=w.document
  w.localStorage.setItem('dsh.obsidianPrism.v1',JSON.stringify({language,panelShortcut:'ctrl+alt+shift+p'}))
  let factory
  w.__ModuleLoader__={load(o){factory=o.factory}}
  w.eval(src)
  factory(()=>null).apply({})
  d.dispatchEvent(new w.Event('DOMContentLoaded'))
  const api=w.__dshObsidianPrism
  const root=()=>d.getElementById('dsh-prism-studio-host').shadowRoot
  const q=s=>root().querySelector(s)
  const open=()=>!!q('[data-open="1"] .dock')
  function key(k,props={},node=root().activeElement||d.body) {
    const ev=new w.KeyboardEvent('keydown',{key:k,cancelable:true,bubbles:true,composed:true,...props})
    node.dispatchEvent(ev);return ev.defaultPrevented
  }
  const combo={ctrlKey:true,altKey:true,shiftKey:true}
  const search=term=>{
    const input=q('.op-settings-search')
    input.focus()
    input.value=term
    input.dispatchEvent(new w.Event('input'))
    return input
  }
  const tab=n=>root().querySelectorAll('.nav-btn')[n-1].click()
  const config=()=>api.getConfig()
  const capture=()=>q('.op-shortcut-row button').click()
  try {
    d.querySelector('#trigger').focus()
    api.openStudio()
    assert.ok(key('/'))
    assert.equal(root().activeElement,q('.op-settings-search'))
    assert.equal(key('6'),false)
    search('nosuchsetting')
    assert.equal(q('.search-hits button'),null)
    search('阈值')
    key('Enter')
    assert.ok(q('[data-setting="lblContextGuardThreshold"].search-mark'))
    assert.equal(key('L',{altKey:true,shiftKey:true}),false)
    assert.equal(d.getElementById('op-prism-outline'),null)
    assert.ok(key('6'))
    assert.ok(q('.css-editor'))
    assert.equal(key('/',{},q('.css-editor')),false)
    assert.equal(key('2',{isComposing:true}),false)
    assert.equal(key('1',{},q('.css-editor')),false)
    for (const cancel of ['close','tab','blur','esc','timeout']) {
      tab(6)
      let expire
      const timer=w.setTimeout
      if(cancel==='timeout')w.setTimeout=(fn,ms,...args)=>ms===10000?(expire=fn,0):timer(fn,ms,...args)
      capture()
      w.setTimeout=timer
      if (cancel==='close') q('.close-btn').click()
      if (cancel==='tab') tab(1)
      if (cancel==='blur') w.dispatchEvent(new w.Event('blur'))
      if (cancel==='esc') { key('Escape');assert.ok(open()) }
      if (cancel==='timeout') expire()
      assert.equal(key('k',{ctrlKey:true},d.body),false)
      assert.equal(config().panelShortcut,'ctrl+alt+shift+p')
      if (!open()) api.openStudio()
    }
    tab(6)
    capture(); key('X',combo)
    assert.equal(config().panelShortcut,'ctrl+alt+shift+p')
    capture(); key('i',{ctrlKey:true})
    assert.equal(config().panelShortcut,'ctrl+i')
    q('.undo-shortcut').click()
    assert.equal(config().panelShortcut,'ctrl+alt+shift+p')
    api.closeStudio()
    assert.equal(key('P',{...combo,isComposing:true},d.body),false)
    key('P',combo,d.body)
    key('P',{...combo,repeat:true})
    assert.ok(open())
    api.updateConfig({studioPlacement:'right'})
    assert.ok(q('[data-side="1"]'))
    d.body.setAttribute('data-sidebar-right-open','true')
    await Promise.resolve()
    assert.ok(q('[data-side="0"]'))
    d.body.removeAttribute('data-sidebar-right-open')
    await Promise.resolve()
    assert.ok(q('[data-side="1"]'))
    for (let i=1;i<=6;i++) {
      tab(i)
      assert.ok(q('[data-setting]'))
    }
    const input=search('改键')
    key('Enter',{},input)
    assert.ok(q('.op-shortcut-row.search-mark'))
    console.log('PASS',language,'search/IME, 6 tabs, keyboard ownership, 5 cancel paths, undo, repeat and side fallback')
  } finally {w.__dshObsidianPrismOwner?.dispose();w.close()}
}
