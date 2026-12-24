// The leagues as a road, and fights that are over, in words. No DOM in here.
import {agents} from '../shared/agents.js'
import {leagueOf,nextLeague,usualWorth} from '../shared/league.js'
import {COINS,LEAGUES} from '../shared/settings.js'
import {unlockFor} from '../shared/unlocks.js'
import {ago,count} from './ui.js'

export function whereIs(trophies){
 const league=leagueOf(trophies),next=nextLeague(trophies)
 return {league,next,part:next?(trophies-league.from)/(next.from-league.from):1,text:next?count(next.from-trophies)+' to '+next.name:'The highest league'}
}
export const road=trophies=>LEAGUES.map(l=>({
 ...l,coins:COINS.win[l.id],...usualWorth(l),
 opens:agents.map(a=>a.id).filter(id=>unlockFor(id)?.league===l.id),
 state:trophies==null?'':l===leagueOf(trophies)?'here':trophies>=l.from?'done':'ahead'
}))
export const signed=n=>n>0?'+'+n:n<0?'−'+-n:'0'
const HOW={left:{true:'They left',false:'You left'},time:{true:'They ran out of time',false:'You ran out of time'}}
export function pastFight({at,kind,won,trophies,ended,foe},now){
 return {
  foe:foe?.name??'Computer',league:foe?leagueOf(foe.trophies).id:null,
  outcome:won==null?'Draw':won?'Won':'Lost',why:HOW[ended]?.[won]??'',
  trophies:kind==='ranked'?signed(trophies):kind==='room'?'Friendly':'Practice',when:ago(at,now)
 }
}
