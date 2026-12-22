import {elementsA} from './element-audio.js'
import {elementsB} from './mystic-audio.js'
export const rate=24000
export const names=['Ship','Caffeinated','Spare 1','Debug','Focus','Refactor','Research','Spare 2','Shield','Victory','Defeat','Room joined','Unlock','Select']
// Which element cue each fighter element uses, until they get sounds of their own.
export const SOUNDS={Ship:0,Caffeinated:1,Debug:3,Focus:4,Refactor:5,Research:6}
function element(id,power){return (id<4?elementsA:elementsB)(id,power,rate)}
export function stereo(id,power=false){
 if(id<8)return element(id,power)
 const mono=synth(id,power)
 return [mono,mono]
}
export function synth(id,power=false){
 if(id<8){
 const [l,r]=element(id,power)
 return l.map((v,i)=>(v+r[i])/2)
 }

 const out=new Float32Array(rate*(id===9?1.3:id===10?.85:.67))
 let seed=578
 function note(t,d,h,end=h,w='pulse',vol=.04){
 let ph=0,noise=0
 for(let j=0;j<d*rate;j++){
 const u=j/(rate*d),i=Math.round(t*rate)+j
 if(i>=out.length)break
 const f=h*Math.pow(end/h,u)
 ph+=f/rate
 if(ph>=1){ph--;seed=seed*16807%2147483647;noise=seed/1073741824-1}
 const sample=w==='noise'?noise:w==='tri'?4*Math.abs(ph-.5)-1:ph<.33?1:-.5
 out[i]+=sample*vol*Math.min(1,j/100,(1-u)*8)*(1-u*.72)
 }
 }
 function run(notes,step=.075,w='pulse',len=step*1.5){
 notes.forEach((n,i)=>note(i*step,len,n,n,w,.052))
 }
 switch(id){
 case 8:note(0,.12,3200,600,'noise');run([330,660,990],.045,'pulse',.23);break
 case 9:run([523,659,784,1046,784,1046,1318],.116);run([131,196,262,330],.232,'tri',.26);note(.81,.45,1568,1568,'tri');break
 case 10:run([392,370,311,196],.15,'tri',.3);note(.45,.34,196,98);break
 case 11:run([440,659,880],.082);break
 case 12:run([659,831,988,1318,1661],.09);break
 default:note(0,.055,620,930,'tri',.06)
 }
 return out
}
let context,outputGain,volume=.2,live=new Set()
export function bindVolume(onChange=()=>{}){
 const slider=document.getElementById('volume'),level=document.getElementById('level')
 const key='agentLeagueVolume'
 try{
  const saved=localStorage.getItem(key)
  if(saved!==null&&/^([0-9]{1,2}|100)$/.test(saved))slider.value=saved
 }catch{/* storage or audio unavailable: ignore */}
 function update(){
  volume=Number(slider.value)/100
  level.textContent=slider.value+'%'
  slider.setAttribute('aria-valuetext',level.textContent)
  if(outputGain)outputGain.gain.setTargetAtTime(volume,context.currentTime,.009)
  onChange(volume)
 }
 update()
 slider.addEventListener('input',()=>{
  update()
  try{localStorage.setItem(key,slider.value)}catch{/* storage or audio unavailable: ignore */}
 })
}
export function quiet(){
 for(const source of live)source.stop()
 live.clear()
}
export function cue(id,power=false,delay=0){
 try{
 if(!context){
  context=new AudioContext()
  outputGain=context.createGain()
  outputGain.gain.value=volume
  outputGain.connect(context.destination)
 }
 if(context.state==='suspended')context.resume().catch(()=>{})
 const data=stereo(id,power),b=context.createBuffer(2,data[0].length,rate)
 data.forEach((ch,i)=>b.getChannelData(i).set(ch))
 const s=context.createBufferSource()
 s.buffer=b;s.connect(outputGain)
 live.add(s);s.onended=()=>live.delete(s)
 s.start(context.currentTime+delay)
 }catch{/* storage or audio unavailable: ignore */}
}
