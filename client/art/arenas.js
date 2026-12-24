// Each league fights in the same valley at another time and season. field.js draws the valley once, and a theme gives
// every colour in it a new one, so all six have the same shapes and the fighters stand in the same places.
import {draw} from './field.js'

const W=400,H=150
const SKY=['52b9f1','6bcefa','93e3fb','c3f4fa'],CLOUD=['aae5fa','fffde6','e7fdff','d3f6ff']
const rgb=hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16))
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const light=([r,g,b])=>(r*.3+g*.59+b*.11)/255
// A colour from a list that runs from dark to light. Steps, so that flat pixels stay flat.
const ramp=(list,t)=>rgb(list[Math.min(list.length-1,Math.floor(t*list.length))])
const isGreen=([r,g,b])=>g>r*.98&&g>b*1.12
const isSand=([r,g,b])=>r>=g&&g>b*1.2&&r>205&&g>175 // the ring each fighter stands on
const SNOW=['1c3566','2b4f8c','4a78b5','7fa9d8','b4d3f0','d9ebfb','f4fbff'],DUSK=['1b1140','2d1a5c','46277d','65389b','8a4fb8','b26bd0','d794e2']
// sky: from top to horizon. cloud: its shade, its body, and two thin streaks. land: what becomes of every other colour.
// sand: the colour the rings lean to. orb: a sun or a moon, as [core, rim, x, y, radius].
const THEMES={
 bronze:null,
 silver:{sky:['86a9c6','a2c0d6','c1d8e6','dfebf1'],cloud:['c3d3df','f4f7f8','ffffff','e9f1f5'],land:c=>{const l=light(c)*255;return mix(mix(c,[l,l,l*1.06],.42),[205,220,232],.12)}},
 gold:{sky:['e8794a','f39a55','fbbe6c','ffe09a'],cloud:['f6b27c','fff0c9','fff7dd','ffd79a'],land:([r,g,b])=>[r*1.04+14,g*.9+6,b*.62],orb:['fffbe2','ffe58a',212,27,15]},
 platinum:{sky:['0e2f45','14475a','1d6a72','43a390'],cloud:['17505f','2a7f80','5ed0b4','2f8f8a'],land:([r,g,b])=>[r*.42+6,g*.72+18,b*.7+34],sand:'c9f0c0',stars:'d9fff2',aurora:['4be3b4','8cf7d3','37b7a6']},
 diamond:{sky:['0d1840','142860','1f4488','4f86c8'],cloud:['2a4f92','5f92d0','9cc6ee','3c69ae'],land:c=>isGreen(c)?ramp(SNOW,light(c)):mix(c,rgb('5b8fd6'),.34).map(x=>x*.86),sand:'c4ddf5',stars:'eaf5ff',orb:['ffffff','bcd9fb',207,16,9]},
 champion:{sky:['190c3a','35165f','6d2a8c','c651a4'],cloud:['4a1f74','a24bb0','f59bcf','8a3a9f'],land:c=>isGreen(c)?mix(ramp(DUSK,light(c)),c,.1):mix(c,rgb('7b3fb0'),.3).map(x=>x*.92),sand:'ffd58a',stars:'ffe9a8',orb:['fff3c4','ffd76a',200,30,13]}
}
let valley=null
function base(){
 if(!valley){
  const c=document.createElement('canvas')
  draw(c)
  valley=c.getContext('2d').getImageData(0,0,W,H).data
 }
 return valley
}
const painted=new Map()
function paint(league){
 const from=base(),theme=THEMES[league],c=document.createElement('canvas')
 c.width=W;c.height=H
 const g=c.getContext('2d'),to=g.createImageData(W,H),colors=new Map(),sky=new Uint8Array(W*H)
 const fixed=theme?Object.fromEntries([...SKY.map((k,i)=>[k,rgb(theme.sky[i])]),...CLOUD.map((k,i)=>[k,rgb(theme.cloud[i])])]):{}
 for(let i=0;i<W*H;i++){
  const at=i*4,key=from[at]<<16|from[at+1]<<8|from[at+2]
  let color=colors.get(key)
  if(!color){
   const hex=key.toString(16).padStart(6,'0')
   const was=[from[at],from[at+1],from[at+2]]
   color=fixed[hex]??(!theme?was:theme.sand&&isSand(was)?mix(mix(was,rgb(theme.sand),.62),[0,0,0],(1-light(was))*.5):theme.land(was)).map(x=>Math.max(0,Math.min(255,Math.round(x))))
   colors.set(key,color)
   color.sky=SKY.includes(hex)
  }
  to.data.set(color,at);to.data[at+3]=255
  sky[i]=color.sky?1:0
 }
 g.putImageData(to,0,0)
 if(!theme)return c
 // Lights in the sky go only where sky is showing, so they stay behind clouds and mountains.
 const dot=(x,y,color)=>{if(x>=0&&x<W&&y>=0&&y<H&&sky[y*W+x]){g.fillStyle='#'+color;g.fillRect(x,y,1,1)}}
 let seed=77
 const dice=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 if(theme.aurora)for(let x=0;x<W;x++)theme.aurora.forEach((color,i)=>{
  const top=Math.round(8+i*7+5*Math.sin(x*.035+i)+3*Math.sin(x*.09+i*2)),long=7+Math.round(5*Math.sin(x*.05+i*1.7))
  for(let y=0;y<long;y++)if((x+y)%2===0||y<2)dot(x,top+y,color)
 })
 if(theme.stars)for(let i=0;i<90;i++){
  const x=dice(W),y=dice(56)
  dot(x,y,theme.stars)
  if(i%11===0)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])dot(x+dx,y+dy,theme.stars)
 }
 if(theme.orb){
  const [core,rim,cx,cy,r]=theme.orb
  for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=Math.hypot(x,y);if(d<=r+.3)dot(cx+x,cy+y,d>r-1.6?rim:core)}
 }
 return c
}
// Draws a league's arena on a canvas of the page. It is only painted once.
export function drawArena(canvas,league='bronze'){
 if(canvas.dataset.arena===league)return
 if(!painted.has(league))painted.set(league,paint(league))
 canvas.width=W;canvas.height=H
 canvas.style.imageRendering='pixelated'
 canvas.getContext('2d').drawImage(painted.get(league),0,0)
 // On phones the scene is taller than the picture, and its sky goes on above it.
 canvas.parentElement?.style.setProperty('--sky','#'+(THEMES[league]?.sky??SKY)[0])
 canvas.dataset.arena=league
}
