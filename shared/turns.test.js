import test from 'node:test'
import assert from 'node:assert/strict'
import {agents,agent,FAMILIES,STARTERS} from './agents.js'
import {TYPES,TYPE_CHART,typeMatchup,getMatchupHints} from './matchups.js'
import {canUse,damage,newPlayer,PASSIVES,startTurns,strike,switchAgent} from './turns.js'

function duel(left,right){
  const g={round:0,p:[left,right].map(a=>newPlayer(null,a))}
  startTurns(g)
  return g
}
// Skip straight to a given side's turn.
const on=(g,side)=>{g.turn=side;return g}

test('18 fighters: every family has one of each element, and starters form a triangle',()=>{
  assert.equal(agents.length,18)
  assert.equal(new Set(agents.map(a=>a.name)).size,18)
  for(const f of Object.keys(FAMILIES)){
    const own=agents.filter(a=>a.family===f)
    assert.deepEqual(own.map(a=>a.type).sort(),[...TYPES].sort())
    // Ship has the biggest power move of its family.
    const power=a=>a.moves[1].d
    assert.equal(own.reduce((x,y)=>power(y)>power(x)?y:x).type,'Ship')
  }
  const s=STARTERS.map(id=>agent(id))
  assert.equal(new Set(s.map(a=>a.family)).size,3)
  for(const a of s)assert.deepEqual(s.map(b=>typeMatchup(a.type,b.type).label).sort(),['normal','resist','super'])
  assert.throws(()=>agent(0))
})

test('the element wheel is balanced: two strong, two weak, never both',()=>{
  for(const t of TYPES){
    const {strong,weak}=getMatchupHints(t)
    assert.equal(strong.length,2);assert.equal(weak.length,2)
    for(const x of strong){assert(!TYPE_CHART[x].includes(t));assert.equal(typeMatchup(x,t).label,'resist')}
    assert.equal(typeMatchup(t,t).mult,1)
  }
})

test('speed chooses the opener, ties favor the host and repeated initialization preserves turns',()=>{
  assert.equal(duel('hardhat','barista').turn,1)
  const g=duel('barista','barista')
  assert.equal(g.turn,0)
  for(const m of [-1,3,4,0.5,'1'])assert.throws(()=>strike(g,0,m))
  assert.throws(()=>strike(g,1,0))
  const hit=strike(g,0,0)
  startTurns(g)
  assert.equal(g.turn,1)
  assert.deepEqual(g.log,[hit])
})

test('a shield does nothing until it is hit, then blocks once and hits back',()=>{
  const g=on(duel('barista','barista'),0)
  const up=strike(g,0,2)
  assert.equal(up.dmg,0)
  assert.equal(up.guard,26)
  assert.equal(g.p[1].hp,100)
  const hit=strike(g,1,1)
  assert.equal(hit.blocked,26)
  assert.equal(hit.dmg,6)
  assert.deepEqual(hit.counter,{dmg:13,heal:0,name:'Steam Screen'})
  assert.equal(g.p[0].hp,94)
  assert.equal(g.p[1].hp,87)
  assert.equal(g.p[0].guard,0)
  assert.equal(strike(on(g,1),1,0).blocked,0)
})

test('a raised shield stays up through its owner\'s own attacks and cannot be raised twice',()=>{
  const g=on(duel('hardhat','hardhat'),0)
  strike(g,0,2);strike(g,1,2)
  strike(g,0,0)
  assert.equal(g.p[0].guard,30)
  assert.equal(g.p[1].guard,0)
  g.p[0].cd=[0,0,0]
  assert(!canUse(g.p[0],2))
  assert.throws(()=>strike(on(g,0),0,2))
})

test('knockouts end play at once, by the attack or by the shield hitting back',()=>{
  const g=on(duel('barista','barista'),0)
  g.p[1].hp=1
  strike(g,0,0)
  assert.equal(g.p[1].hp,0)
  assert.equal(g.winner,0)
  assert.throws(()=>strike(g,1,0))
  // No hitting back from a knocked-out defender.
  const k=on(duel('barista','barista'),0)
  k.p[1].hp=3;k.p[1].guard=26
  assert.equal(strike(k,0,1).counter,undefined)
  assert.equal(k.winner,0)
  // The attacker can fall to the shield.
  const c=on(duel('barista','barista'),0)
  c.p[0].hp=13;c.p[1].guard=26
  strike(c,0,1)
  assert.equal(c.winner,1)
  assert.equal(c.p[1].fork,undefined)
})

