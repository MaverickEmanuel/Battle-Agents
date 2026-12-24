import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {loadSave} from './save.js'
import {hasAgent,owned} from '../shared/unlocks.js'
import {STARTERS} from '../shared/agents.js'
import {COINS} from '../shared/settings.js'

const A='a'.repeat(32),B='b'.repeat(32),C='c'.repeat(32),KEY='1'.repeat(32)
const old={host:A,users:{
  [A]:{name:'Maker',score:420,wins:31,count:512,tracker:KEY,streak:3,bestStreak:9,unlocked:[0,1,2,7],recentCatches:[{agent:7,rarity:'Mythic',prompt:80,at:5}]},
  [B]:{name:'Friend',score:30,wins:1,count:4,tracker:'2'.repeat(32)}
}}
function box(t,content){
  const dir=mkdtempSync(join(tmpdir(),'ba-save-')),file=join(dir,'save.json')
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  if(content!==undefined)writeFileSync(file,typeof content==='string'?content:JSON.stringify(content))
  return {file,files:()=>readdirSync(dir).sort(),load:()=>loadSave(file)}
}

test('an old save keeps the player and drops the old fighters',t=>{
  const s=box(t,old),db=s.load(),u=db.users[A]
  assert.equal(db.host,A)
  assert.deepEqual([u.name,u.coins,u.trophies,u.wins,u.progress.cpuWins,u.streak,u.bestStreak,u.tracker],['Maker',420,0,0,31,3,9,KEY])
  assert.deepEqual([u.unlocked,'recentCatches' in u],[{},false])
  assert.deepEqual(owned(u).sort(),[...STARTERS].sort())
  assert(!hasAgent(u,0)&&!hasAgent(u,7))
  assert.equal(db.users[B].name,'Friend')
  assert.equal(db.users[B].streak,0)
  assert.equal(readFileSync(s.file,'utf8'),JSON.stringify(old))
  assert.deepEqual(s.files(),['save.json'])
})

test('agents that a badge used to unlock stay unlocked',t=>{
  const earned={'claude-25m':1,'claude-days':2,'claude-100m':3,'claude-gauntlet':4,'claude-300m':5,'codex-days':6,'antigravity-first':7}
  const u=box(t,{version:2,host:A,users:{[A]:{name:'Maker',tracker:KEY,earned}}}).load().users[A]
  assert.deepEqual(u.unlocked,{headphones:1,detective:2,hardhat:3,rocket:4,scholar:5,nightshift:6})
  assert.equal(owned(u).length,9)
  assert.deepEqual(u.earned,earned)
})

test('an empty save and a partly filled one both give a playable game',t=>{
  assert.match(box(t,{}).load().host,/^[a-f0-9]{32}$/)
  const db=box(t,{host:A,users:{[A]:{name:'x y',score:'9',wins:-4,streak:2.5,count:7,tracker:'nope'},[B]:null,[C]:{name:'Only'},junk:{name:'Bad'}}}).load()
  const u=db.users[A]
  assert.deepEqual([u.name,u.coins,u.wins,u.streak],['Scoutaaaa',0,0,0])
  assert.match(u.tracker,/^[a-f0-9]{32}$/)
  assert.deepEqual(Object.keys(db.users),[A,C])
  assert.equal(db.users[C].name,'Only')
})

test('a damaged version 2 profile is repaired without losing the rest',t=>{
  const s=box(t,{version:2,host:A,trackedAt:'soon',users:{[A]:{name:'Maker',score:5,tracker:KEY,title:'centurion',earned:{'claude-25m':7,'made-up':1,'codex-25m':'x'},
    progress:{tools:{claude:{tokens:9,prompts:4,days:['2026-12-01','2026-12-01','junk',4]},codex:7},gauntlet:null,cleared:{rival:['Ship','Fire']},cpuWins:2}}}})
  const db=s.load(),u=db.users[A]
  assert.equal(db.trackedAt,undefined)
  assert.deepEqual(u.earned,{'claude-25m':7})
  assert.equal(u.title,'')
  assert.deepEqual(u.progress.tools.claude,{tokens:0,prompts:4,days:['2026-12-01'],recent:{}})
  assert.deepEqual(u.progress.tools.codex,{tokens:0,prompts:0,days:[],recent:{}})
  assert.deepEqual(u.progress.cleared,{spar:[],rival:['Ship'],boss:[]})
  assert.deepEqual(s.files(),['save.json'])
})

test('an old score becomes coins, up to a limit',t=>{
  const coins=score=>box(t,{version:2,host:A,users:{[A]:{name:'Maker',score,tracker:KEY}}}).load().users[A].coins
  assert.deepEqual([0,730,COINS.oldScore,99999].map(coins),[0,730,1000,1000])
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
  assert.deepEqual([db.users[A].coins,db.users[A].progress.cpuWins],[5,2])
})
