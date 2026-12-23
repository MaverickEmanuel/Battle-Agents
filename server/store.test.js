import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync,statSync,utimesSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import {newUser} from './save.js'
import {openStore} from './store.js'

const A='a'.repeat(32),B='b'.repeat(32),C='c'.repeat(32),KEY='1'.repeat(32)
const v2={version:2,host:A,trackedAt:1234,users:{
  [A]:{name:'Maker',score:420,wins:31,count:512,tracker:KEY,streak:3,bestStreak:9,tutored:true,title:'claude-25m',earned:{'claude-25m':7},batches:{[B]:C},
    progress:{tools:{claude:{tokens:3e7,prompts:500,days:['2026-12-01']}},cpuWins:30,lanWins:1}},
  [B]:{name:'Friend',score:30,wins:1,count:4,tracker:'2'.repeat(32)}
}}
const v1={host:A,users:{[A]:{name:'Maker',score:420,wins:31,count:512,tracker:KEY,streak:3,bestStreak:9,unlocked:[0,1,7]}}}
// A folder with a made-up save.json in it, and the database that goes next to it.
function box(t,json){
  const dir=mkdtempSync(join(tmpdir(),'ba-store-')),file=join(dir,'save.db'),old=join(dir,'save.json'),stores=[],said=[]
  const write=x=>writeFileSync(old,typeof x==='string'?x:JSON.stringify(x))
  t.after(()=>{stores.forEach(s=>s.close());rmSync(dir,{recursive:true,force:true})})
  if(json!==undefined)write(json)
  function open(options={local:true}){
    const store=openStore(file,{log:x=>said.push(x),...options})
    stores.push(store)
    return {...store,close(){stores.splice(stores.indexOf(store),1);store.close()}}
  }
  return {dir,file,old,write,open,said}
}

test('the first start copies everything from save.json, and later ones never do it again',t=>{
  const s=box(t,v2),before=readFileSync(s.old,'utf8')
  let db=s.open()
  assert.equal(db.host,A)
  assert.equal(db.meta('trackedAt'),'1234')
  const u=db.player(A)
  assert.deepEqual([u.name,u.title,u.score,u.wins,u.count,u.tracker,u.streak,u.bestStreak,u.tutored],['Maker','claude-25m',420,31,512,KEY,3,9,true])
  assert.deepEqual([u.earned,u.batches],[{'claude-25m':7},{[B]:C}])
  assert.deepEqual(u.progress.tools.claude,{tokens:3e7,prompts:500,days:['2026-12-01']})
  assert.deepEqual([u.progress.cpuWins,u.progress.lanWins],[30,1])
  assert.equal(db.player(B).name,'Friend')
  assert.equal(db.byTracker('2'.repeat(32)),B)
  assert.deepEqual(db.board().map(x=>x.name),['Maker','Friend'])
  assert.equal(readFileSync(s.old,'utf8'),before)
  assert.equal(s.said.length,1)
  db.update(A,x=>{x.score+=10})
  db.close()
  s.write({...v2,users:{[A]:{name:'Older',score:1}}})
  db=s.open()
  assert.deepEqual([db.host,db.player(A).name,db.player(A).score],[A,'Maker',430])
  assert.match(s.said[1],/^An older version of the game changed /)
})

test('a version 1 save is upgraded on the way in, and the file itself is left alone',t=>{
  const s=box(t,v1),u=s.open().player(A)
  assert.deepEqual([u.name,u.score,u.wins,u.count,u.bestStreak,u.tracker],['Maker',420,31,512,9,KEY])
  assert.deepEqual(u.earned,{})
  assert(!('unlocked' in u))
  assert.equal(readFileSync(s.old,'utf8'),JSON.stringify(v1))
})

test('a damaged save.json stops the start, is left alone, and is copied once it is repaired',t=>{
  const s=box(t,'{"host":"a')
  assert.throws(()=>s.open(),/save\.json is damaged and could not be read\. It has not been changed/)
  assert.throws(()=>s.open(),/damaged/)
  assert.equal(readFileSync(s.old,'utf8'),'{"host":"a')
  s.write(v2)
  assert.equal(s.open().player(A).score,420)
})

test('a crash in the middle of copying leaves nothing behind, and the next start copies it all',t=>{
  const s=box(t,v2)
  // Stops the process dead at the last moment before the copy is final.
  const child=spawnSync(process.execPath,['--input-type=module','-e',`
    import {DatabaseSync} from 'node:sqlite'
    import {openStore} from ${JSON.stringify(new URL('./store.js',import.meta.url).href)}
    const exec=DatabaseSync.prototype.exec
    DatabaseSync.prototype.exec=function(sql){
      if(sql==='COMMIT'&&this.prepare('SELECT count(*) n FROM players').get().n===2)process.kill(process.pid,'SIGKILL')
      return exec.call(this,sql)
    }
    openStore(${JSON.stringify(s.file)},{local:true})`])
  assert.equal(child.signal,'SIGKILL')
  const halfway=new DatabaseSync(s.file)
  assert.equal(halfway.prepare('SELECT count(*) n FROM players').get().n,0)
  halfway.close()
  const db=s.open()
  assert.deepEqual([db.host,db.player(A).score,db.player(B).score],[A,420,30])
})

