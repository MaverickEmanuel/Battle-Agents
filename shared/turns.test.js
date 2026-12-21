import test from 'node:test'
import assert from 'node:assert/strict'
import {startTurns, strike} from './turns.js'

function duel(left,right){
  const g = {round:0,p:[left,right].map(a => ({a,hp:100,cd:[0,0,0]}))}
  startTurns(g)
  return g
}

test('speed chooses the opener, ties favor the host and repeated initialization preserves turns',()=>{
  assert.equal(duel(1,0).turn,1)
  const g = duel(0,0)
  assert.equal(g.turn,0)
  for(const m of [-1,3,0.5,'1']) assert.throws(()=>strike(g,0,m))
  assert.throws(()=>strike(g,1,0))
  const hit = strike(g,0,0)
  startTurns(g)
  assert.equal(g.turn,1)
  assert.deepEqual(g.log,[hit])
})

test('guard blocks one incoming hit and cooldown ticks only on the owner’s moves',()=>{
  const g = duel(0,0)
  strike(g,0,2)
  const hit = strike(g,1,1)
  assert.equal(hit.blocked,26)
  assert.equal(hit.dmg,10)
  assert.equal(g.p[0].guard,0)
  assert.equal(g.p[0].cd[2],2)
  for(const remaining of [1,0]){
    assert.throws(()=>strike(g,0,2))
    strike(g,0,0)
    assert.equal(g.p[0].cd[2],remaining)
    assert.equal(strike(g,1,0).blocked,0)
  }
  strike(g,0,2)
  assert.equal(strike(g,1,0).dmg,0)
})

test('knockout clamps HP, ends play immediately and disallows a counterattack',()=>{
  const g = duel(0,2)
  g.p[1].hp = 1
  assert.equal(strike(g,0,0).eff,'super')
  assert.equal(g.p[1].hp,0)
  assert.equal(g.winner,0)
  assert.throws(()=>strike(g,1,0))
  assert.equal(g.round,1)
})

test('Fork copies one blocked power, consumes a turn and cannot chain',()=>{
 const g=duel(0,1)
 strike(g,0,2)
 strike(g,1,1)
 assert.equal(g.p[0].fork,1)
 const ev=strike(g,0,3)
 assert.equal(ev.moveName,'Fork / Tidal Slam')
 assert.equal(ev.type,'Water')
 assert.equal(g.p[0].fork,undefined)
 assert.equal(g.turn,1)
 strike(g,1,0)
 assert.throws(()=>strike(g,0,3))
})

test('switch once on your turn and retain damage, cooldown and initiative',async()=>{
 const {switchAgent}=await import('./turns.js')
 const g=duel(0,1)
 strike(g,0,1)
 assert.throws(()=>switchAgent(g,0,2))
 strike(g,1,0)
 const before=structuredClone(g.p[0])
 switchAgent(g,0,2)
 assert.deepEqual(g.p[0],{...before,a:2,switched:true})
 assert.throws(()=>switchAgent(g,0,3))
 assert.equal(strike(g,0,0).dmg,22)
})
