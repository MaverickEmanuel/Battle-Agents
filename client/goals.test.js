import test from 'node:test'
import assert from 'node:assert/strict'
import {newPlayer} from '../shared/player.js'
import {agentAction,closeness,cutOff,estimate,goalRows,sorted,teamOrder,toggled,upgradable,winsLeft} from './goals.js'

const M=1e6,TEAM=['barista','tracer','astronomer']
const player=({claude={},...more}={})=>{
 const me={...newPlayer(),...more}
 Object.assign(me.progress.tools.claude,{days:Object.keys(claude.recent??{}),...claude})
 return me
}
const said=(me,id)=>goalRows(me,id).map(r=>[r.label,r.text,r.short,r.done])

test('what an agent needs, in words',()=>{
 const me=player({trophies:412,claude:{tokens:18.9*M}})
 assert.deepEqual(said(me,'hardhat'),[['New tokens in Claude Code','18.9M of 45M','18.9M of 45M tokens',false],['Reach Gold','412 of 700 trophies','412 of 700 trophies',false]])
 assert.deepEqual(said(me,'detective'),[['New tokens in Claude Code','15M','15M of 15M tokens',true],['Reach Silver','300 trophies','300 of 300 trophies',true]])
 assert.deepEqual(said(me,'gamer'),[['New tokens in Codex','0 of 1M','0 of 1M tokens',false]],'Bronze is where everyone starts, so it is no need')
})
test('the need that is further behind decides how close an agent is',()=>{
 assert.equal(closeness(player({trophies:350,claude:{tokens:45*M}}),'hardhat'),.5)
})
test('the estimate uses full days with work, and today is not over',()=>{
 const recent={'2026-12-20':2*M,'2026-12-21':0,'2026-12-22':3*M,'2026-12-23':1*M,'2026-12-24':.1*M},today='2026-12-24'
 assert.equal(estimate(player({claude:{tokens:7*M,recent}}),'hardhat',today),'About 19 days of use at your recent pace. This is an estimate.')
 assert.equal(estimate(player({claude:{tokens:44*M,recent}}),'hardhat',today),'About 1 day of use at your recent pace. This is an estimate.')
 assert.equal(estimate(player({claude:{tokens:7*M,recent:{'2026-12-20':1000,'2026-12-22':1000,'2026-12-23':1000}}}),'hardhat',today),'More than a year of use at your recent pace. This is an estimate.')
})
test('without enough days, or with nothing left, there is no estimate',()=>{
 const two={'2026-12-22':3*M,'2026-12-23':1*M,'2026-12-24':1*M}
 assert.equal(estimate(player({claude:{tokens:5*M,recent:two}}),'hardhat','2026-12-24'),'')
 assert.equal(estimate(player({claude:{tokens:50*M,recent:{...two,'2026-12-21':M}}}),'hardhat','2026-12-24'),'')
})
test('how many wins a league is away',()=>{
 assert.equal(winsLeft(player({trophies:412}),'hardhat'),'That is about 10 wins against players, or 20 against the computer.')
 assert.equal(winsLeft(player({trophies:690}),'hardhat'),'That is about 1 win.')
 assert.equal(winsLeft(player({trophies:700}),'hardhat'),'')
})
test('the one thing to do about an agent',()=>{
 const act=(me,id,state={},team=TEAM)=>{const {act,label}=agentAction({me,mode:'online',local:false,...state},id,team);return [act,label]}
 const used={tokens:20*M,recent:{'2026-12-23':M}},computers={a:{os:'darwin',at:1}}
 assert.deepEqual(act(player({coins:60}),'barista'),['upgrade:barista:2','Upgrade to level 2'])
 assert.deepEqual(act(player({coins:49}),'barista'),['view:arena','Go to the arena'])
 assert.deepEqual(act(player(),'barista',{},['tracer']),['use:barista','Add to my team'])
 assert.deepEqual(act(player(),'hardhat'),['view:connect/claude','Connect Claude Code'])
 assert.deepEqual(act(player({computers}),'hardhat'),['view:progress','See what counts'],'one plugin counts all three tools')
 assert.deepEqual(act(player(),'hardhat',{mode:'local',local:true}),['view:progress','See what counts'])
 assert.deepEqual(act(player({claude:used,computers}),'hardhat'),['view:arena','Fight for trophies'])
 assert.deepEqual(act(player({claude:used,computers,trophies:700}),'hardhat'),['view:progress','See what counts'])
 assert.deepEqual(act(player(),'hardhat',{mode:'visitor'}),['login','Log in with GitHub'])
 assert.deepEqual(act(player({coins:60}),'barista',{game:{winner:null}}),['view:arena','Back to your fight'])
 assert.deepEqual(act(player({coins:60}),'barista',{game:{winner:0}}),['upgrade:barista:2','Upgrade to level 2'],'from the panel after a fight')
})
test('sorting the agents',()=>{
 const me=player({trophies:350,claude:{tokens:14*M},unlocked:{headphones:1},levels:{tracer:3,headphones:2}})
 assert.deepEqual(sorted(me,'family').slice(0,3),['barista','headphones','detective'])
 assert.deepEqual(sorted(me,'level').slice(0,5),['tracer','headphones','barista','astronomer','detective'])
 assert.deepEqual(sorted(me,'close').slice(0,3),['detective','hardhat','rocket'])
 assert.deepEqual(sorted(player(),'close').slice(0,4),['headphones','gamer','boombox','detective'],'nothing done yet: the smallest first')
 assert.deepEqual(teamOrder(me).slice(0,5),['barista','headphones','tracer','astronomer','detective'])
})
test('which agents can be upgraded',()=>{
 assert.deepEqual(upgradable(player({coins:60,levels:{barista:2}})),['tracer','astronomer'])
 assert.deepEqual(upgradable(player({coins:10})),[])
})
test('the lowest level leaves a full team, and nobody who has just been added',()=>{
 const me=player({levels:{barista:5,tracer:10,astronomer:4,gamer:2,headphones:1,detective:1}})
 const press=(team,...ids)=>{const chosen=new Map();for(const id of ids)({team}=toggled(me,team,chosen,id));return team}
 const team=['tracer','astronomer','barista']
 assert.deepEqual(press(team,'headphones'),['tracer','barista','headphones'])
 assert.deepEqual(press(team,'headphones','detective'),['tracer','headphones','detective'])
 assert.deepEqual(press(team,'headphones','detective','gamer'),['headphones','detective','gamer'],'three presses give a new team')
 assert.deepEqual(press(team,'headphones','detective','gamer','matcha'),['detective','gamer','matcha'],'then the first of them makes room')
 assert.deepEqual(press(team,'headphones','detective','astronomer'),['tracer','detective','astronomer'],'someone who comes back')
 assert.deepEqual(press(team,'headphones','detective','astronomer','barista','gamer'),['tracer','barista','gamer'],'and then all is as before')
 assert.deepEqual(press(team,'barista'),['tracer','astronomer'])
 assert.deepEqual(press(team,'barista','headphones'),['tracer','astronomer','headphones'])
 assert.equal(toggled(player(),TEAM,new Map(),'gamer').out,'astronomer','of equals, the one furthest back')
})
test('someone whose work has counted hears that no computer is connected any more',()=>{
 const me=player({claude:{tokens:5}}),at=(more,state={})=>cutOff({mode:'online',local:false,me:{...me,...more},...state})
 assert.deepEqual([at({}),at({computers:{a:{at:1}}}),at({},{local:true}),at({},{mode:'visitor'}),cutOff({mode:'online',me:player()})],[true,false,false,false,false])
})
test('an agent that needs more work says so when no computer is connected',()=>{
 const why=more=>agentAction({me:{...player({claude:{tokens:5}}),...more},mode:'online',local:false},'hardhat',TEAM)
 assert.deepEqual(why({}),{act:'view:connect/claude',label:'Connect Claude Code',why:'No computer is connected, so your coding doesn’t count.'})
 assert.equal(why({computers:{a:{at:1}}}).label,'Fight for trophies')
})
