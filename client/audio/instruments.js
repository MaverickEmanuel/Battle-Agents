// The band every song can use. A patch is one instrument in numbers, and voice() plays one note of it. KIT has the drums.
// A song can bring instruments of its own, as forge.js does.
import {mixer,SR} from './synth.js'
const BLOCK=16
const SINE=Float32Array.from({length:4097},(_,i)=>Math.sin(i/4096*2*Math.PI))

// osc: [wave, semitones above the note, volume, pulse width, how far the width wobbles].
// fm: [ratio, depth, seconds the depth takes to fade], for bells and electric pianos.
// amp: attack, decay, sustain level and release. cut: the filter's lowest frequency, times the note's pitch, how far
// it opens, how fast it opens and how fast it closes again. vib: depth, speed and when it starts, in seconds.
export const PATCHES={
 // A voice that sings: hollow, a little wide, and with vibrato only on long notes.
 lead:{osc:[['pulse',0,.5,.3,.09],['pulse',.07,.3,.5],['tri',-12,.25]],amp:[.006,.3,.72,.07],cut:[700,4,3600,.004,.35],q:.8,vib:[.0085,5.6,.24],gate:.94},
 // A soft one for the second voice and quiet tunes.
 flute:{osc:[['tri',0,.8],['pulse',0,.1,.5],['sine',12,.12]],amp:[.028,.4,.8,.12],cut:[900,3,1400,.05,.6],q:.7,vib:[.009,5.1,.2],gate:.96},
 // Two saws and a filter that opens, with a triangle below.
 bass:{osc:[['saw',-.06,.45],['saw',.06,.45],['tri',0,.3]],amp:[.003,.22,.62,.045],cut:[260,2.4,2600,.003,.15],q:1.5,drive:1.6,gate:.86},
 // An amplifier turned up too far: a note and its fifth through one valve.
 grit:{osc:[['saw',0,.7],['saw',-.06,.4],['saw',7.02,.45]],amp:[.002,.16,.7,.05],cut:[900,2,2600,.002,.22],q:.9,drive:4.5,gate:.8,wide:.8},
 pluck:{osc:[['pulse',0,.7,.25],['tri',0,.4]],amp:[.002,.16,0,.05],cut:[500,2,4200,.002,.09],q:1.1,gate:1},
 keys:{osc:[['sine',0,.9]],fm:[1,1.5,.35],amp:[.003,.9,.25,.12],vib:[.002,4.6,.1],gate:.9},
 bell:{osc:[['sine',0,.8]],fm:[3.5,1.9,.5],amp:[.001,1.1,0,.5],gate:1},
 pad:{osc:[['saw',-.09,.4],['saw',.08,.4],['pulse',0,.16,.5,.2]],amp:[.22,1,.85,.5],cut:[380,1.4,900,.5,2.5],q:.7,vib:[.002,.7,0],gate:1,wide:.75},
 brass:{osc:[['saw',-.05,.5],['saw',.06,.5],['pulse',-12,.2,.5]],amp:[.022,.35,.8,.08],cut:[260,1.8,2700,.05,.5],q:.8,vib:[.005,5.2,.3],drive:1.4,gate:.92},
 // Men's voices, somewhere in the dark: saws through the shape of a mouth that says oh.
 choir:{osc:[['saw',-.13,.4],['saw',.02,.4],['saw',.15,.4]],amp:[.12,1,.9,.3],mouth:[[430,1.7,.5],[860,2.4,.45],[2600,6,.16]],vib:[.006,5,.1],gate:1,wide:.6}
}
let scratch=new Float32Array(SR*4)
// Polynomial edges, so that a saw or a pulse doesn't buzz between the notes.
const edge=(p,d)=>p<d?(p/=d,p+p-p*p-1):p>1-d?(p=(p-1)/d,p*p+p+p+1):0

