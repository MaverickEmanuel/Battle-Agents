// What a fight brought, in words: the panel after a fight, and what one is worth before it. No DOM in here.
import {achievements} from '../shared/achievements.js'
import {agent} from '../shared/agents.js'
import {leagueAt,worth} from '../shared/league.js'
import {COINS,MATCH} from '../shared/settings.js'
import {signed,whereIs} from './road.js'
import {count,plural} from './ui.js'

const loss=lose=>lose?'lose about −'+lose:'lose nothing'
// computerLeft: how many ranked fights against the computer still move trophies today.
export function worthText(trophies,computerLeft){
 const player=worth(trophies,trophies),cpu=worth(trophies,trophies,{cpu:true})
 return ['Against a player: win about +'+player.win+', '+loss(player.lose)+'.',
  computerLeft?'Against the computer: +'+cpu.win+(cpu.lose?' or −'+cpu.lose:'')+', '+computerLeft+' of '+MATCH.computerADay+' left today.':'Against the computer: coins only, until tomorrow.']
}
export function endOf(g){
 const foe=g.p[1].name
 const why=g.ended==='left'&&!g.winner?foe+' left. ':g.ended==='time'?(g.winner===2?'Nobody picked. ':g.winner?'You ran out of time. ':foe+' ran out of time. '):''
 return why+(g.winner===2?'Draw':g.winner?'Defeat':'Victory!')
}
function trophyLine(g,{trophies},me){
 const {league,text}=whereIs(me.trophies)
 if(trophies)return {icon:trophies>0?'trophy':'lost',text:signed(trophies)+(Math.abs(trophies)===1?' trophy':' trophies'),more:'You have '+count(me.trophies)+'. '+text+'.'}
 if(g.winner===2)return {icon:'trophy',text:'No trophies',more:'A draw moves nothing.'}
 if(g.solo&&g.worth&&!g.worth.win&&!g.worth.lose)return {icon:'trophy',text:'No trophies',more:'Only '+MATCH.computerADay+' fights a day against the computer move them.'}
 return {icon:'trophy',text:'No trophies lost',more:'Nobody falls out of '+league.name+'.'}
}
function coinLine(g,{won,coins,firstWin}){
 if(coins)return {icon:'coin',text:'+'+plural(coins,'coin'),more:firstWin?firstWin+' of them for your first ranked win today.':''}
 if(won)return {icon:'coin',text:'No coins',more:g.ended&&g.round<COINS.fullFight?'The fight ended before round '+COINS.fullFight+'.':'You have today’s '+COINS.fightsADay+' already.'}
}
// The lines of the panel, the most important first: {icon, text, more, league or agent}.
export function resultLines(g,me){
 const r=g.result
 if(!r)return []
 if(g.kind==='room')return [{icon:'friend',text:'A friendly fight',more:'No trophies and no coins.'}]
 return [
  ...(g.kind==='ranked'?[trophyLine(g,r,me)]:[]),coinLine(g,r),
  r.league&&{icon:'league',league:r.league,text:'You reached '+leagueAt(r.league).name,more:r.leagueCoins?'+'+plural(r.leagueCoins,'coin'):''},
  ...r.unlocked.map(id=>({icon:'agent',agent:id,text:'New agent: '+agent(id).name,more:'Press to see it in action.'})),
  ...r.badges.map(id=>achievements.find(a=>a.id===id)).filter(Boolean).map(a=>({icon:'badge',text:'Badge: '+a.name,more:a.rule+'. +'+a.coins+' coins'}))
 ].filter(Boolean)
}
// The gold button after a fight.
export function again(g,{mode,rivals}){
 if(g.tutorial&&g.winner)return {act:'tutorial',label:'Try again'}
 if(mode==='visitor')return {act:'login',label:'Log in with GitHub'}
 if(g.tutorial)return mode==='practice'?{act:'practice',label:'Practice'}:{act:'ranked',label:'Ranked fight'}
 if(g.kind==='ranked')return {act:'ranked',label:'Fight again'}
 if(g.kind==='room')return {act:'leave',label:'Back to the arena'}
 return {act:'rematch',label:rivals||g.winner?'Try again':'Next opponents'}
}
