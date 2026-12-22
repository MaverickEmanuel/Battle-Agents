// Stages one move outside a real duel, for the Agents page, the landing page and the Attack Lab.
import {agent,agents} from '../../shared/agents.js'
import {apply,guardOf,newPlayer} from '../../shared/turns.js'

// A stand-in from another family, as on the art review pages.
export const partnerFor=id=>agent(id).family==='codex'?'hardhat':'courier'
// mode: plain, shield (the other side has a shield up) or fork (a ghost performs a copied power move).
export function demoTurn(id,m,{mode='plain',side=0,foe=partnerFor(id)}={}){
 const near=newPlayer(null,id),far=newPlayer(null,foe)
 if(mode==='shield'&&m!==2)far.guard=guardOf(far.a)
 if(mode==='fork'&&m===1){
  near.a=foe;near.fork=id
  far.a=agents.find(a=>a.id!==id&&a.id!==foe).id
  m=3
 }
 const chars=[near.a,far.a],guards=[false,!!far.guard]
 if(side){chars.reverse();guards.reverse()}
 return {side,chars,guards,ev:apply(near,far,m)}
}
// What a raised shield is for: the other fighter attacks into it, and it hits back.
export const answerTurn=(id,foe=partnerFor(id))=>demoTurn(foe,0,{mode:'shield',side:1,foe:id})
