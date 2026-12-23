import test from 'node:test'
import assert from 'node:assert/strict'
import {agents,agent,STARTERS,TYPES} from './agents.js'
import {chooseCpu,cpuTeam,elementsOf,ladderTeam} from './cpu.js'
import {isLegal,isTeam} from './fight.js'
import {lockIn,movesOf,newMatch} from './match.js'

function lcg(seed){return ()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)}
const teamFrom=rng=>{const t=new Set();while(t.size<3)t.add(agents[Math.floor(rng()*18)].id);return [...t]}

test('the CPU always picks legally, without changing the fight',()=>{
 const rng=lcg(7)
 for(const level of ['spar','rival','boss'])for(let n=0;n<6;n++){
  const g=newMatch([teamFrom(rng),teamFrom(rng)])
  while(g.winner==null)for(const s of [0,1]){
   const before=JSON.stringify(g),pick=chooseCpu(g,s,movesOf(g,1-s),{level,rng})
   assert(isLegal(g.p[s],pick))
   assert.equal(JSON.stringify(g),before)
   lockIn(g,s,pick)
  }
 }
})
test('a pick already made by the other side does not change what the CPU does',()=>{
 for(const move of [0,1,2]){
  const g=newMatch([STARTERS,STARTERS]),blind=chooseCpu(g,1,[],{rng:lcg(3)})
  lockIn(g,0,{agent:0,move})
  assert.deepEqual(chooseCpu(g,1,[],{rng:lcg(3)}),blind)
 }
})
test('each level plays better than the one below',()=>{
 for(const [better,worse] of [['rival','spar'],['boss','rival']])assert(share(better,worse)>.53,better+' '+share(better,worse))
})
function share(better,worse){
 const rng=lcg(99),games=400
 let wins=0
 for(let i=0;i<games;i++){
  const a=teamFrom(rng),b=teamFrom(rng)
  for(const side of [0,1]){
   const g=newMatch([a,b])
   while(g.winner==null)for(const s of [0,1])lockIn(g,s,chooseCpu(g,s,movesOf(g,1-s),{level:s===side?better:worse,rng}))
   wins+=g.winner===side?1:g.winner===2?.5:0
  }
 }
 return wins/(games*2)
}
test('two ladder wins meet all six elements, and nobody fights a twin',()=>{
 for(let wins=0;wins<12;wins++){
  const team=ladderTeam(wins,STARTERS),next=ladderTeam(wins+1,STARTERS)
  assert(isTeam(team))
  assert(!team.some(id=>STARTERS.includes(id)))
  assert.deepEqual([...elementsOf(team),...elementsOf(next)].sort(),[...TYPES].sort())
 }
 // Bringing all three of one element leaves no choice.
 assert(isTeam(ladderTeam(0,agents.filter(a=>a.type==='Debug').map(a=>a.id))))
 assert.deepEqual(cpuTeam(['pilot','gamer','probe'],0),['pilot','gamer','probe'])
 for(const bad of [undefined,'auto',['pilot'],['pilot','pilot','gamer']])assert.deepEqual(cpuTeam(bad,3),ladderTeam(3))
 assert(new Set(Array.from({length:6},(_,w)=>ladderTeam(w)).flat()).size>12)
 assert(ladderTeam(0).every(id=>agent(id)))
})