test('two players who somehow share a pairing key both get in, and the first one keeps it',t=>{
  const s=box(t,{...v2,users:{[A]:{name:'One',tracker:KEY},[B]:{name:'Two',tracker:KEY}}}),db=s.open()
  assert.equal(db.byTracker(KEY),A)
  assert.equal(db.player(B).name,'Two')
  assert.match(db.player(B).tracker,/^[a-f0-9]{32}$/)
  assert.notEqual(db.player(B).tracker,KEY)
})

test('without a save.json there is a new host, who is still the host next time',t=>{
  const s=box(t),first=s.open(),{host}=first
  assert.match(host,/^[a-f0-9]{32}$/)
  assert.equal(first.player(host).score,0)
  first.close()
  s.write(v2)
  assert.equal(s.open().host,host)
  assert.equal(s.said.length,0)
})

test('online there is no host, and save.json is not read',t=>{
  const db=box(t,v2).open({local:false})
  assert.equal(db.host,null)
  assert.equal(db.player(A),undefined)
})

test('files that are not ours, or from a newer version, are refused and left alone',t=>{
  const s=box(t,v2)
  assert.throws(()=>openStore(s.old,{local:true}),/save\.json is not a Battle Agents database\. It has not been changed/)
  assert.equal(readFileSync(s.old,'utf8'),JSON.stringify(v2))
  assert.throws(()=>openStore(join(s.dir,'new.json'),{local:true}),/not a Battle Agents database/)
  writeFileSync(s.file,'{"version":2}')
  assert.throws(()=>s.open(),/not a Battle Agents database/)
  assert.equal(readFileSync(s.file,'utf8'),'{"version":2}')
  rmSync(s.file)
  const newer=new DatabaseSync(s.file)
  newer.exec('CREATE TABLE later(x);PRAGMA user_version=2')
  newer.close()
  const before=readFileSync(s.file)
  assert.throws(()=>s.open(),/newer version of Battle Agents\. It has not been changed/)
  assert(readFileSync(s.file).equals(before))
})

test('only the owner of the computer can read the database',{skip:process.platform==='win32'},t=>{
  const s=box(t)
  s.open()
  for(const end of ['','-wal','-shm'])assert.equal(statSync(s.file+end).mode&0o777,0o600)
})

test('the leaderboard has the best 50 with a win, and everyone with one has a place',t=>{
  const db=box(t).open(),key=n=>String(n).padStart(32,'0')
  for(let n=0;n<60;n++)db.addPlayer(key(n),{...newUser(key(n)),name:'P'+n,score:Math.floor(n/2)*10,wins:n?1:0})
  const board=db.board()
  assert.equal(board.length,50)
  // The same score goes by who was there first.
  assert.deepEqual(board.slice(0,3).map(x=>[x.name,x.score]),[['P58',290],['P59',290],['P56',280]])
  assert.deepEqual([58,59,56,1,0].map(n=>db.rank(key(n))),[1,2,3,59,null])
  assert.deepEqual({...board[0]},{name:'P58',wins:1,score:290,title:''})
})

test('changes made one after another all count, and a failed one changes nothing',t=>{
  const db=box(t,v2).open()
  db.update(A,u=>{u.score+=30})
  db.update(A,u=>{u.progress.cpuWins++})
  assert.deepEqual([db.player(A).score,db.player(A).progress.cpuWins],[450,31])
  assert.throws(()=>db.transaction(()=>{
    db.update(A,u=>{u.score=0})
    throw Error('no')
  }),/no/)
  assert.equal(db.player(A).score,450)
})

test('says so when an older version changed save.json after it was copied',t=>{
  const s=box(t,v2)
  s.open().close()
  s.said.length=0
  s.open().close()
  assert.deepEqual(s.said,[])
  utimesSync(s.old,new Date(),new Date(Date.now()+5000))
  s.open()
  assert.match(s.said[0],/changed .*save\.json after it was copied/)
})

test('a database is only ever used by one game at a time',t=>{
  const s=box(t),first=s.open()
  assert.throws(()=>s.open({local:true,patience:0}),/already using .*save\.db/)
  first.close()
  assert.equal(s.open({local:true,patience:0}).host,first.host)
})
