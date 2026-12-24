import test from 'node:test'
import assert from 'node:assert/strict'
import {agents,FAMILIES,STARTERS,TYPES} from './agents.js'
import {RULES,POWER,QUICK,SHIELD,damageOf,hpOf,isLegal,isTeam,newFight,options,outcome,powerOf,resolve,smashOf} from './fight.js'

const pick=(agent,move)=>({agent,move})
const play=(g,a,b,R=RULES)=>resolve(g,[a,b],R)

test('18 agents: every family has one of each element, and starters are one per family',()=>{
 assert.equal(agents.length,18)
 assert.equal(new Set(agents.map(a=>a.name)).size,18)
 for(const f of Object.keys(FAMILIES)){
  const own=agents.filter(a=>a.family===f)
  assert.deepEqual(own.map(a=>a.type).sort(),[...TYPES].sort())
  assert.equal(own.filter(a=>STARTERS.includes(a.id)).length,1)
 }
})
test('a team is three different agents',()=>{
 assert(isTeam([...STARTERS]))
 for(const bad of [null,'barista',['barista','tracer'],['barista','barista','tracer'],['barista','tracer','kindle'],['barista','tracer',0],[...STARTERS,'gamer']])assert(!isTeam(bad))
})
test('attacks clash, quick beats shield, shield beats power',()=>{
 for(const [a,b] of [[QUICK,SHIELD],[SHIELD,POWER]]){
  assert.equal(outcome(a,b),'win')
  assert.equal(outcome(b,a),'lose')
 }
 for(const [a,b] of [[QUICK,QUICK],[POWER,POWER],[QUICK,POWER],[POWER,QUICK]])assert.equal(outcome(a,b),'clash')
 assert.equal(outcome(SHIELD,SHIELD),'none')
})
test('a quick and a power both land in full',()=>{
 const {next,events}=play(newFight(),pick(0,POWER),pick(1,QUICK))
 assert.equal(next.p[0].team[0].hp,RULES.hp-19)
 assert.equal(next.p[1].team[1].hp,RULES.hp-32)
 assert.deepEqual(events.map(e=>[e.side,e.dmg]),[[0,32],[1,19]])
 assert.deepEqual([next.p[0].team[0].context,next.p[1].team[1].context],[2,1])
})
test('a shield stops power and hits back',()=>{
 const {next,events,fallen}=play(newFight(),pick(1,POWER),pick(0,SHIELD))
 assert.equal(next.p[1].team[0].hp,RULES.hp)
 assert.equal(next.p[0].team[1].hp,RULES.hp-13)
 assert.equal(events[0].shield,'barista')
 assert.deepEqual(fallen,[])
})
test('a knockout names who did it, also when a shield hits back',()=>{
 const g=newFight()
 g.p[0].team[1].hp=13
 assert.deepEqual(play(g,pick(1,POWER),pick(0,SHIELD)).fallen,[{side:0,id:'tracer',by:'barista'}])
 g.p[1].team[2].hp=1
 assert.deepEqual(play(g,pick(1,QUICK),pick(2,QUICK)).fallen,[{side:0,id:'tracer',by:'astronomer'},{side:1,id:'astronomer',by:'tracer'}])
})
test('both sides land when they pick the same attack, even a knockout',()=>{
 const g=newFight()
 for(const p of g.p){p.team[0].hp=5;p.team[1].hp=p.team[2].hp=0}
 assert.equal(play(g,pick(0,QUICK),pick(0,QUICK)).next.winner,2)
 g.p[1].team[0].hp=6
 assert.equal(play(g,pick(0,QUICK),pick(0,QUICK)).next.winner,1)
 assert.equal(play(g,pick(0,QUICK),pick(0,QUICK),{...RULES,doubleKo:'draw'}).next.winner,2)
})
test('full context sits out exactly one round, and resting clears a block',()=>{
 let g=newFight()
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
 const g=newFight()
 g.p[0].team[1].hp=g.p[0].team[2].hp=0
 g.p[0].team[0].context=3
 const stays=play(g,pick(0,SHIELD),pick(0,SHIELD)).next
 assert.equal(stays.p[0].team[0].context,3)
 assert.equal(stays.p[0].team[0].compacted,0)
 assert.ok(options(stays.p[0]).length)
 const R={...RULES,last:'compacts'},open=play(g,pick(0,SHIELD),pick(0,SHIELD),R).next
 assert.equal(isLegal(open.p[0],null),true)
 assert.equal(play(open,null,pick(1,QUICK),R).next.p[0].team[0].hp,RULES.hp-Math.round(19*1.25))
})
test('a quick smashes a shield, and each compaction means more damage from everything',()=>{
 const g=newFight()
 assert.equal(play(g,pick(0,QUICK),pick(0,SHIELD)).next.p[1].team[0].hp,RULES.hp-20)
 g.p[1].team[0].context=2
 assert.equal(play(g,pick(0,POWER),pick(0,POWER)).next.p[1].team[0].hp,RULES.hp-32)
 g.p[1].team[0].compacted=2
 assert.equal(play(g,pick(0,QUICK),pick(0,SHIELD)).next.p[1].team[0].hp,RULES.hp-Math.round(16*1.25*1.5))
 assert.equal(play(g,pick(0,POWER),pick(0,POWER)).next.p[1].team[0].hp,RULES.hp-48)
 assert.equal(play(g,pick(0,POWER),pick(0,POWER)).next.p[0].team[0].hp,RULES.hp-32)
 assert.equal(play(g,pick(0,SHIELD),pick(0,POWER)).next.p[1].team[0].hp,RULES.hp-Math.round(13*1.5))
})
test('resolving leaves the old state alone, and someone can always fight',()=>{
 for(let n=0;n<200;n++){
  let g=newFight()
  while(g.winner==null){
   const before=JSON.stringify(g),picks=g.p.map(p=>{const o=options(p);assert(o.length);return o[Math.floor(Math.random()*o.length)]})
   const {next}=resolve(g,picks)
   assert.equal(JSON.stringify(g),before)
   g=next
  }
  assert(g.round<=RULES.maxRounds)
 }
})
test('a level adds HP and damage, to the attack, the smash and the hit back',()=>{
 const R={...RULES,growth:.05}
 assert.deepEqual([powerOf(1,R),powerOf(3,R),hpOf(1,R),hpOf(3,R),hpOf(10,R)],[1,1.1,100,110,145])
 assert.deepEqual([0,1,2].map(m=>damageOf('barista',m,10,R)),[23,46,19])
 assert.deepEqual([smashOf('barista',1,R),smashOf('barista',10,R)],[20,29])
 const g=newFight(undefined,R,[[10,1,1],[1,1,3]])
 assert.deepEqual(g.p.map(p=>p.team.map(a=>[a.level,a.hp])),[[[10,145],[1,100],[1,100]],[[1,100],[1,100],[3,110]]])
 const {next,events}=play(g,pick(0,POWER),pick(2,QUICK),R)
 assert.deepEqual(events.map(e=>e.dmg),[46,20])
 assert.deepEqual([next.p[0].team[0].hp,next.p[1].team[2].hp],[125,64])
 // The shield of a level 3 agent stops any power, and hits back with its own strength.
 assert.deepEqual(play(g,pick(0,POWER),pick(2,SHIELD),R).events.map(e=>[e.dmg,e.counter.dmg]),[[0,13]])
 assert.equal(play(g,pick(0,QUICK),pick(2,SHIELD),R).next.p[1].team[2].hp,81)
})
