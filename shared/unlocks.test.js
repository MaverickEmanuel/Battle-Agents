import test from 'node:test'
import assert from 'node:assert/strict'
import {agents,FAMILIES,STARTERS} from './agents.js'
import {HARNESSES,TOOLS} from './harnesses.js'
import {leagueAt} from './league.js'
import {newPlayer} from './player.js'
import {UNLOCKS} from './settings.js'
import {hasAgent,needs,owned,unlockFor,unlockNew} from './unlocks.js'

const player=(trophies=0,counted={})=>{
 const u=newPlayer()
 u.trophies=trophies
 for(const [t,n] of Object.entries(counted))u.progress.tools[t].tokens=n
 return u
}
test('what Hard-hat needs with today\'s numbers',()=>{
 assert.deepEqual(unlockFor('hardhat'),{agent:'hardhat',harness:'claude',step:3,tokens:45_000_000,league:'gold',trophies:700})
 assert.deepEqual(needs(player(412,{claude:12_400_000}),'hardhat'),{tokens:{have:12_400_000,goal:45_000_000,done:false},trophies:{have:412,goal:700,done:false},done:false})
 assert.deepEqual(needs(player(700,{claude:12_400_000}),'hardhat'),{tokens:{have:12_400_000,goal:45_000_000,done:false},trophies:{have:700,goal:700,done:true},done:false})
 assert.equal(needs(player(700,{claude:45_000_000}),'hardhat').done,true)
})
test('every family unlocks five agents in roster order with its own tool, and starters need nothing',()=>{
 for(const [f,{harness}] of Object.entries(FAMILIES)){
  assert.equal(HARNESSES[harness].family,f)
  const goals=agents.filter(a=>a.family===f&&!STARTERS.includes(a.id)).map(a=>unlockFor(a.id))
  assert.deepEqual(goals.map(g=>[g.step,g.tokens,g.trophies,g.harness]),UNLOCKS.map((u,i)=>[i+1,u.tokens,leagueAt(u.league).from,harness]))
 }
 for(const id of STARTERS)assert.deepEqual([unlockFor(id),needs(player(),id),hasAgent(player(),id)],[null,null,true])
})
test('an agent needs both its tokens and its league, and stays once unlocked',()=>{
 const [first,second]=UNLOCKS,{from}=leagueAt(second.league)
 const u=player(0,{claude:second.tokens,codex:first.tokens-1})
 assert.deepEqual(unlockNew(u,5),['headphones'])
 assert.deepEqual(unlockNew(u,6),[])
 u.trophies=from
 assert.deepEqual(unlockNew(u,7),['detective'])
 assert.deepEqual(u.unlocked,{headphones:5,detective:7})
 assert.deepEqual(owned(u),['barista','headphones','detective','tracer','astronomer'])
 u.trophies=0;u.progress.tools.claude.tokens=0
 assert.deepEqual([hasAgent(u,'detective'),hasAgent(u,'hardhat'),hasAgent(u,'gamer')],[true,false,false])
 for(const odd of [0,undefined,'__proto__','constructor'])assert.equal(hasAgent(u,odd),false)
})
test('a new agent joins at the lowest level in the team',()=>{
 const u=player(0,{claude:UNLOCKS[0].tokens,codex:UNLOCKS[0].tokens})
 u.levels={barista:4,tracer:3}
 unlockNew(u,1)
 assert.deepEqual(u.levels,{barista:4,tracer:3})
 u.levels.astronomer=6
 u.unlocked={}
 unlockNew(u,1)
 assert.deepEqual(u.levels,{barista:4,tracer:3,astronomer:6,headphones:3,gamer:3})
})
test('with everything done, all 18 are there',()=>{
 const u=player(leagueAt(UNLOCKS.at(-1).league).from,Object.fromEntries(TOOLS.map(t=>[t,UNLOCKS.at(-1).tokens])))
 assert.equal(unlockNew(u,1).length,15)
 assert.deepEqual(owned(u),agents.map(a=>a.id))
})
