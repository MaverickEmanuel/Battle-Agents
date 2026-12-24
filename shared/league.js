// Leagues and trophies: which league someone is in, what a fight is worth, and which computer opponent fits.
import {CPU,LEAGUES,LEVELS,TROPHIES} from './settings.js'

export const leagueOf=trophies=>LEAGUES.findLast(l=>trophies>=l.from)
export const nextLeague=trophies=>LEAGUES.find(l=>trophies<l.from)??null
export const leagueAt=id=>LEAGUES.find(l=>l.id===id)
// What `me` gets for beating `foe`. The computer has no trophies of its own, so against it both are the player's.
export function stake(me,foe,{cpu=false}={}){
 const T=TROPHIES
 return Math.min(T.most,Math.max(T.least,Math.round((cpu?T.cpuStake:T.stake)+(foe-me)/T.per)))
}
// The trophies someone has after a fight. The loser pays a share of what the winner gets, and never falls out of a league.
export const afterWin=(me,foe,how)=>me+stake(me,foe,how)
export function afterLoss(me,foe,how){
 const {from,risk}=leagueOf(me)
 return Math.max(from,me-Math.round(risk*stake(foe,me,how)))
}
// What a ranked fight brings if it is won, and costs if it is lost.
export const worth=(me,foe,how)=>({win:afterWin(me,foe,how)-me,lose:me-afterLoss(me,foe,how)})
export const cpuFor=trophies=>({
 level:Math.min(LEVELS.max,1+Math.floor(trophies/CPU.perLevel)),
 difficulty:Object.keys(CPU.from).findLast(d=>trophies>=CPU.from[d])
})
