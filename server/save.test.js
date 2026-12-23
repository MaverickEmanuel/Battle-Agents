import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {loadSave,writeSave} from './save.js'
import {hasAgent,owned} from '../shared/achievements.js'
import {STARTERS} from '../shared/agents.js'

const A='a'.repeat(32),B='b'.repeat(32),C='c'.repeat(32),KEY='1'.repeat(32)
const old={host:A,users:{
  [A]:{name:'Maker',score:420,wins:31,count:512,tracker:KEY,streak:3,bestStreak:9,unlocked:[0,1,2,7],recentCatches:[{agent:7,rarity:'Mythic',prompt:80,at:5}]},
  [B]:{name:'Friend',score:30,wins:1,count:4,tracker:'2'.repeat(32)}
}}
function box(t,content){
  const dir=mkdtempSync(join(tmpdir(),'ba-save-')),file=join(dir,'save.json')
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  if(content!==undefined)writeFileSync(file,typeof content==='string'?content:JSON.stringify(content))
  return {file,files:()=>readdirSync(dir).sort(),load:()=>loadSave(file,()=>{})}
}

test('an old save keeps the player and drops the old fighters',t=>{
  const s=box(t,old),db=s.load(),u=db.users[A]
  assert.equal(db.host,A)
  assert.deepEqual([u.name,u.score,u.wins,u.count,u.streak,u.bestStreak,u.tracker],['Maker',420,31,512,3,9,KEY])
  assert(!('unlocked' in u)&&!('recentCatches' in u))
  assert.deepEqual(owned(u).sort(),[...STARTERS].sort())
  assert(!hasAgent(u,0)&&!hasAgent(u,7))
  assert.equal(db.users[B].name,'Friend')
  assert.equal(db.users[B].streak,0)
  // The original is kept, byte for byte.
  assert.equal(readFileSync(s.file+'.v1-backup','utf8'),JSON.stringify(old))
})

test('it migrates once: later loads keep new progress and make no more backups',t=>{
  const s=box(t,old),db=s.load()
  db.users[A].earned['claude-25m']=99
  db.users[A].progress.tools.claude.tokens=3e7
  db.trackedAt=1234
  writeSave(s.file,db)
  const again=s.load()
  assert.deepEqual(again,db)
  assert(hasAgent(again.users[A],'headphones'))
  assert.deepEqual(s.files(),['save.json','save.json.v1-backup'])
})

test('a second old save never overwrites the first backup',t=>{
  const s=box(t,old)
  s.load()
  writeFileSync(s.file,JSON.stringify({...old,users:{}}))
  s.load()
  assert.equal(readFileSync(s.file+'.v1-backup','utf8'),JSON.stringify(old))
  assert.equal(s.files().length,3)
})

test('no save, an empty one and a partly filled one all give a playable game',t=>{
  const fresh=box(t).load()
  assert.match(fresh.host,/^[a-f0-9]{32}$/)
  assert.match(box(t,{}).load().host,/^[a-f0-9]{32}$/)
  const db=box(t,{host:A,users:{[A]:{name:'x y',score:'9',wins:-4,streak:2.5,count:7,tracker:'nope'},[B]:null,[C]:{name:'Only'},junk:{name:'Bad'}}}).load()
  const u=db.users[A]
  assert.deepEqual([u.name,u.score,u.wins,u.streak,u.count],['Scoutaaaa',0,0,0,7])
  assert.match(u.tracker,/^[a-f0-9]{32}$/)
  assert.deepEqual(Object.keys(db.users),[A,C])
  assert.equal(db.users[C].name,'Only')
})

test('a damaged version 2 profile is repaired without losing the rest',t=>{
  const s=box(t,{version:2,host:A,trackedAt:'soon',users:{[A]:{name:'Maker',score:5,tracker:KEY,title:'centurion',earned:{'claude-25m':7,'made-up':1,'codex-25m':'x'},
    progress:{tools:{claude:{tokens:9,days:['2026-12-01','2026-12-01','junk',4]},codex:7},gauntlet:null,cleared:{rival:['Ship','Fire']},cpuWins:2}}}})
  const db=s.load(),u=db.users[A]
  assert.equal(db.trackedAt,undefined)
  assert.deepEqual(u.earned,{'claude-25m':7})
  assert.equal(u.title,'')
  assert.deepEqual(u.progress.tools.claude,{tokens:9,prompts:0,days:['2026-12-01']})
  assert.deepEqual(u.progress.tools.codex,{tokens:0,prompts:0,days:[]})
  assert.deepEqual(u.progress.cleared,{spar:[],rival:['Ship'],boss:[]})
  assert.deepEqual(s.files(),['save.json'])
})

test('saves from before tracker batches still load, and bad entries are dropped',t=>{
  const user={name:'Maker',score:5,tracker:KEY},load=batches=>box(t,{version:2,host:A,users:{[A]:{...user,batches}}}).load().users[A]
  assert.deepEqual(load(undefined).batches,{})
  assert.deepEqual([load(undefined).score,load(undefined).tracker],[5,KEY])
  for(const junk of [null,7,'x',[A],{[A]:7,nope:B}])assert.deepEqual(load(junk).batches,{})
  assert.deepEqual(load({[A]:B,[C]:'short'}).batches,{[A]:B})
  const many=Object.fromEntries(Array.from({length:30},(_,i)=>[String(i).padStart(32,'a'),B]))
  assert.deepEqual(Object.keys(load(many).batches),Object.keys(many).slice(-20))
})

test('unreadable and newer saves are refused and left alone',t=>{
  for(const text of ['{"host":"a','','[]','null','{"version":3,"users":{}}']){
    const s=box(t,text)
    assert.throws(()=>s.load(),/has not been changed/)
    assert.equal(readFileSync(s.file,'utf8'),text)
    assert.deepEqual(s.files(),['save.json'])
  }
})

test('having seen the tutorial is remembered, and saves from before it start as not seen',t=>{
  const s=box(t,{version:2,host:A,users:{[A]:{name:'Maker',score:5,wins:2,tracker:KEY},[B]:{name:'Friend',tutored:true},[C]:{name:'Odd',tutored:'yes'}}})
  const db=s.load()
  assert.deepEqual([A,B,C].map(k=>db.users[k].tutored),[false,true,false])
  assert.deepEqual([db.users[A].score,db.users[A].wins],[5,2])
  db.users[A].tutored=true
  writeSave(s.file,db)
  assert.equal(s.load().users[A].tutored,true)
})
