import test from 'node:test'
import assert from 'node:assert/strict'
import {answer,EMOTES,isEmote,react,SHOWS} from './emotes.js'
import {options,POWER,QUICK,SHIELD} from './fight.js'
import {chooseCpu,LEVELS} from './cpu.js'
import {lockIn,movesOf,newMatch,viewFor} from './match.js'

const YOU=['barista','tracer','astronomer'],FOE=['nightshift','probe','scholar']
// The same shuffle every run.
function dice(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32}}
const seen=(g,difficulty)=>({...viewFor(g,0),solo:true,...(difficulty==='beta'?{tutorial:true,difficulty:'rival'}:{difficulty})})
// A fight after these rounds, as its player sees it: [the player's move, the computer's].
function after(difficulty,...rounds){
 const g=newMatch([YOU,FOE])
 for(const [mine,theirs] of rounds){lockIn(g,0,{agent:0,move:mine});lockIn(g,1,{agent:0,move:theirs})}
 return seen(g,difficulty)
}
const always={now:0,rng:()=>0}
const WHO=[...Object.keys(LEVELS),'beta']

test('only the twenty in the table are emotes',()=>{
 assert.equal(Object.keys(EMOTES).filter(isEmote).length,20)
 assert.equal(EMOTES.gg.text,'Good game!')
 for(const id of ['','GG','constructor','toString','__proto__','hasOwnProperty',null,undefined,0,['gg'],{gg:1},{toString:()=>'gg'}])assert.equal(isEmote(id),false,String(id))
})
test('each level has a character of its own',()=>{
 const says=(who,...rounds)=>react(after(who,...rounds),[],always)?.emote
 assert.deepEqual(WHO.map(who=>says(who,[POWER,SHIELD])),['oops','feature','feature','oops'],'its Shield stops a Power')
 assert.deepEqual(WHO.map(who=>says(who,[QUICK,SHIELD])),['well','machine','think','right'],'its Shield is smashed')
 assert.deepEqual(WHO.map(who=>says(who,[POWER,POWER])),['shock','laugh','sleep','shock'],'two Powers land')
 assert.deepEqual(WHO.map(who=>says(who,[QUICK,QUICK])),[undefined,undefined,undefined,undefined],'nothing to talk about')
 const over=winner=>WHO.map(who=>react({...after(who,[QUICK,QUICK]),winner},[],always).emote)
 assert.deepEqual(over(0),['well','machine','rage','well'],'it lost')
 assert.deepEqual(over(1),['gg','skill','sleep','shock'],'it won')
 assert.deepEqual(WHO.map(who=>answer(after(who),'hello',[],always)?.emote),['hello','skill','sleep','hello'])
 assert.deepEqual(WHO.map(who=>answer(after(who),'skill',[],always)?.emote),['laugh','skill','sleep','right'])
})
test('a knockout is what it talks about first, and nothing twice in a row',()=>{
 const last=(...hp)=>{
  const g=newMatch([YOU,FOE])
  hp.forEach((n,s)=>{g.p[s].team[0].hp=n})
  lockIn(g,0,{agent:0,move:POWER});lockIn(g,1,{agent:0,move:POWER})
  return seen(g,'rival')
 }
 assert.deepEqual([last(9,100),last(100,9),last(9,9),last(100,100)].map(g=>react(g,[],always).moment),['ko','down','ko','clash'])
 const before=[{moment:'ko',when:'round',emote:'machine',round:1,at:-1e4}]
 assert.deepEqual([react(last(9,100),before,always).moment,react(last(9,9),before,always).moment,react(last(9,9),before,always).emote],['clash','down','rage'])
})
test('it speaks about a second after the player, and not before the round is over',()=>{
 const g=after('spar',[POWER,SHIELD])
 assert.equal(answer(g,'hello',[],{now:5000,rng:()=>.5}).at,6150)
 assert.equal(react(g,[],{now:5000,rng:()=>.5}).at,5600)
})
test('what it says never depends on the pick it has already made',()=>{
 for(const who of WHO)for(let seed=1;seed<40;seed++){
  const said=new Set()
  for(const pick of options(newMatch([YOU,FOE]).p[1])){
   const g=newMatch([YOU,FOE])
   lockIn(g,1,{agent:0,move:SHIELD});lockIn(g,0,{agent:0,move:POWER})
   lockIn(g,1,pick)
   const what={now:0,rng:dice(seed)},view=seen(g,who)
   said.add(JSON.stringify([react(view,[],what),answer(view,'laugh',[],what)]))
  }
  assert.equal(said.size,1)
 }
})
test('it doesn’t get annoying, however much the player says',()=>{
 const ids=Object.keys(EMOTES)
 for(const who of WHO){
  const rng=dice(11)
  let rounds=0,spoke=0,answers=0,sent=0
  for(let n=0;n<50;n++){
   const g=newMatch([YOU,FOE]),said=[]
   let now=0
   const hear=x=>{if(x)said.push(x)}
   hear(react(seen(g,who),said,{now,rng}))
   while(g.winner==null){
    lockIn(g,1,chooseCpu(g,1,movesOf(g,0),{rng}))
    now+=2000+rng()*4000
    if(rng()<.3){sent++;hear(answer(seen(g,who),ids[Math.floor(rng()*20)],said,{now,rng}))}
    lockIn(g,0,chooseCpu(g,0,movesOf(g,1),{level:'spar',rng}))
    now+=3000+rng()*3000;rounds++
    hear(react(seen(g,who),said,{now,rng}))
   }
   assert.equal(said.at(-1).when,'end','it always says something at the end')
   said.forEach((x,i)=>{
    assert(isEmote(x.emote))
    const last=said[i-1]
    if(!last)return
    assert.notEqual(x.emote,last.emote);assert.notEqual(x.moment,last.moment)
    assert(x.at>=last.at+SHOWS,'it talks over itself')
   })
   const about=said.filter(x=>x.when==='round').map(x=>x.round)
   about.forEach((r,i)=>assert(about.slice(i).filter(x=>x<r+5).length<=2,'more than two of five rounds'))
   spoke+=about.length;answers+=said.filter(x=>x.when==='answer').length
  }
  const share=spoke/rounds
  assert(who==='boss'?share>.05&&share<.2:share>.15&&share<=.4,who+' '+share)
  assert(answers/sent>(who==='boss'?.25:.45),who+' '+answers/sent)
 }
})
