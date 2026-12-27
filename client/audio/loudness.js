// How loud something sounds, in LUFS, the way broadcasters measure it (ITU-R BS.1770): the ear hears less bass, and silence doesn't count.
import {SR} from './synth.js'
function biquad(b0,b1,b2,a1,a2){
 let x1=0,x2=0,y1=0,y2=0
 return x=>{const y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;return y}
}
function weigh(){
 let k=Math.tan(Math.PI*1681.974/SR),q=.7072,vh=10**(3.99984/20),vb=vh**.49967,a=1+k/q+k*k
 const shelf=biquad((vh+vb*k/q+k*k)/a,2*(k*k-vh)/a,(vh-vb*k/q+k*k)/a,2*(k*k-1)/a,(1-k/q+k*k)/a)
 k=Math.tan(Math.PI*38.1355/SR);q=.50033;a=1+k/q+k*k
 const rumble=biquad(1,-2,1,2*(k*k-1)/a,(1-k/q+k*k)/a)
 return x=>rumble(shelf(x))
}
export function createMeter(){
 const left=weigh(),right=weigh(),size=Math.round(SR*.1),tenths=[]
 let sum=0,count=0
 const lufs=power=>-.691+10*Math.log10(power)
 // The power of every 400 ms, starting anew every 100 ms.
 const windows=()=>tenths.slice(3).map((_,i)=>(tenths[i]+tenths[i+1]+tenths[i+2]+tenths[i+3])/4)
 const mean=list=>list.reduce((n,x)=>n+x,0)/(list.length||1)
 return {
  add(l,r){sum+=left(l)**2+right(r)**2;if(++count===size){tenths.push(sum/size);sum=count=0}},
  // Loudness of the whole. What is under -70, or far under the rest, doesn't count.
  get value(){
   const heard=windows().filter(p=>lufs(p)>-70),gate=lufs(mean(heard))-10
   return lufs(mean(heard.filter(p=>lufs(p)>gate)))
  },
  // Loudness from moment to moment, one number for every tenth of a second.
  get course(){return windows().map(lufs)}
 }
}
export function loudnessOf([l,r=l]){
 const meter=createMeter()
 for(let i=0;i<l.length;i++)meter.add(l[i],r[i])
 return meter
}
