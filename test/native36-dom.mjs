// Run against a built client, with an isolated DSH session. No desktop or network I/O.
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const { JSDOM } = createRequire(import.meta.url)('jsdom')
const code = readFileSync(process.argv[2] || new URL('../client.js', import.meta.url), 'utf8')
const observe = process.argv[3] === 'observe'

export async function exercise(host, status, cwd = 'C:/dev', file = 'C:/dev/repo/src/a.ts') {
  const { window: w } = new JSDOM('<!doctype html><body><main data-session-id="a"><section data-presented-file>a.ts</section></main><textarea>draft</textarea></body>',
    { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.invalid/app/' })
  const d = w.document, q = selector => d.querySelector(selector)
  const card = q('section')
  card.dataset.filePath = file
  w.HTMLElement.prototype.getBoundingClientRect = () => ({top:10, bottom:50, left:0, right:200, width:200, height:40})
  w.localStorage.setItem('dsh.obsidianPrism.v1',JSON.stringify({enabled:true, overviewCardMode:'always', language:'en'}))
  const tabs = [], requests = [], calls = []
  let factory, sid = 'a'
  w.__ModuleLoader__ = { load(o) { factory = o.factory } }
  const rows = {a:{cwd}}
  const ctx = {
    sidebarRight:{ mounted:{ getSnapshot:()=>sid }, openTabs:{ getSnapshot:()=>tabs } },
    sessions:{ list:{ getSnapshot:()=>({byId:rows}) } },
    betterSidebar: host || {
      features:['openFile','targetedOpen','hostRouteUrl'],
      getTab:id=>({id}), isTabEnabled:()=>true,
      openFile(scope,path){ calls.push({file:path,session:scope.sessionId}) },
      openTab(seed,scope){ calls.push({type:seed.type,session:scope.sessionId,...seed.diff}) },
      hostRouteUrl:route=>new URL(route,w.location.href).href,
    },
  }
  w.fetch = async (url, init) => {
    const payload = JSON.parse(init.body)
    requests.push({url,method:init.method,payload,signal:init.signal})
    const value = await status(payload)
    return {ok:true,json:async()=>({ok:true,value})}
  }
  w.eval(code)
  factory(()=>null).apply(ctx)
  d.dispatchEvent(new w.Event('DOMContentLoaded'))
  const modal = () => q('#op-prism-artifacts')
  const open = () => { if (!modal()) q('.op-ov-all').click() }
  const close = () => modal()?.querySelector('header button').click()
  const action = (name, index = 0) => {
    const row = d.querySelectorAll('.op-artifact-row')[index]
    return row && [...row.querySelectorAll('button')].find(b => b.textContent === name)
  }
  const preview = (i) => action('Open native preview',i)
  const diff = (i) => action('Open native Diff',i)
  const tick = () => new Promise(resolve => setImmediate(resolve))
  const dispose = () => { w.__dshObsidianPrismOwner?.dispose(); w.close() }
  return {w,q,ctx,card,tabs,rows,requests,calls,modal,open,close,preview,diff,tick,dispose,setSession:s=>{sid=s}}
}

if (process.argv[3] !== 'fixture') {
  const snapshot = {isRepo:true,root:'C:/dev/repo',entries:[{path:'src/a.ts',xy:' M'}]}
  let reply = () => snapshot
  const f = await exercise(null, payload=>reply(payload))
  const { q, ctx, card, tabs, rows, requests, calls, modal, open, close, preview, diff, tick } = f
  try {
    open()
    const buttons = [!!preview(),!!diff()]
    assert.equal(requests.length,0)
    preview()?.click()
    await tick()
    assert.equal(requests.length,0)
    open()
    diff()?.click()
    await tick()
    const version = f.w.__dshObsidianPrism.version
    console.log(JSON.stringify({version,buttons,calls,statusReads:requests.length,draft:q('textarea').value}))
    if (!observe) {
      assert.deepEqual(buttons,[true,true])
      assert.deepEqual(calls,[
        {file:'C:/dev/repo/src/a.ts',session:'a'},
        {type:'diff',session:'a',kind:'worktree',path:'src/a.ts',staged:false,repoRoot:'C:/dev/repo'},
      ])
      assert.equal(modal(),null)
      assert.equal(requests[0].url,'https://example.invalid/app/sidebar/api/git.status')
      assert.equal(requests[0].method,'POST')
      assert.deepEqual(requests[0].payload,{sessionId:'a',cwd:'C:/dev'})
      const count = calls.length
      open()
      card.dataset.filePath = 'C:/dev/repo/src/b.ts'
      preview().click()
      assert.ok(modal().querySelector('[role="status"]').textContent)
      close()
      open()
      diff().click()
      await tick()
      assert.ok(modal().querySelector('[role="status"]').textContent)
      close()
      card.dataset.filePath = 'C:/outside/a.ts'
      open()
      assert.ok(preview())
      assert.ok(!diff())
      close()
      card.dataset.filePath = 'C:/dev/../outside/a.ts'
      open()
      assert.ok(!preview() && !diff())
      close()
      card.dataset.filePath = 'C:/dev/repo/src/a.ts'
      const bs = ctx.betterSidebar
      ctx.betterSidebar = null
      open()
      assert.ok(!preview() && !diff())
      close()
      ctx.betterSidebar = {...bs,isTabEnabled:()=>false}
      open()
      assert.ok(!preview() && !diff())
      close()
      ctx.betterSidebar = {...bs,openFile(){throw new Error('host unavailable')}}
      open()
      preview().click()
      await tick()
      assert.ok(modal().querySelector('[role="status"]').textContent)
      close()
      ctx.betterSidebar = bs
      const readsBefore = requests.length
      ctx.betterSidebar = {...bs,hostRouteUrl:()=> 'https://other.invalid/sidebar/api/git.status'}
      open()
      diff().click()
      await tick()
      assert.ok(modal().querySelector('[role="status"]').textContent)
      assert.equal(requests.length,readsBefore)
      close()
      ctx.betterSidebar = bs
      reply = () => { throw new Error('host unreachable') }
      open()
      diff().click()
      await tick()
      assert.equal(diff().disabled,false)
      assert.ok(modal().querySelector('[role="status"]').textContent)
      close()
      tabs.push({tabId:'10',sessionId:'a',kind:'editor',contentId:'dsh-resource://file/session/a/repo/src/a.ts'})
      tabs.push({tabId:'11',sessionId:'a',kind:'editor',contentId:'dsh-resource://file/session/b/repo/src/a.ts'})
      open()
      assert.ok(diff(1) && preview(1) && !diff(2) && !preview(2))
      const parent = {isRepo:true,root:'C:/dev',repositories:['C:/dev','C:/dev/repo'],entries:[]}
      reply = payload => payload.repoRoot ? snapshot : parent
      diff(1).click()
      await tick()
      assert.equal(requests.at(-1).payload.repoRoot,'C:/dev/repo')
      assert.equal(calls.at(-1).path,'src/a.ts')
      assert.equal(calls.length,count+1)
      assert.equal(modal(),null)
      open()
      reply = () => parent
      diff().click()
      await tick()
      assert.ok(modal().querySelector('[role="status"]').textContent)
      close()
      let finish
      reply = () => new Promise(resolve => { finish = resolve })
      open()
      diff().click()
      const pending = requests.length
      diff().click()
      assert.equal(requests.length,pending)
      close()
      assert.equal(requests.at(-1).signal.aborted,true)
      open()
      finish(snapshot)
      await tick()
      assert.ok(modal())
      diff().click()
      rows.a.cwd = 'C:/other'
      finish(snapshot)
      await tick()
      rows.a.cwd = 'C:/dev'
      close()
      open()
      diff().click()
      f.setSession('b')
      finish(snapshot)
      await tick()
      assert.equal(calls.length,count+1)
      assert.equal(modal(),null)
      assert.equal(q('textarea').value,'draft')
      console.log('PASS native picker: explicit paths, host status, stale/disabled/foreign targets, cancellation, cwd and session switches, draft preserved')
    }
  } finally { f.dispose() }
}
