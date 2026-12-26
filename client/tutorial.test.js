import test from 'node:test'
import assert from 'node:assert/strict'
import {createTutorial,tutorialFight} from './tutorial.js'
import {answerTo,BETA,BETA_HP,betaMove,betaPick,GUIDED,LIMIT,momentOf,PLAYERS,tipFor} from './tutorial-script.js'
import {POWER,QUICK,RULES,SHIELD} from '../shared/fight.js'
import {newMatch} from '../shared/match.js'

// The same shuffle every run.
function dice(seed){return n=>{seed=(seed*1664525+1013904223)>>>0;return Math.floor(seed/2**32*n)}}
const open=g=>g.p[0].team.map((a,i)=>i).filter(i=>g.p[0].team[i].hp&&!g.p[0].team[i].compacting)
const stay=g=>open(g).includes(g.up[0])?g.up[0]:open(g)[0]
function fight(choose){
 const ask=tutorialFight()
 let g=ask({act:'solo',team:PLAYERS,cpu:BETA}).game
 while(g.winner==null){
  const [agent,move]=choose(g)
  g=ask({act:'pick',agent,move,round:g.round,code:g.code}).game
 }
 return g
}
// Plays by the tips, or by choose() where there is one, and collects every tip on the way.
function lesson(choose,start){
 const ask=tutorialFight(),tips=[],told={}
 let g=ask({act:'solo',team:PLAYERS,cpu:BETA}).game,chosen=null,picking=true
 const tip=()=>{const t=tipFor(g,{chosen,picking,told});told[t.id]??=momentOf(g,picking);tips.push({...t,round:g.round+1});return t}
 for(let step=0;g.winner==null&&step<200;step++){
  const t=tip(),place=+(t.point||'').split(':')[1]
  if(picking){chosen=t.id==='start'?start:place;picking=false;continue}
  if(!choose&&t.point==='change'){picking=true;continue}
  g=ask({act:'pick',agent:chosen,move:choose?choose(g):t.point?place:QUICK,round:g.round,code:g.code}).game
  const a=g.p[0].team[chosen]
  if(!a.hp||a.compacting){picking=true;chosen=null}
  if(open(g).length===1){chosen=open(g)[0];picking=false}
 }
 tip()
 return {g,tips,ids:new Set(tips.map(t=>t.id))}
}

