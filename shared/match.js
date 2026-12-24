// One whole fight: secret picks, reveals and what each player may see. The server and the offline build both run it.
import {isLegal,newFight,options,resolve} from './fight.js'

export const newMatch=(teams,levels)=>({...newFight(teams,undefined,levels),picks:[null,null],up:[null,null],log:[]})
// Stores a pick. The round is played as soon as both sides have one, so nobody can react to the other's.
// Returns true if that happened.
export function lockIn(g,side,pick,{auto=false}={}){
 if(g.winner!=null||g.picks[side]||!pick||!isLegal(g.p[side],pick))throw Error('Move unavailable')
 g.picks[side]={agent:pick.agent,move:pick.move,id:g.p[side].team[pick.agent].id,...(auto&&{auto:true})}
 if(!g.picks[0]||!g.picks[1])return false
 const picks=g.picks,{next,events,active,fallen}=resolve(g,picks)
 g.log.push({round:next.round,picks,events,active,fallen})
 Object.assign(g,next,{picks:[null,null],up:active})
 return true
}
// For a player who ran out of time: a random move, with the agent they already have in if it can fight.
export function randomPick(g,side,rng=Math.random){
 const all=options(g.p[side]),same=all.filter(o=>o.agent===g.up[side]),list=same.length?same:all
 return list[Math.floor(rng()*list.length)]
}
// The moves one side has made so far, for the CPU to look for habits in.
export const movesOf=(g,side)=>g.log.map(r=>r.picks[side].move)
export const knockoutsBy=(g,side)=>g.log.flatMap(r=>r.fallen.filter(f=>f.side!==side))
// What one player may know. The other side's pick is left out until the reveal; only that it has been made is shown.
// Everything is turned around for them: they are always side 0, and the other player is side 1.
export function viewFor(g,side){
 const turn=s=>side&&s<2?1-s:s,both=list=>side?list.toReversed():list,mirror=list=>side?list.map(x=>({...x,side:1-x.side})):list
 return {
  round:g.round,winner:g.winner==null?null:turn(g.winner),up:both(g.up),p:both(g.p.map(({team})=>({team}))),
  mine:g.picks[side],locked:both(g.picks.map(Boolean)),
  log:g.log.map(r=>({round:r.round,picks:both(r.picks),active:both(r.active),events:mirror(r.events),fallen:mirror(r.fallen)}))
 }
}
