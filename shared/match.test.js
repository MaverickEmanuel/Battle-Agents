import test from 'node:test'
import assert from 'node:assert/strict'
import {STARTERS} from './agents.js'
import {knockoutsBy,lockIn,movesOf,newMatch,randomPick,viewFor} from './match.js'

const pick=(agent,move)=>({agent,move})
test('nothing happens until both sides have picked, and a pick cannot be changed',()=>{
 const g=newMatch([STARTERS,STARTERS])
 assert.equal(lockIn(g,1,pick(1,1)),false)
 assert.equal(g.round,0)
 assert.throws(()=>lockIn(g,1,pick(1,2)))
 for(const bad of [null,undefined,pick(3,0),pick(0,3),pick('0',0),{}])assert.throws(()=>lockIn(g,0,bad))
 assert.equal(lockIn(g,0,pick(0,0)),true)
 assert.equal(g.round,1)
 assert.deepEqual(g.picks,[null,null])
 assert.deepEqual(g.up,[0,1])
 assert.deepEqual([movesOf(g,0),movesOf(g,1)],[[0],[1]])
 assert.equal(g.log[0].picks[1].id,'tracer')
})
test('a player sees that the other side has picked, but not what',()=>{
 const g=newMatch([STARTERS,STARTERS]),before=JSON.stringify(viewFor(g,0))
 lockIn(g,1,pick(2,1))
 const seen=viewFor(g,0)
 assert.deepEqual(seen.locked,[false,true])
 assert.equal(JSON.stringify({...seen,locked:[false,false]}),before)
 assert.deepEqual(viewFor(g,1).mine,{agent:2,move:1,id:'astronomer'})
})
test('every player sees themselves as side 0',()=>{
 const g=newMatch([STARTERS,['gamer','probe','pilot']])
 g.p[1].team[0].hp=1;g.p[1].team[1].hp=g.p[1].team[2].hp=0
 lockIn(g,0,pick(1,0));lockIn(g,1,pick(0,0))
 const [a,b]=[viewFor(g,0),viewFor(g,1)]
 assert.deepEqual([a.winner,b.winner],[0,1])
 assert.deepEqual([a.p[0].team[1].id,b.p[0].team[0].id,b.p[1].team[1].id],['tracer','gamer','tracer'])
 assert.deepEqual([a.up,b.up],[[1,0],[0,1]])
 assert.deepEqual(b.log[0].picks.map(p=>p.id),['gamer','tracer'])
 assert.deepEqual([a,b].map(v=>v.log[0].events.find(e=>e.source==='gamer').side),[1,0])
 assert.deepEqual([a,b].map(v=>v.log[0].fallen[0].side),[1,0])
})
test('running out of time keeps the agent that is in, if it can fight',()=>{
 const g=newMatch([STARTERS,STARTERS])
 lockIn(g,0,pick(1,0));lockIn(g,1,pick(0,0))
 for(let i=0;i<20;i++)assert.equal(randomPick(g,0).agent,1)
 g.p[0].team[1].compacting=true
 for(let i=0;i<20;i++)assert.notEqual(randomPick(g,0).agent,1)
})
test('knockouts are listed for the side that made them',()=>{
 const g=newMatch([STARTERS,STARTERS])
 g.p[1].team[0].hp=1
 lockIn(g,0,pick(1,0));lockIn(g,1,pick(0,0))
 assert.deepEqual(knockoutsBy(g,0),[{side:1,id:'barista',by:'tracer'}])
 assert.deepEqual(knockoutsBy(g,1),[])
})
test('both players see the level of every agent, on the right side',()=>{
 const g=newMatch([STARTERS,STARTERS],[[2,1,1],[1,4,1]]),levels=v=>v.p.map(p=>p.team.map(a=>a.level))
 assert.deepEqual([levels(viewFor(g,0)),levels(viewFor(g,1))],[[[2,1,1],[1,4,1]],[[1,4,1],[2,1,1]]])
})
