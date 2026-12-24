// The landing page: a silent battle on a loop, and the three families.
import {agents,FAMILIES} from '../shared/agents.js'
import {HARNESSES} from '../shared/harnesses.js'
import {createArena} from './art/arena.js'
import {demoTurn} from './art/demo.js'
import {draw} from './art/field.js'
import {mini} from './art/minis.js'

const PAIRS=[['barista','tracer'],['astronomer','hardhat'],['courier','matcha'],['headphones','probe'],['gardener','gamer'],['scholar','pilot'],['nightshift','boombox'],['detective','scientist'],['janitor','rocket']]
export function createLanding(root){
 const scene=root.querySelector('.scene'),field=scene.querySelector('canvas')
 draw(field)
 const arena=createArena(scene,field),calm=matchMedia('(prefers-reduced-motion: reduce)')
 let run=0,at=0
 arena.set(PAIRS[0],[false,false])
 root.querySelector('.families').innerHTML=Object.entries(FAMILIES).map(([k,f])=>'<div class="crew" style="--tint:'+f.tint+'"><h3>'+f.name+'</h3><p>Earned by using '+HARNESSES[f.harness].name+'</p><div>'
  +agents.filter(a=>a.family===k).map(a=>'<a href="#agents/'+a.id+'" title="'+a.name+'" aria-label="'+a.name+'">'+mini(a.id)+'</a>').join('')+'</div></div>').join('')
 const wait=ms=>new Promise(done=>setTimeout(done,ms))
 async function battle(){
  const mine=++run
  while(mine===run){
   const [a,b]=PAIRS[at++%PAIRS.length]
   // A quick hit, a shield going up, then a power move into that shield.
   for(const turn of [()=>demoTurn(a,0,{foe:b}),()=>demoTurn(b,2,{side:1,foe:a}),()=>demoTurn(a,1,{mode:'shield',foe:b})]){
    const {side,chars,guards,ev}=turn()
    arena.set(chars,guards)
    await wait(700)
    if(mine!==run)return
    if(!await arena.play(side,ev))return
   }
   await wait(900)
  }
 }
 return {
  start(){
   arena.layout()
   if(!calm.matches)battle().catch(error=>console.warn('Could not play the battle.',error))
  },
  stop(){run++;arena.release()}
 }
}
