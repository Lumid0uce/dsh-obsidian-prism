import assert from 'node:assert/strict'
import test from 'node:test'
import { nativeRelativePath, nativeTabPath, nativeRepoFor, nativeDiffRef, nativeArtifactActions } from '../src/client/features/native-artifacts.js'

test('nativeRelativePath accepts only descendants of a session root', () => {
  assert.equal(nativeRelativePath('C:\\Work\\repo', 'c:/work/repo/src/a.ts'), 'src/a.ts')
  assert.equal(nativeRelativePath('C:/Work/repo/', 'C:/Work/repo/src/../a.ts'), '')
  assert.equal(nativeRelativePath('C:/Work/repo', 'C:/Work/repository/a.ts'), '')
  assert.equal(nativeRelativePath('C:/Work/repo', 'D:/Work/repo/a.ts'), '')
  assert.equal(nativeRelativePath('C:/Work/repo', 'relative/a.ts'), '')
  assert.equal(nativeRelativePath('C:/Work/repo', 'C:/Work/repo'), '')
})

test('native paths preserve POSIX case and reject ambiguous segments', () => {
  assert.equal(nativeRelativePath('/Docs', '/docs/A.md'), '')
  assert.equal(nativeRelativePath('/Docs/', '/Docs/A.md'), 'A.md')
  assert.equal(nativeRelativePath('/', '/file'), 'file')
  assert.equal(nativeRelativePath('D:\\', 'd:/文档/a b.md'), '文档/a b.md')
  for (const path of ['/a//b','/a/./b','/a/../b','/a/','/a/b\n','/a/\\b','//a/b']) {
    assert.equal(nativeRelativePath('/a',path),'')
  }
  for (const path of ['C:/a/b:stream','C:/a/.. /b','C:/a/b.', 'C:/a/b ']) {
    assert.equal(nativeRelativePath('C:/a',path),'')
  }
})

test('only an explicit filePath or the matching DSH file session address can supply a tab path', () => {
  const scope = {sessionId:'s 1',cwd:'D:\\dev'}
  const read = (contentId, sessionId = 's 1') => nativeTabPath({sessionId,contentId,title:'D:/dev/title.md'},scope)
  const base = 'dsh-resource://file/session/s%201/'
  assert.equal(read(base+'dir/A%20%23%20B.md'),'D:/dev/dir/A # B.md')
  assert.equal(read(base+'C:/Other/a.txt'),'C:/Other/a.txt')
  assert.equal(read(base+'/home/a.txt'),'/home/a.txt')
  assert.equal(read(base+'a.md','other'),'')
  for (const path of ['C:/a.md','https://host/file','dsh-resource://file/session/b/a','dsh-resource://file/absolute/C:/a',base+'%2E%2E/file',base+'%2Ftest',base+'file#L1',base+'%YY',base+'','file:///a.txt']) {
    assert.equal(read(path),'',path)
  }
})

test('Diff targets the deepest reported repo and verifies an exact change entry', () => {
  const file = '/work/child/main.ts'
  const status = {isRepo:true,root:'/work',repositories:['/work','/work/child'],entries:[{path:'child/main.ts',xy:' M'}]}
  assert.equal(nativeRepoFor(status,file),'/work/child')
  assert.equal(nativeDiffRef(status,file),null)
  const child = {...status,root:'/work/child'}
  assert.equal(nativeDiffRef(child,file),null)
  for (const xy of [' M','M ','MM','??','A ',' D']) {
    const ref = nativeDiffRef({...child,entries:[{path:'main.ts',xy}]},file)
    assert.deepEqual(ref,{kind:'worktree',path:'main.ts',staged:xy[1]===' ',repoRoot:child.root,...(xy==='??'?{untracked:true}:{})})
  }
  for (const xy of ['!!','  ',undefined,'bad']) {
    assert.equal(nativeDiffRef({...child,entries:[{path:'main.ts',xy}]},file),null)
  }
  assert.equal(nativeDiffRef({...status,isRepo:false},file),null)
  assert.equal(nativeDiffRef({isRepo:true,root:'/work',entries:[]},file),null)
})

test('only registered and enabled native actions are offered; preview does not require git', () => {
  const art = {path:'/work/a'}
  const bs = {features:['openFile'],openFile(){},openTab(){},hostRouteUrl(){},getTab:id=>({id})}
  const services = {betterSidebar:bs,sessions:{list:{getSnapshot:()=>({byId:{a:{cwd:'/work'}}})}}}
  const available = (sid='a') => Object.keys(nativeArtifactActions(key=>services[key],art,sid))
  assert.deepEqual(available(''),[])
  assert.deepEqual(available(),['openNativePreview'])
  bs.features.push('targetedOpen','hostRouteUrl')
  assert.deepEqual(available(),['openNativePreview','openNativeDiff'])
  bs.getTab = id=>id==='diff'
  assert.deepEqual(available(),['openNativeDiff'])
  bs.isTabEnabled = ()=>false
  assert.deepEqual(available(),[])
  bs.isTabEnabled = ()=>{throw new Error('disposed')}
  assert.deepEqual(available(),[])
})
