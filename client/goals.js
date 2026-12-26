// What an agent needs and what to do about it, in words. No DOM in here, so tests can read it.
import {agents} from '../shared/agents.js'
import {DAY} from '../shared/days.js'
import {TEAM} from '../shared/fight.js'
import {HARNESSES,TOOLS} from '../shared/harnesses.js'
import {leagueAt,worth} from '../shared/league.js'
import {levelOf} from '../shared/player.js'
import {upgradeCost,upgradeProblem} from '../shared/rewards.js'
import {hasAgent,needs,unlockFor} from '../shared/unlocks.js'
import {amount,count,plural} from './ui.js'
import {isPlayer} from './words.js'

const FEWEST=3,LONG=365 // days
const partOf=({have,goal})=>goal?Math.min(1,have/goal):1
export const seen=(me,tool)=>me.progress.tools[tool].days.length>0||me.progress.tools[tool].tokens>0
// After "Disconnect all" nothing counts any more, whatever has counted before.
export const connected=me=>Object.keys(me.computers).length>0
export const cutOff=({me,mode,local})=>isPlayer(mode)&&!local&&!connected(me)&&TOOLS.some(t=>seen(me,t))
// The plugin only reports when there is something to count. After this long, it may be broken.
const SILENT=2*DAY
export function silent(me,now){
 const all=Object.values(me.computers)
 return all.length>0&&all.every(c=>now-c.at>=SILENT)
}

// Bronze is where everyone starts, so it isn't a need.
export function goalRows(me,id){
 const {harness,league,trophies:from}=unlockFor(id),{tokens,trophies}=needs(me,id)
 const row=(key,label,short,x,unit,after='')=>({key,label,done:x.done,part:partOf(x),
  text:(x.done?amount(x.goal,unit):amount(x.have,unit)+' of '+amount(x.goal,unit))+after,short})
 return [
  row('tokens','New tokens in '+HARNESSES[harness].name,amount(Math.min(tokens.have,tokens.goal))+' of '+amount(tokens.goal)+' tokens',tokens,'tokens'),
  ...(from?[row('trophies','Reach '+leagueAt(league).name,count(Math.min(trophies.have,from))+' of '+count(from)+' trophies',trophies,'trophies',' trophies')]:[])
 ]
}
export const closeness=(me,id)=>Math.min(...goalRows(me,id).map(r=>r.part))

// today: the player's own day. It isn't over yet, so it says nothing about their pace.
export function estimate(me,id,today){
 const {harness}=unlockFor(id),{tokens}=needs(me,id)
 const days=Object.entries(me.progress.tools[harness].recent).filter(([day,n])=>n>0&&day!==today).map(([,n])=>n)
 if(tokens.done||days.length<FEWEST)return ''
 const left=Math.ceil((tokens.goal-tokens.have)/(days.reduce((a,b)=>a+b)/days.length))
 return left>LONG?'More than a year of use at your recent pace. This is an estimate.':'About '+plural(left,'day')+' of use at your recent pace. This is an estimate.'
}
export function winsLeft(me,id){
 const {trophies}=needs(me,id)
 const wins=how=>Math.ceil((trophies.goal-trophies.have)/worth(me.trophies,me.trophies,how).win),players=wins(),computer=wins({cpu:true})
 return trophies.done?'':'That is about '+plural(players,'win')+(computer>players?' against players, or '+computer+' against the computer.':'.')
}
// Adds `id` to a team, or takes it out: {team, out}. out: who left a full team for it. That is the lowest level, and of equals
// the one further back. chosen: who has been added since the last fight, and who left for them. Those stay, so that three
// presses give a new team of three. Someone who comes back takes the place of whoever they had left for.
export function toggled(me,team,chosen,id){
 if(team.includes(id)){chosen.delete(id);return {team:team.filter(x=>x!==id)}}
 if(team.length<TEAM){chosen.set(id);return {team:[...team,id]}}
 const undone=team.find(x=>chosen.get(x)===id),out=undone??makesRoom(me,team,chosen)
 chosen.delete(out)
 if(!undone)chosen.set(id,out)
 return {team:[...team.filter(x=>x!==out),id],out}
}
function makesRoom(me,team,chosen){
 const others=team.filter(id=>!chosen.has(id))
 return others.length?others.toReversed().reduce((a,b)=>levelOf(me,b)<levelOf(me,a)?b:a):team[0]
}

export function agentAction({me,mode,local,game},id,team){
 if(game&&game.winner==null)return {act:'view:arena',label:'Back to your fight',why:''}
 if(hasAgent(me,id)){
  const level=levelOf(me,id),cost=upgradeCost(level)
  if(cost!=null&&!upgradeProblem(me,id,level+1))return {act:'upgrade:'+id+':'+(level+1),label:'Upgrade to level '+(level+1),cost,why:''}
  if(!team.includes(id))return {act:'use:'+id,label:'Add to my team',why:''}
  return {act:'view:arena',label:'Go to the arena',why:''}
 }
 if(mode==='visitor')return {act:'login',label:'Log in with GitHub',why:'Your work starts to count once you have an account.'}
 const {harness}=unlockFor(id),{tokens,trophies}=needs(me,id),tool=HARNESSES[harness].name
 if(!tokens.done&&!seen(me,harness))return local||connected(me)?{act:'view:progress',label:'See what counts',why:'We haven’t seen '+tool+' yet. Use it on '+(local?'this':'a connected')+' computer, and it counts by itself.'}
  :{act:'view:connect/'+harness,label:'Connect '+tool,why:'We haven’t seen '+tool+' yet. Connect it, and your work in it counts.'}
 if(!tokens.done&&cutOff({me,mode,local}))return {act:'view:connect/'+harness,label:'Connect '+tool,why:'No computer is connected, so your coding doesn’t count.'}
 if(!trophies.done)return {act:'view:arena',label:'Fight for trophies',why:''}
 return {act:'view:progress',label:'See what counts',why:'Keep using '+tool+'. The rest is done.'}
}

export const SORTS={family:'Family',level:'Highest level',close:'Closest to unlocking'}
export function sorted(me,how){
 const roster=agents.map(a=>a.id),rank=id=>roster.indexOf(id)
 if(how==='level')return roster.toSorted((a,b)=>hasAgent(me,b)-hasAgent(me,a)||levelOf(me,b)-levelOf(me,a)||rank(a)-rank(b))
 if(how==='close')return roster.toSorted((a,b)=>hasAgent(me,a)-hasAgent(me,b)||!hasAgent(me,a)&&(closeness(me,b)-closeness(me,a)||unlockFor(a).tokens-unlockFor(b).tokens)||rank(a)-rank(b))
 return roster
}
export const teamOrder=me=>[...agents.map(a=>a.id).filter(id=>hasAgent(me,id)),...sorted(me,'close').filter(id=>!hasAgent(me,id))]
export const upgradable=me=>agents.map(a=>a.id).filter(id=>hasAgent(me,id)&&!upgradeProblem(me,id,levelOf(me,id)+1))
