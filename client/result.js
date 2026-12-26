// What a fight brought, in words: the panel after a fight, and what one is worth before it. No DOM in here.
import {achievements} from '../shared/achievements.js'
import {agent} from '../shared/agents.js'
import {MOVES,POWER,QUICK,RULES,SHIELD} from '../shared/fight.js'
import {leagueAt,worth} from '../shared/league.js'
import {COINS,MATCH} from '../shared/settings.js'
import {signed,whereIs} from './road.js'
import {count,plural} from './ui.js'
import {isPlayer} from './words.js'

// computerLeft: how many ranked fights against the computer still move trophies today.
export function worthText(trophies,computerLeft){
 const player=worth(trophies,trophies),cpu=worth(trophies,trophies,{cpu:true})
 return ['Against a player: +'+player.win+' trophies'+(player.lose?' or −'+player.lose+'.':'. Nothing to lose.'),
  computerLeft?'Against the computer: +'+cpu.win+(cpu.lose?' or −'+cpu.lose:'')+'. '+plural(computerLeft,'fight')+' left today.':'Against the computer: coins only, until tomorrow.']
}
export function endOf(g){
 const foe=g.p[1].name
 const why=g.ended==='left'&&!g.winner?foe+' left. ':g.ended==='time'?(g.winner===2?'Nobody picked. ':g.winner?'You ran out of time. ':foe+' ran out of time. '):''
 return why+(g.winner===2?'Draw':g.winner?'Defeat':'Victory!')
}
// Both teams are out, so nothing on the screen shows why one of them wins: whose last agent had more HP before the last round.
export function whyOf(g){
 if(!g.p.every(({team})=>team.every(a=>!a.hp)))return ''
 const won=g.winner,last=won<2&&agent(g.p[won].team[g.log.at(-1).active[won]].id).name
 return 'All six are out. '+(won===2?'The last two had the same HP before the last round, so nobody wins.':(won?'Their ':'Your ')+last+' had more HP before the last round, so '+(won?g.p[1].name+' wins.':'you win.'))
}
// Back in the lobby after giving up: did it count, and what did it cost? g is the fight as it was.
export function gaveUp(g){
 if(g.tutorial)return ''
 if(g.kind==='practice')return 'You gave up. Practice costs no trophies.'
 const against='You gave up against '+(g.solo?'the computer':g.p[1].name)+'. '
 if(g.kind==='room')return against+'A friendly fight costs no trophies.'
 return against+'It counts as a defeat'+(g.worth?.lose?' and costs '+plural(g.worth.lose,'trophy','trophies')+'.':', but costs no trophies.')
}
function trophyLine(g,{trophies},me){
 const {league,text}=whereIs(me.trophies)
 if(trophies)return {icon:trophies>0?'trophy':'lost',text:signed(trophies)+(Math.abs(trophies)===1?' trophy':' trophies'),more:'You have '+count(me.trophies)+'. '+text+'.'}
 if(g.winner===2)return {icon:'trophy',text:'No trophies',more:'A draw moves nothing.'}
 if(g.solo&&g.worth&&!g.worth.win&&!g.worth.lose)return {icon:'trophy',text:'No trophies',more:'Only '+MATCH.computerADay+' fights a day against the computer move them.'}
 return {icon:'trophy',text:'No trophies lost',more:me.trophies?'You stay in '+league.name+'.':'You had none to lose.'}
}
function coinLine(g,{won,coins,firstWin}){
 if(coins)return {icon:'coin',text:'+'+plural(coins,'coin'),more:firstWin?firstWin+' of them for your first ranked win today.':''}
 if(won)return {icon:'coin',text:'No coins',more:g.ended&&g.round<COINS.fullFight?'The fight ended before round '+COINS.fullFight+'.':'You have today’s '+COINS.fightsADay+' already.'}
}
// What cost a player the fight most often, and what to do about it. Empty if nothing happened twice.
const LOST=[
 {mine:POWER,theirs:SHIELD,better:QUICK,what:'Their Shield stopped your Power'},
 {mine:SHIELD,theirs:QUICK,better:POWER,what:'Their Quick smashed your Shield'},
 {mine:QUICK,theirs:POWER,better:SHIELD,what:'Their Power beat your Quick'}
]
export function lessonOf({log,p}){
 const found=LOST.map(({mine,theirs,better,what})=>({
  n:log.filter(({picks:[a,b]})=>a.move===mine&&b.move===theirs).length,
  say:n=>what+' '+n+' times. When you expect a '+MOVES[theirs]+', pick '+MOVES[better]+'.'
 }))
 // An agent that filled up in the last round never got to sit out.
 found.push({n:p[0].team.reduce((n,a)=>n+a.compacted-a.compacting,0),say:n=>'Your agents sat out '+n+' rounds. Change before their '+RULES.blocks+' blocks are full.'})
 const worst=found.toSorted((a,b)=>b.n-a.n)[0]
 return worst.n>1?worst.say(worst.n):''
}
export function resultLines(g,me){
 const r=g.result
 if(!r)return []
 return [
  ...(g.kind==='room'?[{icon:'friend',text:'A friendly fight',more:'The fight itself brings no trophies or coins.'}]:[g.kind==='ranked'&&trophyLine(g,r,me),coinLine(g,r)]),
  r.league&&{icon:'league',league:r.league,text:'You reached '+leagueAt(r.league).name,more:r.leagueCoins?'+'+plural(r.leagueCoins,'coin'):''},
  ...r.unlocked.map(id=>({icon:'agent',agent:id,text:'New agent: '+agent(id).name,more:'Press to see it in action.'})),
  ...r.badges.map(id=>achievements.find(a=>a.id===id)).filter(Boolean).map(a=>({icon:'badge',text:'Badge: '+a.name,more:a.rule+'. +'+a.coins+' coins'}))
 ].filter(Boolean)
}
// The gold button after a fight.
export function again(g,{mode,rivals}){
 if(g.tutorial&&g.winner)return {act:'tutorial',label:'Try again'}
 if(g.tutorial)return isPlayer(mode)?{act:'ranked',label:'Ranked fight'}:{act:'solo:spar',label:'Fight the computer'}
 if(g.kind==='ranked')return {act:'ranked',label:'Fight again'}
 if(g.kind==='room')return {act:'rematch',label:'Fight again'}
 return {act:'rematch',label:rivals||g.winner?'Try again':'Next opponents'}
}
