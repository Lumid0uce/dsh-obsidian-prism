import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {JSDOM}=createRequire(import.meta.url)('jsdom')
const observe=process.argv[3]==='observe'
const code=fs.readFileSync(process.argv[2] || new URL('../client.js',import.meta.url),'utf8')
for (const count of [0,8,10,100]) {
  const {window:w}=new JSDOM('<!doctype html><body><main></main><div data-composer-card><textarea>draft</textarea></div></body>',{runScripts:'outside-only',pretendToBeVisual:true,url:'https://example.invalid/'})
  const d=w.document
  const q=s=>d.querySelector(s)
  const all=s=>Array.from(d.querySelectorAll(s))
  const main=q('main')
  let y=8, sid='a', refreshed, copied='', focused='', scrolled=null
  const tabs=[]
  w.HTMLElement.prototype.getBoundingClientRect=function(){return {top:y,bottom:y+40,left:20,right:300,width:280,height:40}}
  w.HTMLElement.prototype.scrollIntoView=function(){scrolled=this}
  w.HTMLElement.prototype.getClientRects=function(){return [this.getBoundingClientRect()]}
  Object.defineProperty(w.navigator,'clipboard',{value:{async writeText(s){copied=s}}})
  d.queryCommandSupported=k=>k==='insertText'
  d.execCommand=(k,_ui,value)=>{
    assert.equal(k,'insertText')
    assert.equal(d.activeElement,q('textarea'))
    q('textarea').setRangeText(value)
    return true
  }
  w.localStorage.setItem('dsh.obsidianPrism.v1',JSON.stringify({enabled:true,overviewCardMode:'always',turnOutline:true,language:'en'}))
  const add=(attr,name,id='a',parent=main)=>{
    const node=d.createElement('section')
    node.setAttribute('data-session-id',id)
    node.setAttribute(attr,'')
    node.textContent=name
    parent.appendChild(node)
    return node
  }
  const first=add('data-user-message','first')
  const last=add('data-user-message','second')
  add('data-user-message','foreign','b')
  add('data-user-message','hidden').hidden=true
  add('data-user-message','tool','a',add('data-tool',''))
  add('data-presented-file','other.md','b')
  add('data-presented-file','9 files changed')
  const files=[]
  for(let i=0;i<count;i++)files.push(add('data-presented-file',i<2?'same.md':i<4?'x'.repeat(48)+i+'.md':'doc-'+(i+1)+'.md'))
  if(count)files[0].setAttribute('data-file-path','/tmp/source.md')
  let factory
  w.__ModuleLoader__={load(o){factory=o.factory}}
  w.eval(code)
  const ctx={sidebarRight:{mounted:{getSnapshot:()=>sid,subscribe(fn){refreshed=fn;return ()=>{}}},openTabs:{getSnapshot:()=>tabs},focus:id=>{focused=id}}}
  factory(()=>null).apply(ctx)
  d.dispatchEvent(new w.Event('DOMContentLoaded'))
  const pick=()=>q('.op-ov-all').click()
  const dialog='#op-prism-artifacts'
  try {
    assert.equal(all('.op-ov-item').length,Math.min(count,8))
    assert.equal(!!q('.op-ov-all'),count>0)
    q('.op-ov-outline').click()
    assert.deepEqual(all('.op-question-list button').map(x=>x.textContent),['1 · first','2 · second'])
    all('.op-question-list button')[1].click()
    assert.equal(scrolled,last)
    y=48
    q('#op-reading-return button').click()
    assert.equal(d.documentElement.scrollTop,40)
    assert.equal(q('#op-reading-return'),null)
    if(count===0){
      const prefix='shared prompt '.repeat(20)
      const offsets={}
      for(const mode of ['original','recycled','hidden','aria','inert','collapsed']){
        y=8
        d.documentElement.scrollTop=0
        first.textContent=prefix+'one'
        q('.op-ov-outline').click()
        all('.op-question-list button')[1].click()
        y=48
        if(mode==='recycled')first.textContent=prefix+'two'
        if(mode==='hidden')first.hidden=true
        if(mode==='aria')main.setAttribute('aria-hidden','true')
        if(mode==='inert')first.setAttribute('inert','')
        if(mode==='collapsed')first.getBoundingClientRect=()=>({top:y,height:0})
        q('#op-reading-return button').click()
        offsets[mode]=d.documentElement.scrollTop
        assert.equal(q('#op-reading-return'),null)
        first.hidden=false
        main.removeAttribute('aria-hidden')
        first.removeAttribute('inert')
        delete first.getBoundingClientRect
      }
      console.log('Return offsets',JSON.stringify(offsets))
      if(!observe)assert.deepEqual(offsets,{original:40,recycled:0,hidden:0,aria:0,inert:0,collapsed:0})
    }
    if(count===8){
      for(const [name,open,selector,target] of [
        ['outline',()=>q('.op-ov-outline').click(),'#op-prism-outline input',first],
        ['artifacts',pick,dialog+' input',files[0]],
      ]){
        scrolled=null
        open()
        let input=q(selector)
        const enter=flags=>{
          const event=new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true,...flags})
          input.dispatchEvent(event)
          return event.defaultPrevented
        }
        const ime=enter({isComposing:true})
        input.dispatchEvent(new w.CompositionEvent('compositionstart'))
        const composing=enter()
        input.dispatchEvent(new w.CompositionEvent('compositionend'))
        const stayed=input.isConnected && scrolled===null
        if(!input.isConnected){ scrolled=null; open(); input=q(selector) }
        const legacy=enter({keyCode:229})
        const retained=stayed && input.isConnected && scrolled===null
        const normal=retained && enter() && scrolled===target
        console.log('Search keys',name,JSON.stringify({ime,composing,legacy,retained,normal}))
        if(!observe)assert.deepEqual({ime,composing,legacy,retained,normal},
          {ime:false,composing:false,legacy:false,retained:true,normal:true})
      }
    }
    first.textContent='reused'
    if(count){
      assert.equal(all('.op-ov-sec-count').at(-1).textContent,String(count))
      pick()
      assert.equal(all('.op-artifact-row').length,count)
      assert.ok(all('.op-artifact-row')[3].textContent.includes('3.md'))
      assert.equal(all('.op-artifact-row')[1].querySelectorAll('button').length,1)
      all('.op-artifact-row')[0].querySelectorAll('button')[1].click()
      await Promise.resolve()
      assert.equal(copied,'/tmp/source.md')
      q(dialog+' header button').click()
      q('textarea').setSelectionRange(2,2)
      pick()
      all('.op-artifact-row')[0].querySelectorAll('button')[2].click()
      assert.equal(q('textarea').value,'dr/tmp/source.mdaft')
      if(count>=10){
        for (const n of [9,10,count]) {
          pick()
          const input=q(dialog+' input')
          input.value='doc-'+n+'.md'
          input.dispatchEvent(new w.Event('input'))
          assert.equal(all('.op-artifact-row').length,1)
          q('.op-artifact-row button').click()
          assert.equal(scrolled,files[n-1])
        }
      }
      pick()
      scrolled=null
      files[1].textContent='replaced.md'
      all('.op-artifact-row')[1].querySelector('button').click()
      assert.equal(scrolled,null)
      assert.ok(q(dialog+' [role="status"]').textContent)
      q(dialog+' header button').click()
      tabs.push({kind:'diff',tabId:'same-file',sessionId:'a',title:'same.md'})
      refreshed()
      pick()
      all('.op-artifact-row').at(-1).querySelector('button').click()
      assert.equal(focused,'same-file')
      pick()
      sid='b'
      q('.op-artifact-row button').click()
      assert.equal(scrolled,null)
      assert.equal(q(dialog),null)
      refreshed()
      assert.equal(q('#op-reading-return'),null)
    }
    console.log('PASS',count,'documents: bounded preview, outline, return, identities and guarded actions')
  }finally{w.__dshObsidianPrismOwner?.dispose(); w.close()}
}
