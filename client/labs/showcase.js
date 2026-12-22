// Entry point for the Attack Lab: every attack, from either side, alone, into a shield or as a Fork.
import {agents,agent,FAMILIES} from '../../shared/agents.js'
import {apply,guardOf,newPlayer} from '../../shared/turns.js'
import {createArena} from '../art/arena.js'
import {draw} from '../art/field.js'
import {mini} from '../art/minis.js'
import {cue,bindVolume,SOUNDS} from '../audio/cues.js'
const $=s=>document.querySelector(s)
let current='barista',move=1,running=false
draw($('canvas'))
bindVolume()
const arena=createArena($('.scene'),$('canvas'))
// A stand-in from another family, as on the review pages.
const target=()=>agent(current).family==='codex'?'hardhat':'courier'
function turn(){
 const mode=$('#mode').value,far={...newPlayer(null,target()),hp:100},near=newPlayer(null,current)
 let m=move
 if(mode==='shield'&&m!==2)far.guard=guardOf(far.a)
 if(mode==='fork'&&m===1){near.a=target();near.fork=current;far.a=agents.find(a=>a.id!==current&&a.id!==near.a).id;m=3}
 const chars=[near.a,far.a],guards=[false,!!far.guard],side=+$('#side').checked
 if(side){chars.reverse();guards.reverse()}
 return {side,chars,guards,ev:apply(near,far,m)}
}
function render(){
 const x=agent(current)
 $('#controls').innerHTML=x.moves.map((m,i)=>'<button data-move="'+i+'" class="'+(i===move?'gold':'')+'">'+m.name+'</button>').join('')
 $('#cards').innerHTML=agents.map(a=>'<button class="card '+(a.id===current?'selected':'')+'" style="--tint:'+FAMILIES[a.family].tint+'" data-id="'+a.id+'">'+mini(a.id)+'<b>'+a.name+'</b><small>'+a.type+'</small></button>').join('')
}
const describe=(t,plan)=>{$('#step').textContent=Math.round(t)+' ms'+(plan.main&&t>=plan.main&&t<plan.main+200?' · Hit':plan.counterAt&&t>=plan.counterAt&&t<plan.counterAt+200?' · Hit back':'')}
function stage(){
 const x=turn()
 arena.release()
 arena.set(x.chars,x.guards)
 return x
}
async function preview(){
 if(running)return
 running=true
 render()
 const {side,ev}=stage(),type=agent(ev.source).type
 try{
  await arena.play(side,ev,{raise:()=>cue(8),launch:()=>cue(SOUNDS[type],ev.move===1),answer:()=>cue(8),
   time(t,plan){$('#timeline').value=Math.round(t/plan.end*1000);describe(t,plan)}},{slow:$('#slow').checked?2.5:1})
 }finally{running=false}
}
async function scrub(){
 if(running)return
 const {side,ev}=stage(),at=$('#timeline').value/1000
 const plan=await arena.hold(side,ev,at)
 describe(at*plan.end,plan)
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(!button||running)return
 if(button.dataset.id)current=button.dataset.id
 if(button.dataset.move)move=+button.dataset.move
 preview()
})
$('#timeline').oninput=scrub
$('#mode').onchange=$('#side').onchange=preview
render()
stage()