test('Beta picks from past rounds only, never from the pick the player is making',()=>{
 for(const before of [[],[0],[1,2],[2,2,2],[0,1,2,0,1,2]]){
  const seen=[0,1,2].map(last=>{
   const ask=tutorialFight()
   let g=ask({act:'solo',team:PLAYERS,cpu:BETA}).game
   for(const move of [...before,last]){
    assert.deepEqual(g.locked,[false,true])
    g=ask({act:'pick',agent:stay(g),move,round:g.round,code:g.code}).game
   }
   const {id,move}=g.log.at(-1).picks[1]
   return id+move
  })
  assert.equal(new Set(seen).size,1)
 }
})
test('careless play wins',t=>{
 const roll=dice(20),styles={
  'always quick':g=>[stay(g),QUICK],'always power':g=>[stay(g),POWER],'always shield':g=>[stay(g),SHIELD],
  'in order':g=>[stay(g),g.round%3],'in reverse':g=>[stay(g),2-g.round%3],'quick, power':g=>[stay(g),g.round%2],
  'quick, shield':g=>[stay(g),g.round%2*2],'power, shield':g=>[stay(g),1+g.round%2],
  'random moves':g=>[stay(g),roll(3)],'random moves and agents':g=>[open(g)[roll(open(g).length)],roll(3)],
  'copies Beta':g=>[stay(g),g.log.at(-1)?.picks[1].move??0],'beats Beta’s last move':g=>[stay(g),answerTo(g.log.at(-1)?.picks[1].move??0)]
 }
 for(const [name,choose] of Object.entries(styles)){
  const games=name.startsWith('random')?1500:1,ends=Array.from({length:games},()=>fight(choose)),won=ends.filter(g=>g.winner===0).length
  t.diagnostic(name+': '+won+' of '+games+', '+ends.filter(g=>g.ended).length+' by the round limit')
  assert(won/games>=.995,name+' won '+won+' of '+games)
 }
})
test('even picking the losing answer every time does not lose',()=>{
 assert.equal(fight(g=>[stay(g),answerTo(answerTo(betaMove(g)))]).winner,0)
})
test('following the tips teaches all five ideas, in the guided rounds, and wins',()=>{
 {
  const start=0,{g,tips}=lesson(null,start),guided=new Set(tips.filter(t=>t.round<=GUIDED).map(t=>t.id))
  assert.equal(g.winner,0);assert(!g.ended)
  for(const id of ['secret','power','quick','shield','context','rest','compact','choose'])assert(guided.has(id),start+' missed '+id)
  // Every suggested answer in the guided rounds beat Beta.
  for(const r of g.log.slice(0,GUIDED))assert.equal(r.picks[0].move,answerTo(r.picks[1].move))
  assert.equal(tips.at(-1).id,'won')
  assert.equal(tips.filter(t=>t.id==='choose').length,1,'after that, a tip about who to send in')
  assert.match(tips.find(t=>t.id==='room').text,/^\w+ has \d of 4 blocks full/)
 }
})
test('only the suggested button works in the guided rounds, and the rest is free',()=>{
 const {tips}=lesson(null,0)
 for(const t of tips)assert.equal(t.only,t.round<=GUIDED,t.id)
 for(const t of tips.filter(t=>t.only))assert.match(t.point,/^(move|agentin):\d$|^change$/)
})
test('ignoring the tips still brings up the counters, context and compacting',()=>{
 const roll=dice(7)
 for(let i=0;i<300;i++){
  const {ids}=lesson(()=>roll(3),roll(3))
  for(const id of ['secret','quick','context','compact','free'])assert(ids.has(id),'missed '+id)
 }
})
test('tips are short, and always say what to do next',()=>{
 const roll=dice(3),all=[...lesson(null,0).tips]
 for(let i=0;i<200;i++)all.push(...lesson(()=>roll(3),roll(3)).tips)
 for(const t of all){
  assert(t.title.length<=48&&t.text.length<=170&&t.todo.length<=95,t.title+t.text+t.todo)
  assert(t.title&&t.text&&t.todo)
  assert.doesNotMatch(t.title+t.text+t.todo,/undefined|NaN|null/)
 }
})
test('a refresh brings the same fight and the same tip back',()=>{
 const kept=new Map(),storage={get:k=>kept.get(k)??null,set:(k,v)=>kept.set(k,v),remove:k=>kept.delete(k)}
 const one=createTutorial({storage})
 let g=one.start()
 for(const [agent,move] of [[0,1],[0,0],[1,2]])g=one.pick({agent,move,round:g.round})
 assert.equal(g.p[1].team[0].hp<BETA_HP,true)
 const two=createTutorial({storage})
 two.resume()
 assert.deepEqual(two.game,one.game)
 // A second click on an old round changes nothing.
 assert.deepEqual(two.pick({agent:0,move:0,round:1}),one.game)
 two.stop()
 assert.equal(kept.size,0)
 for(const bad of ['{','{}','{"picks":[[9,9]]}','null']){
  kept.set('tutorialFight',bad)
  const t=createTutorial({storage});t.resume()
  assert.equal(t.game,null);assert.equal(kept.size,0)
 }
})
test('a new tutorial is a new fight, and never carries a score',()=>{
 const t=createTutorial(),a=t.start(),b=t.start()
 assert.notEqual(a.code,b.code)
 assert.equal(a.tutorial&&b.tutorial,true)
 assert.deepEqual(b.p[1].team.map(a=>a.hp),[BETA_HP,BETA_HP,BETA_HP])
 assert(BETA_HP<RULES.hp)
})
test('Beta leaves at the round limit, and always has a legal pick',()=>{
 const g=fight(g=>[stay(g),g.round%2*2])
 assert.deepEqual([g.round,g.winner,g.ended],[LIMIT,0,'limit'])
 const m=newMatch([PLAYERS,BETA])
 m.p[1].team[0].hp=0
 assert(betaPick(m))
})
