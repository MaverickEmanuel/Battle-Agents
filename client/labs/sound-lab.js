// Entry point for the Sound Lab: every effect, every element's attack and both music loops.
import {bindVolume,createMusic,cue,effect,quiet} from '../audio/cues.js'
import {TYPES} from '../../shared/matchups.js'
import {EFFECTS} from '../audio/effects.js'
import {SONGS} from '../audio/music.js'
const $=s=>document.querySelector(s)
try{localStorage.removeItem('agentLeagueBgm')}catch{/* storage unavailable: ignore */}
const music=createMusic()
let song=null
bindVolume()
const button=(what,id,name)=>'<button data-'+what+'="'+id+'">'+name+'</button>'
$('#effects').innerHTML=Object.entries(EFFECTS).map(([id,x])=>button('effect',id,x.name)).join('')
$('#elements').innerHTML=TYPES.map(type=>button('element',type,type)).join('')
$('#songs').innerHTML=Object.entries(SONGS).map(([id,s])=>button('song',id,s.name+' ('+id+')')).join('')
document.addEventListener('click',e=>{
 const d=e.target.closest('button')?.dataset
 if(!d)return
 if(d.effect){quiet();effect(d.effect)}
 if(d.element){quiet();cue(d.element,$('#kind').value)}
 if(d.song||'stop' in d){
  quiet()
  const next=d.song&&d.song!==song?d.song:null
  if(next)music.setBattle(next==='battle')
  if(!!next!==music.on)music.toggle()
  song=next
  for(const b of document.querySelectorAll('[data-song]'))b.setAttribute('aria-pressed',b.dataset.song===song)
 }
})
