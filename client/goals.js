// What an agent needs and what to do about it, in words. No DOM in here, so tests can read it.
import {agents} from '../shared/agents.js'
import {HARNESSES,TOOLS} from '../shared/harnesses.js'
import {leagueAt,worth} from '../shared/league.js'
import {levelOf} from '../shared/player.js'
import {upgradeCost,upgradeProblem} from '../shared/rewards.js'
import {hasAgent,needs,unlockFor} from '../shared/unlocks.js'
import {amount,count,plural} from './ui.js'

const FEWEST=3,LONG=365 // days
const partOf=({have,goal})=>goal?Math.min(1,have/goal):1
export const seen=(me,tool)=>me.progress.tools[tool].days.length>0||me.progress.tools[tool].tokens>0
export const connected=me=>Object.keys(me.computers).length>0||TOOLS.some(t=>seen(me,t))

// One row for each need. Bronze is where everyone starts, so it isn't one.
export function goalRows(me,id){
 const {harness,league,trophies:from}=unlockFor(id),{tokens,trophies}=needs(me,id)
 const row=(key,label,short,x,unit,after='')=>({key,label,done:x.done,part:partOf(x),
  text:(x.done?amount(x.goal,unit):amount(x.have,unit)+' of '+amount(x.goal,unit))+after,short})
 return [
  row('tokens','New tokens in '+HARNESSES[harness].name,amount(Math.min(tokens.have,tokens.goal))+' / '+amount(tokens.goal),tokens,'tokens'),
  ...(from?[row('trophies','Reach '+leagueAt(league).name,count(Math.min(trophies.have,from))+' / '+count(from),trophies,'trophies',' trophies')]:[])
 ]
}
// The need that is further behind decides how close an agent is.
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
 return trophies.done?'':'That is about '+plural(Math.ceil((trophies.goal-trophies.have)/worth(me.trophies,me.trophies).win),'win')+' against players near you.'
}

// The one thing to do about this agent now: {act, label, why}. It gets the gold button.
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
// For choosing a team: first the agents a player has, then the ones they are closest to.
export const teamOrder=me=>[...agents.map(a=>a.id).filter(id=>hasAgent(me,id)),...sorted(me,'close').filter(id=>!hasAgent(me,id))]
export const upgradable=me=>agents.map(a=>a.id).filter(id=>hasAgent(me,id)&&!upgradeProblem(me,id,levelOf(me,id)+1))
