// Entry point for the Sound Lab: every song with its layers, every effect, every element's attack and the two loops the game plays today.
import {bindVolume,createMusic,cue,effect,quiet} from '../audio/cues.js'
import {TYPES} from '../../shared/agents.js'
import {EFFECTS} from '../audio/effects.js'
import {drawInPieces,MIX,SONGS as LOOPS} from '../audio/music.js'
import {readSong} from '../audio/score.js'
import {SONGS} from '../audio/songs/index.js'
import {SR} from '../audio/synth.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
try{localStorage.removeItem('agentLeagueBgm')}catch{/* storage unavailable: ignore */}
const loops=createMusic()
let loop=null
bindVolume()

const STATES={choosing:'Choosing a move',attack:'Attack',last:'Last stand'}
// The songs play apart from cues.js, whose player doesn't know them yet. playing: id, buffers, sources, gains, from and began.
let context,out,playing=null,mix='attack',asked=null
const volume=()=>$('#volume').value/100
$('#volume').addEventListener('input',()=>out?.gain.setTargetAtTime(volume(),context.currentTime,.01))
function silence(){
 asked=null
 playing?.sources.forEach(s=>s.stop())
 if(playing)playing.sources=[]
}
async function play(id,from=0){
 silence()
 context??=new AudioContext()
 if(!out){out=context.createGain();out.gain.value=volume();out.connect(context.destination)}
 context.resume()
 asked=id
 if(playing?.id!==id){
  playing=null
  show()
  const buffers=[],{default:song}=await SONGS[id].load()
  // The song is drawn straight into the memory the browser plays from.
  const {seconds,layers}=await drawInPieces(song,(channels,length)=>{
   const b=context.createBuffer(channels,length,SR)
   buffers.push(b)
   return Array.from({length:channels},(_,c)=>b.getChannelData(c))
  },()=>new Promise(r=>setTimeout(r)))
  if(asked!==id)return
  playing={id,seconds,buffers:Object.keys(layers).map((layer,i)=>[layer,buffers[i]]),sources:[]}
 }
 const at=context.currentTime+.05
 playing.gains=playing.buffers.map(([layer])=>{const g=context.createGain();g.gain.value=playing.buffers.length>1?MIX[mix][layer]:1;g.connect(out);return [layer,g]})
 playing.sources=playing.buffers.map(([,buffer],i)=>{
  const s=context.createBufferSource()
  s.buffer=buffer;s.loop=true;s.connect(playing.gains[i][1]);s.start(at,from)
  return s
 })
 playing.began=at-from
 show()
}
function setMix(next){
 mix=next
 // Up at once, because the attack is already flying, and down slowly.
 if(playing?.buffers.length>1)for(const [layer,g] of playing.gains)g.gain.setTargetAtTime(MIX[mix][layer],context.currentTime,MIX[mix][layer]>g.gain.value?.08:.5)
 show()
}
function show(){
 for(const card of all('.song')){
  const mine=card.dataset.id===asked,sounding=mine&&playing?.sources.length>0
  card.classList.toggle('on',mine)
  card.querySelector('[data-play]').textContent=sounding?'Stop':mine?'Drawing the song':'Play'
  for(const b of card.querySelectorAll('[data-mix]'))b.setAttribute('aria-pressed',b.dataset.mix===mix)
 }
}
function follow(){
 if(playing?.sources.length){
  const now=(context.currentTime-playing.began)%playing.seconds/playing.seconds
  $('.song.on .now').style.left=Math.max(0,now)*100+'%'
 }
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
$('#loops').innerHTML=Object.entries(LOOPS).map(([id,s])=>button('loop',id,s.name+' ('+id+')')).join('')

function playLoop(next){
 if(next)loops.setBattle(next==='battle')
 if(!!next!==loops.on)loops.toggle()
 loop=next
 for(const b of all('[data-loop]'))b.setAttribute('aria-pressed',b.dataset.loop===loop)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button'),d=b?.dataset
 if(!d)return
 if(d.effect){quiet();effect(d.effect)}
 if(d.element){quiet();cue(d.element,$('#kind').value)}
 if(d.mix)setMix(d.mix)
 if(d.play||d.from){
  const id=b.closest('.song').dataset.id
  playLoop(null)
  if(d.play&&asked===id){silence();show()}else play(id,+(d.from??0))
 }
 if(d.loop||'stop' in d){
  quiet();silence();show()
  playLoop(d.loop&&d.loop!==loop?d.loop:null)
 }
})
