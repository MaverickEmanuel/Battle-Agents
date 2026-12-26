import test from 'node:test'
import assert from 'node:assert/strict'
import {newPlayer} from '../shared/player.js'
import {POWER,QUICK,SHIELD} from '../shared/fight.js'
import {lockIn,newMatch,viewFor} from '../shared/match.js'
import {again,endOf,gaveUp,lessonOf,resultLines,whyOf,worthText} from './result.js'

const won={won:true,trophies:30,coins:37,firstWin:25,league:null,leagueCoins:0,unlocked:[],badges:[],badgeCoins:0}
const fight=(result,more={})=>({kind:'ranked',winner:0,round:8,p:[{name:'Me'},{name:'Ada'}],result,...more})
const lines=(g,trophies=442)=>resultLines(g,{...newPlayer(),trophies}).map(l=>l.more?l.text+' | '+l.more:l.text)

test('what a ranked fight is worth, before it',()=>{
 assert.deepEqual(worthText(412,8),['Against a player: +30 trophies or −15.','Against the computer: +15 or −8. 8 fights left today.'])
 assert.deepEqual(worthText(0,10),['Against a player: +30 trophies. Nothing to lose.','Against the computer: +15. 10 fights left today.'])
 assert.equal(worthText(412,1)[1],'Against the computer: +15 or −8. 1 fight left today.')
 assert.equal(worthText(412,0)[1],'Against the computer: coins only, until tomorrow.')
})
test('a win says what it brought, and why there are more coins',()=>{
 assert.deepEqual(lines(fight(won)),['+30 trophies | You have 442. 258 to Gold.','+37 coins | 25 of them for your first ranked win today.'])
})
test('a win that reaches a league shows it with its agent and badge',()=>{
 assert.deepEqual(lines(fight({...won,firstWin:0,coins:12,league:'gold',leagueCoins:400,unlocked:['hardhat'],badges:['reach-gold']}),712),
  ['+30 trophies | You have 712. 488 to Platinum.','+12 coins','You reached Gold | +400 coins','New agent: Hard-hat | Press to see it in action.','Badge: Gold Standard | Reach Gold. +100 coins'])
})
test('a loss, and a loss that costs nothing',()=>{
 assert.deepEqual(lines(fight({...won,won:false,trophies:-15,coins:0,firstWin:0},{winner:1}),397),['−15 trophies | You have 397. 303 to Gold.'])
 assert.deepEqual(lines(fight({...won,won:false,trophies:0,coins:0,firstWin:0},{winner:1}),300),['No trophies lost | You stay in Silver.'])
 assert.deepEqual(lines(fight({...won,won:false,trophies:0,coins:0,firstWin:0},{winner:1}),0),['No trophies lost | You had none to lose.'])
})
test('a win without coins or trophies says why',()=>{
 const none={...won,trophies:0,coins:0,firstWin:0}
 assert.deepEqual(lines(fight(none,{solo:true,worth:{win:0,lose:0}})),['No trophies | Only 10 fights a day against the computer move them.','No coins | You have today’s 200 already.'])
 assert.deepEqual(lines(fight({...won,coins:0,firstWin:0},{ended:'left',round:1}))[1],'No coins | The fight ended before round 3.')
 const room='A friendly fight | The fight itself brings no trophies or coins.'
 assert.deepEqual(lines(fight(none,{kind:'room'})),[room])
 assert.deepEqual(lines(fight({...none,badges:['lan-champion']},{kind:'room'})),[room,'Badge: Head to Head | Win a fight against another player. +50 coins'])
})
// Plays these rounds, [mine, theirs], and says what the player on this side learns. Agents change before they fill up.
function lesson(rounds,{side=0,stay=false}={}){
 const team=['barista','tracer','astronomer'],g=newMatch([team,team])
 for(const p of g.p)for(const a of p.team)a.hp=1000
 const next=s=>stay&&s===side?g.p[s].team.findIndex(a=>!a.compacting):g.p[s].team.reduce((best,a,i,all)=>!a.compacting&&a.context<all[best].context?i:best,0)
 for(const round of rounds){
  const picks=(side?round.toReversed():round).map((move,s)=>({agent:next(s),move}))
  picks.forEach((pick,s)=>lockIn(g,s,pick))
 }
 return lessonOf(viewFor(g,side))
}
test('a defeat names what went wrong most often, and the answer to it',()=>{
 const stopped=[POWER,SHIELD],smashed=[SHIELD,QUICK],outhit=[QUICK,POWER],fine=[QUICK,QUICK]
 assert.equal(lesson([stopped,smashed,stopped,fine,stopped]),'Their Shield stopped your Power 3 times. When you expect a Shield, pick Quick.')
 assert.equal(lesson([stopped,smashed,fine,smashed]),'Their Quick smashed your Shield 2 times. When you expect a Quick, pick Power.')
 assert.equal(lesson([outhit,fine,outhit]),'Their Power beat your Quick 2 times. When you expect a Power, pick Shield.')
 assert.equal(lesson([outhit,fine,outhit],{side:1}),'Their Power beat your Quick 2 times. When you expect a Power, pick Shield.','whoever joined second')
 assert.equal(lesson([stopped,smashed,outhit,fine]),'','nothing twice')
})
test('agents that sat out count too, but not one that filled up in the last round',()=>{
 const both=[POWER,POWER]
 assert.equal(lesson(Array(7).fill(both),{stay:true}),'Your agents sat out 2 rounds. Change before their 4 blocks are full.')
 assert.equal(lesson(Array(5).fill(both),{stay:true}),'')
})
test('how a fight ended',()=>{
 assert.deepEqual([fight(won),fight(won,{ended:'left'}),fight(won,{ended:'time',winner:1}),fight(won,{winner:2}),fight(won,{ended:'left',winner:1})].map(endOf),
  ['Victory!','Ada left. Victory!','You ran out of time. Defeat','Draw','Defeat'])
})
test('when all six are out, it says why one side wins, to both players',()=>{
 const team=['barista','tracer','astronomer'],end=(mine,theirs)=>{
  const g=newMatch([team,team])
  for(const p of g.p)for(const a of p.team)a.hp=0
  g.p[0].team[0].hp=mine;g.p[1].team[1].hp=theirs
  lockIn(g,0,{agent:0,move:POWER});lockIn(g,1,{agent:1,move:POWER})
  return [0,1].map(side=>{const v=viewFor(g,side);return whyOf({...v,p:v.p.map((p,i)=>({...p,name:i?'Ada':'Me'}))})})
 }
 assert.deepEqual(end(20,12),['All six are out. Your Barista had more HP before the last round, so you win.','All six are out. Their Barista had more HP before the last round, so Ada wins.'])
 assert.deepEqual(end(12,20),['All six are out. Their Tracer had more HP before the last round, so Ada wins.','All six are out. Your Tracer had more HP before the last round, so you win.'])
 assert.deepEqual(end(12,12),Array(2).fill('All six are out. The last two had the same HP before the last round, so nobody wins.'))
 assert.deepEqual(end(12,90),['',''],'one is still standing')
})
test('giving up says whether it counted, and what it cost',()=>{
 const said=more=>gaveUp(fight(null,{winner:null,worth:{win:30,lose:12},...more}))
 assert.equal(said(),'You gave up against Ada. It counts as a defeat and costs 12 trophies.')
 assert.equal(said({worth:{win:30,lose:1}}),'You gave up against Ada. It counts as a defeat and costs 1 trophy.')
 assert.equal(said({solo:true,worth:{win:15,lose:0}}),'You gave up against the computer. It counts as a defeat, but costs no trophies.')
 assert.equal(said({kind:'room',worth:undefined}),'You gave up against Ada. A friendly fight costs no trophies.')
 assert.equal(said({kind:'practice'}),'You gave up. Practice costs no trophies.')
 assert.equal(said({kind:'practice',tutorial:true}),'','the tutorial is only skipped')
})
test('the gold button after a fight',()=>{
 const label=(g,mode='online',rivals=null)=>again({winner:0,...g},{mode,rivals}).label
 assert.equal(label({kind:'ranked'}),'Fight again')
 assert.equal(label({kind:'room'}),'Fight again')
 assert.equal(label({kind:'practice'}),'Next opponents')
 assert.equal(label({kind:'practice',winner:1}),'Try again')
 assert.equal(label({kind:'practice',tutorial:true}),'Ranked fight')
 for(const mode of ['visitor','practice']){
  assert.equal(label({kind:'practice',tutorial:true},mode),'Fight the computer')
  assert.equal(label({kind:'practice',winner:1},mode),'Try again')
 }
})
