import { createRequire } from 'node:module'
import {setTimeout as delay} from 'node:timers/promises'
const require = createRequire(import.meta.url)
const { JSDOM }=require('jsdom')
const dom=new JSDOM('<html><head></head><body></body></html>',{pretendToBeVisual:true,url:'https://example.invalid/'})
const w=dom.window, d=w.document
Object.assign(globalThis,{document:d,window:w,MutationObserver:w.MutationObserver,Event:w.Event,HTMLTextAreaElement:w.HTMLTextAreaElement,Range:w.Range,requestAnimationFrame:w.requestAnimationFrame.bind(w),cancelAnimationFrame:w.cancelAnimationFrame.bind(w),getComputedStyle:w.getComputedStyle.bind(w)})
const config={enabled:true,language:'en',contextTools:true,codeFold:true,streamFade:true,overviewCardMode:'always',composerDrafts:true}
const subs=new Set()
const store={get:()=>config,subscribe(fn){subs.add(fn);return ()=>subs.delete(fn)}}
const update=(patch)=>{Object.assign(config,patch); for(const fn of subs)fn(config)}
function el(tag,attrs={},text='',parent=d.body){const node=d.createElement(tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);node.textContent=text;parent.append(node);return node}

import fs from 'node:fs'
import assert from 'node:assert/strict'
// Instrument a private copy of the built factory in memory; never write to the bundle.
const src=fs.readFileSync(new URL('../client.js', import.meta.url),'utf8')
let factory
w.__ModuleLoader__={load(def){factory=def.factory}}
const hooks='createContextAnnotationsController, createWorkbenchEnhancer, createOverviewCardController, createSessionGuardsController, loadComposerDraft, createClientPlugin'
const call='return createClientPlugin(React, BUNDLED_CSS, VERSION)'
assert.ok(src.includes(call))
new Function('window',src.replace(call, 'return { '+hooks+' }'))(w)
const {createContextAnnotationsController,createWorkbenchEnhancer,createOverviewCardController,createSessionGuardsController,loadComposerDraft,createClientPlugin}=factory(()=>null)
let failures=0
function check(name,value,expected) {
  const ok=JSON.stringify(value)===JSON.stringify(expected)
  console.log(ok?'PASS':'FAIL', name,JSON.stringify(value))
  if (!ok) failures++
}
let writes=[], mode='deny', finish
const clipboard={async writeText(t){writes.push(t);if(mode==='deny')throw new Error('denied'); if(mode==='wait')await new Promise(r=>{finish=r})}}
Object.defineProperty(globalThis,'navigator',{value:{clipboard},configurable:true})
const ctrl=createContextAnnotationsController(store)
const fill=()=>d.querySelector('.op-ann-fill')
ctrl.addItem('first','A')
fill().click()
await delay(10)
check('denial: write count',writes.length,1)
check('denial: no false success',fill()?.textContent.includes('Copied')||false,false)
ctrl.addItem('second','B')
await delay(960)
check('denial: preserve annotations',ctrl.getItems().map(x=>x.quote),['first','second'])
ctrl.clearItems()
mode='wait'
writes=[]
ctrl.addItem('third','C')
fill().click()
ctrl.addItem('fourth','D')
finish()
await delay(960)
check('pending: only one write',writes.length,1)
check('pending: preserve later addition',ctrl.getItems().map(x=>x.quote),['fourth'])
ctrl.clearItems()
mode='ok'
const composer=el('section',{'data-composer-card':''})
const input=el('textarea',{},'draft',composer)
ctrl.addItem('new','note')
fill().click()
await delay(0)
check('append to existing draft',input.value.startsWith('draft') && input.value.includes('note') && ctrl.getItems().length===0,true)
composer.remove()
const turn=el('article',{'data-chat-turn':''})
const bubble=el('div',{'data-message-bubble':''},'',turn)
const md=el('div',{class:'markdown-body'},'hello world',bubble)
function copyFrom(node){
  writes=[]
  const ev=new w.MouseEvent('contextmenu',{bubbles:true,cancelable:true})
  node.dispatchEvent(ev)
  d.querySelector('.op-ctx-item')?.click()
  return writes
}
check('nested message copied once',copyFrom(turn),['hello world'])
check('body copied once',copyFrom(md),['hello world'])
bubble.remove()
const tool=el('div',{'data-tool':''},'',turn)
el('div',{class:'markdown-body'},'tool output',tool)
check('exclude tool-only messages',copyFrom(turn),[])
check('native menu on tools',copyFrom(tool),[])
ctrl.dispose()
turn.remove()
Object.assign(globalThis,{CSS:{highlights:new Map()},Highlight:class {}})
const observed=new Set()
globalThis.MutationObserver=class extends w.MutationObserver{
 observe(n,opt){super.observe(n,opt);if(opt.characterData){this.n=n;observed.add(n)}}
 disconnect(){super.disconnect();observed.delete(this.n)}
}
const code=Array.from({length:60},(_,i)=>'line '+i).join('\n')
const stream=el('article',{'data-streaming':''})
const pre=el('pre',{},code,stream)
const control=el('pre',{},code,el('article'))
const wb=createWorkbenchEnhancer(store)
await delay(390)
check('static code visible, streaming skipped',[!!control.dataset.dshPrismLongCode,!!pre.dataset.dshPrismLongCode],[true,false])
stream.removeAttribute('data-streaming')
await delay(390)
check('fold after stream ends without remount',!!pre.dataset.dshPrismLongCode,true)
check('external controls do not affect copy',pre.textContent===code && control.textContent===code,true)
const btn = stream.querySelector('.op-code-fold-btn')
btn.click()
check('collapse updates aria and state', [btn.getAttribute('aria-expanded'), pre.dataset.dshPrismCollapsed], ['false', '1'])
btn.click()
check('expand updates aria and state', [btn.getAttribute('aria-expanded'), pre.dataset.dshPrismCollapsed], ['true', '0'])
const wrapper=d.createElement('section')
const nested=el('article',{'data-streaming':''},'nested stream',wrapper)
d.body.append(wrapper)
await delay(40)
check('nested stream observed',observed.has(nested),true)
const running=el('article',{'data-chat-running':''})
await delay(40)
check('new top-level stream observed',observed.has(running),true)
running.remove()
await delay(40)
check('removed stream released',observed.has(running),false)
wrapper.remove()
await delay(30)
for (let i = 0; i < 30; i++) {
  d.body.append(wrapper)
  await delay(0)
  wrapper.remove()
  await delay(0)
}
check('30 stream mount/unmount cycles: detached targets', observed.size, 0)
update({enabled:false})
check('disabled: all stream observers released',observed.size,0)
check('disabled: no stale controls',d.querySelectorAll('.op-code-fold-btn').length,0)
wb.dispose()
update({enabled:true})
d.body.replaceChildren()
w.HTMLElement.prototype.getBoundingClientRect=()=>({width:150,height:40,top:10,left:5,bottom:50,right:155})
el('div',{'data-op-pulse-anchor':'','data-op-session-id':'s1'})
el('section',{'data-changed-files':''},'9 files changed')
el('section',{'data-plan-card':''},'Edited 3 files')
el('section',{'data-presented-file':''},'STAGE1_REPORT.md')
el('section',{'data-presented-file':''},'Edited 2026.md')
const ov=createOverviewCardController(store,{})
const titles=()=>Array.from(d.querySelectorAll('.op-ov-item'),n=>n.textContent)
check('summary filtered, real filenames preserved',titles(),['STAGE1_REPORT.md','Edited 2026.md'])
const icon=d.querySelector('.op-ov-item svg')
check('artifact SVG size',[icon?.getAttribute('width'),icon?.getAttribute('height')],['14','14'])
const oldFile = d.querySelector('[data-presented-file]')
const newFile = oldFile.cloneNode(true)
let scrolled = false
newFile.scrollIntoView = () => { scrolled = true }
oldFile.replaceWith(newFile)
ov.refresh()
d.querySelector('.op-ov-item').click()
check('virtualized file opens current node', scrolled, true)
ov.dispose()
d.body.replaceChildren()
globalThis.localStorage=w.localStorage
let sid='A'
const sg=createSessionGuardsController(store,{sidebarRight:{mounted:{getSnapshot:()=>sid}}})
const editor=el('textarea',{},'',el('div',{'data-composer-card':''}))
editor.value='draft A'
editor.dispatchEvent(new Event('input',{bubbles:true}))
sid='B'
editor.value='draft B'
sg.checkNow()
await delay(330)
check('debounced draft bound to input session',[loadComposerDraft(localStorage,'A'),loadComposerDraft(localStorage,'B')],['draft A',''])
editor.dispatchEvent(new Event('input',{bubbles:true}))
await delay(330)
el('button',{type:'submit'},'unrelated').click()
check('unrelated form does not clear draft',loadComposerDraft(localStorage,'B'),'draft B')
editor.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
await delay(210)
check('unsent Enter retains draft',loadComposerDraft(localStorage,'B'),'draft B')
editor.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
editor.value = ''
await delay(210)
check('confirmed send clears draft',loadComposerDraft(localStorage,'B'),'')
sg.dispose()
d.body.replaceChildren()
check('subscriptions disposed',subs.size,0)
w.close()
console.log('failed checks:',failures)
process.exitCode=failures?1:0
