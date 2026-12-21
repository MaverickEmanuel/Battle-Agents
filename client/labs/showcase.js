import {agents} from '../../shared/agents.js'
import {sprite} from '../art/sprites.js'
import {draw} from '../art/field.js'
import {paint,perform,measure,phaseAt} from '../fx/choreography.js'
import {cue,bindVolume} from '../audio/cues.js'
const $=s=>document.querySelector(s)
let current=0,move=1,running=false
draw($('canvas'))
bindVolume()
function render(){
 $('.scrub-layer')?.remove()
 $('#stage').innerHTML=[current,(current+1)%8].map((id,i)=>'<div class="fighter '+(i?'right':'')+'">'+sprite(id)+'</div>').join('')
 $('#controls').innerHTML=agents[current].moves.map((m,i)=>'<button data-move="'+i+'" class="'+(i===move?'gold':'')+'">'+m.name+'</button>').join('')
 $('#cards').innerHTML=agents.map((a,i)=>'<button class="card '+(i===current?'selected':'')+'" data-id="'+i+'">'+sprite(i)+'<b>'+a.name+'</b><small>'+a.type+'</small></button>').join('')
}
async function preview(){
 if(running)return
 running=true
 $('#timeline').disabled=true
 $('#clean').disabled=true
 render()
 try{
 await perform({posesOnly:$('#clean').checked,onFrame:t=>{$('#timeline').value=Math.round(t*100);describe(t)},slow:$('#slow').checked,scene:$('.scene'),id:current,side:0,move,sound:delay=>cue(move===2?8:current,move===1,delay),impact:()=>{}})
 }finally{running=false;$('#timeline').disabled=false;$('#clean').disabled=false}
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(!button||running)return
 if(button.dataset.id!=null){current=+button.dataset.id;move=1}
 if(button.dataset.move!=null)move=+button.dataset.move
 preview()
})
render()

function describe(t){
 $('#step').textContent=t>=.64&&t<.71?'Impact':['Ready','Gather','Windup','Release','Follow-through','Recover','Aim'][phaseAt(t)]
}
function scrub(){
 if(running)return
 const t=Number($('#timeline').value)/100
 describe(t)
 const holder=$('.fighter')
 holder.innerHTML=sprite(current,phaseAt(t),move)
 holder.firstChild.style.animation='none'
 let c=$('.scrub-layer')
 if(!c){
  c=document.createElement('canvas')
  c.width=400;c.height=150;c.className='swarm scrub-layer'
  $('.scene').append(c)
 }
 const ctx=c.getContext('2d')
 ctx.clearRect(0,0,400,150)
 if(!$('#clean').checked)paint(ctx,current,move,t,0,measure(holder,c,0))
}
$('#timeline').oninput=scrub
$('#clean').onchange=scrub
