// Stages one move outside a real fight, for the Agents page, the landing page and the Attack Lab.
import {agent} from '../../shared/agents.js'
import {damageOf,QUICK,SHIELD,smashOf} from '../../shared/fight.js'

// A stand-in from another family, as on the art review pages.
export const partnerFor=id=>agent(id).family==='codex'?'hardhat':'courier'
// mode: plain, or shield (the other side has a shield up: a quick smashes it, a power is stopped and hit back).
export function demoTurn(id,m,{mode='plain',side=0,foe=partnerFor(id)}={}){
 const met=mode==='shield'&&m!==SHIELD,ev={side,source:id,move:m,dmg:m===SHIELD?0:damageOf(id,m)}
 if(met&&m===QUICK)Object.assign(ev,{dmg:smashOf(id),smash:true})
 else if(met)Object.assign(ev,{dmg:0,shield:foe,counter:{dmg:damageOf(foe,SHIELD)}})
 const chars=[id,foe],guards=[false,met]
 if(side){chars.reverse();guards.reverse()}
 return {side,chars,guards,ev}
}
// What a raised shield is for: the other agent's power is stopped, and the shield hits back.
export const answerTurn=(id,foe=partnerFor(id))=>demoTurn(foe,1,{mode:'shield',side:1,foe:id})
