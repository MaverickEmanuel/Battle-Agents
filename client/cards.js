// An agent's card, for choosing a team and for the grid on the Agents page.
import {agent,FAMILIES} from '../shared/agents.js'
import {damageOf} from '../shared/fight.js'
import {levelOf} from '../shared/player.js'
import {upgradeCost,upgradeProblem} from '../shared/rewards.js'
import {hasAgent} from '../shared/unlocks.js'
import {goalRows} from './goals.js'
import {coin,icon,tokens,trophy} from './icons.js'
import {bar,count,mini,tag} from './ui.js'

const needs=(me,id)=>'<span class="needs">'+goalRows(me,id).map(r=>'<span class="need'+(r.done?' met':'')+'">'+(r.key==='tokens'?tokens():trophy())+bar(r.part,r.label+': '+r.text)+(r.done?icon('tick'):'')+'<small>'+r.short+'</small></span>').join('')+'</span>'
export const movesLine=(id,level)=>'<span class="nums">'+['Quick','Power','Shield'].map((name,m)=>'<span><i>'+name+'</i> '+damageOf(id,m,level)+'</span>').join(' ')+'</span>'
export function priceLine(me,id){
 const level=levelOf(me,id),cost=upgradeCost(level)
 if(cost==null)return '<small>The highest level</small>'
 const label='Level '+(level+1)+': '+count(cost)+' coins'
 return '<span class="needs"><span class="need">'+coin()+bar(me.coins/cost,'You have '+count(me.coins)+' of '+count(cost)+' coins')+'<small>'+label+'</small></span></span>'
}
// about: a line under the family. extra: more to say about an agent the player has.
export function agentCard(me,id,{act,cls='',attrs='',about='',extra=''}){
 const x=agent(id),mine=hasAgent(me,id),level=levelOf(me,id)
 return '<button data-do="'+act+':'+id+'" style="--tint:'+FAMILIES[x.family].tint+'" class="card'+(mine?'':' unowned')+' '+cls+'" '+attrs+'>'
  +(mine?'<span class="lv">Lv '+level+'</span>'+(upgradeProblem(me,id,level+1)?'':'<span class="ready" title="You can upgrade this agent">'+icon('up')+'<span class="sr">You can upgrade this agent</span></span>'):'<span class="lv">'+icon('lock')+'<span class="sr">Locked</span></span>')
  +mini(id,{asleep:!mine})+'<b>'+x.name+'</b>'+tag(id)+(about?'<small>'+about+'</small>':'')+(mine?extra:needs(me,id))+'</button>'
}
