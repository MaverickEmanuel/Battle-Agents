import test from 'node:test'
import assert from 'node:assert/strict'
import {agents,agent} from './agents.js'
import {canUse,newPlayer,startTurns,strike} from './turns.js'
import {chooseCpuMove,pickSoloOpponent} from './cpu.js'

function lcg(seed){return ()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)}

test('takes a certain win, and never picks an unavailable move or changes the game',()=>{
  const bot=newPlayer(null,'barista'),foe={...newPlayer(null,'gamer'),hp:12}
  for(const difficulty of ['rival','boss'])assert([0,1].includes(chooseCpuMove(bot,foe,{difficulty,rng:()=>.5})))
  const rng=lcg(7)
  for(const difficulty of ['spar','rival','boss'])for(let i=0;i<120;i++){
    const make=()=>({...newPlayer(null,agents[Math.floor(rng()*18)].id),hp:1+Math.floor(rng()*100),cd:[0,Math.floor(rng()*4),Math.floor(rng()*3)],guard:rng()<.3?26:0,...(rng()<.2?{fork:'pilot'}:{})})
    const a=make(),b=make(),before=JSON.stringify([a,b])
    assert(canUse(a,chooseCpuMove(a,b,{difficulty,rng})))
    assert.equal(JSON.stringify([a,b]),before)
  }
})

test('harder CPUs play better',()=>{
  const rng=lcg(99)
  function winsFor(x,y,games){
    let wins=0
    for(let i=0;i<games;i++){
      const a=agents[i%18].id,b=agents[(i*7+5)%18].id
      // Play both sides of every pairing.
      for(const flip of [0,1]){
        const g={round:0,p:[a,b].map(id=>newPlayer(null,id))}
        startTurns(g)
        while(g.winner==null)strike(g,g.turn,chooseCpuMove(g.p[g.turn],g.p[1-g.turn],{difficulty:g.turn===flip?x:y,rng}))
        wins+=g.winner===flip?1:g.winner===2?.5:0
      }
    }
    return wins/(games*2)
  }
  assert(winsFor('rival','spar',72)>.58)
  assert(winsFor('boss','rival',36)>.52)
})

test('the ladder covers all six elements in six fights and never mirrors',()=>{
  assert.equal(pickSoloOpponent('barista',{requestedCpu:'pilot'}),'pilot')
  assert.equal(pickSoloOpponent('pilot',{requestedCpu:'pilot'}),'pilot')
  for(const bad of [3,'kindle',null])assert.equal(pickSoloOpponent('barista',{requestedCpu:bad}),pickSoloOpponent('barista'))
  for(const {id} of agents){
    const seen=Array.from({length:17},(_,streak)=>pickSoloOpponent(id,{streak}))
    assert.equal(new Set(seen).size,17)
    assert(!seen.includes(id))
    assert(new Set(seen.slice(0,6).map(x=>agent(x).type)).size===6)
    assert.equal(pickSoloOpponent(id,{streak:17}),seen[0])
  }
})
