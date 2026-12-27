// Entry point for the Sound Lab: every song with its layers, every effect and every element's attack.
import {bindVolume,cue,effect,quiet,record,sing} from '../audio/cues.js'
import {TYPES} from '../../shared/agents.js'
import {EFFECTS} from '../audio/effects.js'
import {readSong} from '../audio/score.js'
import {SONGS} from '../audio/songs/index.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
bindVolume()

const STATES={choosing:'Choosing a move',attack:'Attack',last:'Last stand'}
// asked: the song somebody pressed. drawn: the last one that is ready, with its id. voice: what plays.
let asked=null,drawn=null,voice=null,mix='attack'
function silence(){
 asked=null
 voice?.stop()
 voice=null
}
async function play(id,from=0){
 silence()
 asked=id
 if(drawn?.id!==id){
  drawn=null
  show()
  const song=await record(id)
  if(asked!==id)return
  drawn={id,...song}
 }
 voice?.stop()
 voice=sing(drawn,{from,mood:mix})
 show()
}
function setMix(next){
 mix=next
 voice?.mix(mix)
 show()
}
function show(){
 for(const card of all('.song')){
  const mine=card.dataset.id===asked,sounding=mine&&!!voice
  card.classList.toggle('on',mine)
  card.querySelector('[data-play]').textContent=sounding?'Stop':mine?'Drawing the song':'Play'
  for(const b of card.querySelectorAll('[data-mix]'))b.setAttribute('aria-pressed',b.dataset.mix===mix)
 }
}
function follow(){
 if(voice)$('.song.on .now').style.left=voice.place()/drawn.seconds*100+'%'
 requestAnimationFrame(follow)
}

const button=(what,id,name)=>'<button data-'+what+'="'+id+'">'+name+'</button>'
const time=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0')
async function card([id,{name,place,load}]){
 const {default:song}=await load(),{seconds,bars,parts,lines,bar}=readSong(song),layers=new Set(lines.map(l=>l.layer))
 const long=i=>(parts[i+1]?.at??bars*bar)-parts[i].at
 return `<article class=song data-id=${id}><h3>${name}</h3><p>${place}</p><p class=facts>${song.key}, ${song.bpm} bpm, ${time(seconds)}</p><button data-play=${id}>Play</button>
<div class=parts>${parts.map((p,i)=>`<button data-from="${p.at/(bars*bar)*seconds}" style="flex:${long(i)}">${p.name}</button>`).join('')}<i class=now></i></div>
${layers.size>1?`<div class=mix role=group aria-label="In the fight">${Object.entries(STATES).map(([m,n])=>button('mix',m,n)).join('')}</div>`:'<p class=facts>No layers: nobody fights here.</p>'}</article>`
}
const written=Object.entries(SONGS).filter(([,s])=>s.load),planned=Object.values(SONGS).filter(s=>!s.load)
Promise.all(written.map(card)).then(cards=>{$('#songs').innerHTML=cards.join('');show();follow()})
$('#planned').textContent=planned.length?'Still to be written: '+planned.map(s=>s.name).join(', ')+'.':''
$('#effects').innerHTML=Object.entries(EFFECTS).map(([id,x])=>button('effect',id,x.name)).join('')
$('#elements').innerHTML=TYPES.map(type=>button('element',type,type)).join('')
document.addEventListener('click',e=>{
 const b=e.target.closest('button'),d=b?.dataset
 if(!d)return
 if(d.effect){quiet();effect(d.effect)}
 if(d.element){quiet();cue(d.element,$('#kind').value)}
 if(d.mix)setMix(d.mix)
 if(d.play||d.from){
  const id=b.closest('.song').dataset.id
  if(d.play&&asked===id){silence();show()}else play(id,+(d.from??0))
 }
 if('stop' in d){quiet();silence();show()}
})
