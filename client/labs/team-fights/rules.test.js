import test from 'node:test'
import assert from 'node:assert/strict'
import {DEFAULTS,FORK,POWER,QUICK,SHIELD,isLegal,newMatch,options,outcome,resolve} from './rules.js'
import {chooseCpu} from './cpu.js'

const FORKS={...DEFAULTS,fork:'pierces'}
const pick=(agent,move)=>({agent,move})
const play=(g,a,b,R=DEFAULTS)=>resolve(g,[a,b],R)

test('power beats quick, quick beats shield, shield beats power',()=>{
 for(const [a,b] of [[POWER,QUICK],[QUICK,SHIELD],[SHIELD,POWER],[FORK,QUICK],[FORK,SHIELD]]){
  assert.equal(outcome(a,b,FORKS),'win')
  assert.equal(outcome(b,a,FORKS),'lose')
 }
 for(const [a,b] of [[QUICK,QUICK],[POWER,POWER],[FORK,POWER],[POWER,FORK],[FORK,FORK]])assert.equal(outcome(a,b,FORKS),'clash')
 assert.equal(outcome(SHIELD,SHIELD,FORKS),'none')
 assert.equal(outcome(FORK,SHIELD,{...DEFAULTS,fork:'blocked'}),'lose')
})
test('a losing move does nothing but still fills context',()=>{
 const {next}=play(newMatch(),pick(0,POWER),pick(1,QUICK))
 assert.equal(next.p[0].team[0].hp,60)
 assert.equal(next.p[1].team[1].hp,60-32)
 assert.deepEqual([next.p[0].team[0].context,next.p[1].team[1].context],[2,1])
})
test('a shield stops power and hits back, and earns a Fork only if that rule is on',()=>{
 const {next,events}=play(newMatch(),pick(1,POWER),pick(0,SHIELD),FORKS)
 assert.equal(next.p[1].team[0].hp,60)
 assert.equal(next.p[0].team[1].hp,60-13)
 assert.equal(next.p[1].fork,'tracer')
 assert.equal(events[0].shield,'barista')
 const used=play(next,pick(0,QUICK),pick(2,FORK),FORKS).next
 assert.equal(used.p[0].team[0].hp,60-41)
 assert.equal(used.p[1].fork,null)
 assert.equal(used.p[1].team[2].context,0)
 const plain=play(newMatch(),pick(1,POWER),pick(0,SHIELD)).next
 assert.deepEqual([plain.p[1].fork,plain.p[0].team[1].hp],[null,60-13])
})
test('both sides land when they pick the same attack, even a knockout',()=>{
 const g=newMatch()
 for(const p of g.p){p.team[0].hp=5;p.team[1].hp=p.team[2].hp=0}
 assert.equal(play(g,pick(0,QUICK),pick(0,QUICK)).next.winner,2)
 g.p[1].team[0].hp=6
 assert.equal(play(g,pick(0,QUICK),pick(0,QUICK)).next.winner,1)
 assert.equal(play(g,pick(0,QUICK),pick(0,QUICK),{...DEFAULTS,doubleKo:'draw'}).next.winner,2)
})
test('full context sits out exactly one round, and resting clears a block',()=>{
 let g=newMatch()
 g=play(g,pick(0,SHIELD),pick(0,SHIELD)).next
 g=play(g,pick(0,SHIELD),pick(1,SHIELD)).next
 assert.ok(g.p[0].team[0].compacting)
 assert.deepEqual(g.p[0].team.map(a=>a.compacted),[1,0,0])
 assert.equal(g.p[1].team[0].context,1)
 assert.equal(isLegal(g.p[0],pick(0,QUICK)),false)
 g=play(g,pick(1,SHIELD),pick(1,SHIELD)).next
 assert.deepEqual([g.p[0].team[0].compacting,g.p[0].team[0].context],[false,0])
})
test('the last agent keeps fighting, or compacts in the open if the rule says so',()=>{
 const g=newMatch()
 g.p[0].team[1].hp=g.p[0].team[2].hp=0
 g.p[0].team[0].context=3
 const stays=play(g,pick(0,SHIELD),pick(0,SHIELD)).next
 assert.equal(stays.p[0].team[0].context,3)
 assert.equal(stays.p[0].team[0].compacted,0)
 assert.ok(options(stays.p[0]).length)
 const R={...DEFAULTS,last:'compacts'},open=play(g,pick(0,SHIELD),pick(0,SHIELD),R).next
 assert.equal(isLegal(open.p[0],null),true)
 assert.equal(play(open,null,pick(1,QUICK),R).next.p[0].team[0].hp,60-Math.round(19*1.25))
})
test('a quick smashes a shield, and each compaction means more damage from everything',()=>{
 const g=newMatch()
 assert.equal(play(g,pick(0,QUICK),pick(0,SHIELD)).next.p[1].team[0].hp,60-20)
 g.p[1].team[0].context=2
 assert.equal(play(g,pick(0,POWER),pick(0,POWER)).next.p[1].team[0].hp,60-32)
 g.p[1].team[0].compacted=2
 assert.equal(play(g,pick(0,QUICK),pick(0,SHIELD)).next.p[1].team[0].hp,60-Math.round(16*1.25*1.5))
 assert.equal(play(g,pick(0,POWER),pick(0,POWER)).next.p[1].team[0].hp,60-48)
 assert.equal(play(g,pick(0,POWER),pick(0,POWER)).next.p[0].team[0].hp,60-32)
 assert.equal(play(g,pick(0,SHIELD),pick(0,POWER)).next.p[1].team[0].hp,60-Math.round(13*1.5))
})
test('resolving leaves the old state alone, and CPU matches always end legally',()=>{
 for(const last of ['stays','compacts'])for(let n=0;n<8;n++){
  const R={...DEFAULTS,last},seen=[[],[]]
  let g=newMatch(R)
  while(g.winner==null){
   const before=JSON.stringify(g),picks=[0,1].map(s=>chooseCpu(g,s,seen[1-s],{rules:R,level:n%2?'easy':'normal'}))
   picks.forEach((k,s)=>{assert.ok(isLegal(g.p[s],k));if(k)seen[s].push(k.move)})
   const {next}=resolve(g,picks,R)
   assert.equal(JSON.stringify(g),before)
   g=next
  }
  assert.ok(g.round<=R.maxRounds)
 }
})