test('Fork copies one blocked power, consumes a turn and cannot chain',()=>{
  const g=on(duel('barista','tracer'),0)
  strike(g,0,2)
  strike(g,1,1)
  assert.equal(g.p[0].fork,'tracer')
  const ev=strike(g,0,3)
  assert.equal(ev.moveName,'Fork / Bug Swarm')
  assert.equal(ev.type,'Debug')
  assert.equal(ev.source,'tracer')
  assert.equal(ev.fork,true)
  assert.equal(ev.dmg,41)
  assert.equal(g.p[0].fork,undefined)
  assert.equal(g.turn,1)
  strike(g,1,0)
  assert.throws(()=>strike(g,0,3))
})

test('each element\'s passive',()=>{
  // Caffeinated: quick attacks recharge twice as fast.
  let g=on(duel('barista','barista'),0)
  strike(g,0,1);assert.deepEqual(g.p[0].cd,[0,2,0])
  strike(on(g,0),0,0);assert.deepEqual(g.p[0].cd,[0,0,0])
  // Others recharge by one.
  g=on(duel('hardhat','barista'),0)
  strike(g,0,1);strike(on(g,0),0,0);assert.deepEqual(g.p[0].cd,[0,1,0])
  // Focus: one stronger attack after a shield.
  g=on(duel('headphones','gamer'),0)
  strike(g,0,2)
  assert.equal(strike(on(g,0),0,0).dmg,Math.round(17*PASSIVES.Focus.next))
  assert.equal(strike(on(g,0),0,0).dmg,17)
  // Debug: reflects part of what it blocked.
  g=on(duel('tracer','detective'),0)
  g.p[1].guard=26
  assert.equal(strike(g,0,1).counter.dmg,14+8)
  // Ship: weaker shield.
  g=on(duel('rocket','barista'),0)
  assert.equal(strike(g,0,2).guard,15)
  // Research: grows, up to a limit.
  g=on(duel('scholar','scientist'),0)
  const hits=[]
  for(let i=0;i<7;i++){g.p[1].hp=100;hits.push(strike(on(g,0),0,0).dmg)}
  assert.deepEqual(hits,[18,20,22,24,26,28,28])
  // Refactor: heals when its shield is hit, never past full.
  g=on(duel('barista','hardhat'),0)
  Object.assign(g.p[1],{hp:50,guard:30})
  assert.equal(strike(g,0,0).counter.heal,6)
  assert.equal(g.p[1].hp,56)
  g=on(duel('barista','hardhat'),0)
  g.p[1].guard=30
  assert.equal(strike(g,0,0).counter.heal,0)
  assert.equal(g.p[1].hp,100)
})

test('damage previews match what a strike does',()=>{
  for(const a of agents)for(const b of agents)for(const m of [0,1]){
    const g=on(duel(a.id,b.id),0),p=damage(g.p[0],g.p[1],m)
    assert.equal(strike(g,0,m).dmg,p.dmg)
  }
})

test('switch once on your turn; keep damage, recharge, shield and initiative',()=>{
  const g=on(duel('headphones','tracer'),0)
  strike(g,0,2)
  assert.throws(()=>switchAgent(g,0,'rocket'))
  g.turn=0
  assert.throws(()=>switchAgent(g,0,'kindle'))
  assert.throws(()=>switchAgent(g,0,2))
  switchAgent(g,0,'rocket')
  const p=g.p[0]
  assert.equal(p.a,'rocket');assert.equal(p.guard,26);assert.deepEqual(p.cd,[0,0,2])
  assert.equal(p.focus,undefined);assert.equal(p.study,0)
  assert.throws(()=>switchAgent(g,0,'barista'))
})

test('a 40-turn match goes to whoever has more HP',()=>{
  const g=on(duel('barista','barista'),0)
  g.round=39;g.p[0].hp=60
  strike(g,0,2)
  assert.equal(g.winner,1)
})
