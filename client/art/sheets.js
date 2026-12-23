// Loads the fighters' art from /sprites, or from data packed into the page by the build scripts.
import {agent,FAMILIES} from '../../shared/agents.js'
import {STRIPS} from '../fx/attacks.js'

const packed=globalThis.SPRITE_DATA
const FOLDERS=Object.values(FAMILIES).map(f=>f.art),SLOTS=['quick','power','shield']
const idle={},moves={},images=new Map(),fighters=new Map()
const pathOf=id=>FAMILIES[agent(id).family].art+'/'+id

async function json(path){
 if(packed)return packed[path]
 const r=await fetch('/sprites/'+path)
 if(!r.ok)throw Error('Missing art: '+path)
 return r.json()
}
export const ready=Promise.all(FOLDERS.map(async f=>{
 const [i,m]=await Promise.all([json(f+'/idle.json'),json(f+'/moves.json')])
 Object.assign(idle,i);Object.assign(moves,m)
}))
ready.catch(()=>{})

function image(path){
 let img=images.get(path)
 if(!img){
  img=new Image()
  img.done=new Promise((ok,fail)=>{img.onload=ok;img.onerror=()=>{images.delete(path);fail(Error('Missing art: '+path))}})
  img.done.catch(()=>{})
  img.src=packed?packed[path]:'/sprites/'+path
  images.set(path,img)
 }
 return img
}
export const drawable=img=>img.complete&&img.naturalWidth>0
export const still=id=>image(pathOf(id)+'.1x.png')
export const idleStrip=id=>image(pathOf(id)+'.idle.png')
export function idleFrame(id,clock){
 const ms=idle[id]
 if(!ms)return 0
 let u=clock%ms.reduce((a,b)=>a+b,0),f=0
 while(u>=ms[f])u-=ms[f++]
 return f
}
export const moveOf=(id,slot)=>moves[id][SLOTS[slot]]
// The strips for one move, once load() has finished.
export function strips(id,slot){
 const base=pathOf(id)+'.'+SLOTS[slot],m=moveOf(id,slot),out={body:image(base+'.png')}
 for(const k of STRIPS)if(m[k])out[k]=image(base+'.'+k+'.png')
 return out
}
export function load(id){
 if(!fighters.has(id)){
  const all=ready.then(()=>Promise.all([still(id),idleStrip(id),...[0,1,2].flatMap(s=>Object.values(strips(id,s)))].map(i=>i.done)))
  all.catch(()=>fighters.delete(id))
  fighters.set(id,all)
 }
 return fighters.get(id)
}
// Knockouts and compacting loops, for the 3v3 prototype. Only some fighters have them; the others give null.
const states=new Map()
export async function stateArt(id,kind){
 const folder=FAMILIES[agent(id).family].art
 if(!states.has(folder))states.set(folder,json(folder+'/states.json').catch(()=>null))
 const found=(await states.get(folder))?.[id]?.[kind]
 if(!found)return null
 const strip=image(pathOf(id)+'.'+kind+'.png')
 await strip.done
 return {...found,strip}
}
const tinted=new Map()
// A cyan copy of a move's body strip, for the ghost that performs a Fork.
export function ghostStrip(id,slot){
 const key=id+slot
 if(!tinted.has(key)){
  const src=strips(id,slot).body,c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=src.naturalWidth;c.height=src.naturalHeight
  g.drawImage(src,0,0)
  g.globalCompositeOperation='source-atop'
  g.globalAlpha=.6;g.fillStyle='#62f2ff';g.fillRect(0,0,c.width,c.height)
  tinted.set(key,c)
 }
 return tinted.get(key)
}