// One note. path is [[second, hertz], ...]: where it starts, and where it slides to. Side is 0, or 1 for the other ear.
export function voice(patch,path,seconds,side=0){
 const [attack,decay,sustain,release]=patch.amp,n=Math.ceil((seconds+release)*SR),blocks=Math.ceil(n/BLOCK)+1
 if(scratch.length<n+BLOCK)scratch=new Float32Array(n+SR)
 const out=scratch.subarray(0,n).fill(0),pitch=new Float32Array(blocks)
 const [depth,rate,late]=patch.vib??[0,0,0]
 let hz=path[0][1],next=1
 for(let b=0;b<blocks;b++){
  const t=b*BLOCK/SR
  if(path[next]&&t>=path[next][0])next++
  hz+=(path[next-1][1]-hz)*.04
  pitch[b]=hz*(1+depth*Math.min(1,Math.max(0,(t-late)/.18))*Math.sin(6.283*rate*t+side*2))
 }
 // The waves start nearly together. Further apart they would eat each other's lowest tone.
 patch.osc.forEach((o,k)=>play(out,pitch,o,k*.08+side*.21,side?1.0012:1,patch.fm))
 if(patch.drive){
  const g=patch.drive,back=1/Math.tanh(g)
  for(let i=0;i<n;i++)out[i]=Math.tanh(out[i]*g)*back
 }
 if(patch.mouth)formants(out,patch.mouth)
 if(patch.cut)filter(out,pitch,patch)
 // Straight lines between the blocks, or the volume would crackle.
 let level=0
 for(let b=0,i=0;i<n;b++){
  const t=(b+1)*BLOCK/SR,on=Math.min(t,seconds)
  let to=on<attack?on/attack:sustain+(1-sustain)*Math.exp(-(on-attack)*3/decay)
  if(t>seconds)to*=Math.max(0,1-(t-seconds)/release)**2
  const by=(to-level)/BLOCK
  for(const end=Math.min(n,i+BLOCK);i<end;i++)out[i]*=level+=by
 }
 return out
}
function play(out,pitch,[wave,semitones,volume,width=.5,wobble=0],phase,detune,fm){
 const up=2**(semitones/12)*detune/SR,n=out.length
 let ph=phase%1,mod=0
 for(let b=0,i=0;i<n;b++){
  const d=pitch[b]*up,end=Math.min(n,i+BLOCK),w=width+wobble*Math.sin(b*BLOCK/SR*4.4)
  if(wave==='sine'){
   const depth=fm?fm[1]*Math.exp(-b*BLOCK/SR/fm[2])/6.283:0,ratio=fm?fm[0]:0
   for(;i<end;i++){
    ph+=d;if(ph>=1)ph-=1
    mod+=d*ratio;if(mod>=1)mod-=Math.floor(mod)
    let p=ph+depth*SINE[mod*4096|0];p-=Math.floor(p)
    out[i]+=SINE[p*4096|0]*volume
   }
  }else if(wave==='tri')for(;i<end;i++){ph+=d;if(ph>=1)ph-=1;out[i]+=(1-4*Math.abs(ph-.5))*volume}
  else if(wave==='saw')for(;i<end;i++){ph+=d;if(ph>=1)ph-=1;out[i]+=(2*ph-1-edge(ph,d))*volume}
  else for(;i<end;i++){
   ph+=d;if(ph>=1)ph-=1
   let q=ph+1-w;if(q>=1)q-=1
   out[i]+=((ph<w?1:-1)+edge(ph,d)-edge(q,d)-(2*w-1))*volume
  }
 }
}
function filter(out,pitch,{cut:[low,track,open,rise,fall],q}){
 const k=1/q,n=out.length
 let a=0,c=0
 for(let b=0,i=0;i<n;b++){
  const t=b*BLOCK/SR,f=low+track*pitch[b]+open*(1-Math.exp(-t/rise))*Math.exp(-t/fall),g=Math.tan(Math.PI*Math.min(.45,f/SR)),m=1/(1+g*(g+k))
  for(const end=Math.min(n,i+BLOCK);i<end;i++){
   const h=(out[i]-(g+k)*a-c)*m,x=g*h+a,y=g*x+c
   a=g*h+x;c=g*x+y;out[i]=y
  }
 }
}
function formants(out,mouth){
 const bands=mouth.map(([f,q,v])=>{const g=Math.tan(Math.PI*f/SR);return {g,k:1/q,m:1/(1+g*(g+1/q)),v:v/q*3,a:0,c:0}})
 for(let i=0;i<out.length;i++){
  const x=out[i]
  let sum=0
  for(const s of bands){
   const h=(x-(s.g+s.k)*s.a-s.c)*s.m,b=s.g*h+s.a,l=s.g*b+s.c
   s.a=s.g*h+b;s.c=s.g*b+l;sum+=b*s.v
  }
  out[i]=sum
 }
}

// A drum is drawn once with the tools of the sound effects, stroke by stroke, and every hit plays the same drawing.
export const drum=(seconds,...strokes)=>function*(){
 const m=mixer(seconds)
 for(const stroke of strokes){stroke(m);yield}
 return m.L
}
// A last stroke that turns the whole drum up too far.
export const crush=(by,to)=>m=>{for(let i=0;i<m.L.length;i++)m.L[i]=Math.tanh(m.L[i]*by)*to}
const metal=(d,v,f=1)=>[2140,3190,3853,5211,5907].map(h=>m=>m.osc(0,d,h*f,{v}))
export const KIT={
 kick:drum(.26,m=>{m.thump(0,.25,210,{to:47,drop:34,v:.95});m.osc(0,.05,330,{to:90,w:'tri',v:.35});m.air(0,.008,3000,{v:.5})}),
 snare:drum(.24,m=>{m.osc(0,.11,265,{to:172,w:'tri',v:.6});m.osc(0,.07,390,{to:300,w:'sine',v:.25});m.air(0,.23,2400,{to:1700,v:.75,q:.6});m.air(0,.12,6500,{v:.35,type:'hp',q:.7})}),
 clap:drum(.26,m=>{for(const t of [0,.011,.023])m.air(t,.018,1500,{v:.7,q:1.1});m.air(.032,.21,1350,{to:1100,v:.75,q:.9});m.air(.032,.08,5200,{v:.2,type:'hp'})}),
 hat:drum(.05,m=>m.air(0,.045,9000,{v:.6,type:'hp',q:.8}),...metal(.03,.05)),
 open:drum(.3,m=>m.air(0,.29,8200,{v:.5,type:'hp',q:.8}),...metal(.24,.045)),
 shaker:drum(.09,m=>m.air(0,.085,6800,{v:.6,q:1.2,a:.03})),
 rim:drum(.06,m=>{m.osc(0,.05,1720,{to:1650,w:'tri',v:.6});m.osc(0,.03,820,{w:'tri',v:.5});m.air(0,.006,4000,{v:.6})}),
 low:drum(.42,m=>{m.thump(0,.4,190,{to:78,drop:12,v:.95});m.air(0,.05,900,{v:.35})}),
 mid:drum(.36,m=>{m.thump(0,.34,270,{to:118,drop:13,v:.9});m.air(0,.05,1200,{v:.35})}),
 high:drum(.3,m=>{m.thump(0,.28,370,{to:172,drop:14,v:.85});m.air(0,.05,1600,{v:.35})}),
 crash:drum(1.5,m=>m.air(0,1.5,5200,{to:4200,v:.6,type:'hp',q:.6}),m=>m.air(0,.12,2500,{v:.4}),...metal(.7,.05,.83))
}
