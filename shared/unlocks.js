// Which agents a player has, and what the others need: work in their family's own tool, and a league.
import {agents,FAMILIES,STARTERS} from './agents.js'
import {leagueAt} from './league.js'
import {levelOf} from './player.js'
import {UNLOCKS} from './settings.js'

const goals=new Map(Object.entries(FAMILIES).flatMap(([family,{harness}])=>agents.filter(a=>a.family===family&&!STARTERS.includes(a.id))
 .map(({id},i)=>[id,Object.freeze({agent:id,harness,step:i+1,...UNLOCKS[i],trophies:leagueAt(UNLOCKS[i].league).from})])))
// {agent, harness, step (1 to 5), tokens, league, trophies}, or null for a starter.
export const unlockFor=id=>goals.get(id)??null
const part=(have,goal)=>({have,goal,done:have>=goal})
// How far along a player is, or null for a starter.
export function needs(user,id){
 const goal=unlockFor(id)
 if(!goal)return null
 const tokens=part(user.progress.tools[goal.harness].tokens,goal.tokens),trophies=part(user.trophies,goal.trophies)
 return {tokens,trophies,done:tokens.done&&trophies.done}
}
export const hasAgent=(user,id)=>STARTERS.includes(id)||Object.hasOwn(user.unlocked,id)
export const owned=user=>agents.map(a=>a.id).filter(id=>hasAgent(user,id))
// Marks every agent whose needs are met, and returns the new ones. They join at the lowest level in the player's team, so
// that trying one out doesn't make the team weaker.
export function unlockNew(user,now){
 const fresh=[...goals.keys()].filter(id=>!hasAgent(user,id)&&needs(user,id).done),level=Math.min(...user.team.map(id=>levelOf(user,id)))
 for(const id of fresh){
  user.unlocked[id]=now
  if(level>1)user.levels[id]=level
 }
 return fresh
}
