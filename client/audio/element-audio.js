// How each element's attacks sound. Heard in the Sound Lab (npm run build:sound).
// Most hits land 200 to 350 ms after launch, so keep the energy early and the tail soft.
import {coffeeWave} from './coffee-audio.js'
import {hz,mixer} from './synth.js'
const T='tri'
// A block knocked into place, and a ratchet clicking to a stop.
const clunk=(m,t,f,k=1,pan=0)=>{m.osc(t,.055,f,{to:f*.72,duty:.5,v:.3*k,pan});m.osc(t,.07,f*.5,{to:f*.3,w:T,v:.6*k});m.chip(t,.034,5200,{to:2600,v:.36*k,pan});m.osc(t,.03,f*4,{to:f*3,duty:.25,v:.16*k,pan})}
const ticks=(m,t,n,step,v)=>{for(let i=0;i<n;i++)m.chip(t+i*step,.009,7000,{v:v*(1-i/n*.6),pan:i%2?.4:-.4})}
// A bubble: a note that slides up as it pops. Lists are note, time, pan.
const drop=(m,t,f,k=1,pan=0,d=.055)=>m.osc(t,d,f,{to:hz(f)*1.75,w:'sine',v:.42*k,a:.004,hold:.35,pan,curve:1.6})
const BUBBLES=[['D5',0,-.5],['A5',.048,.4],['F5',.08,-.2],['D6',.135,.6],['A5',.17,-.6],['F6',.225,.2]]
const MORE_BUBBLES=[['D5',0,-.5],['A5',.04,.5],['F5',.068,-.2],['D6',.11,.6],['G5',.135,-.6],['C6',.175,.3],['A5',.205,-.4],['F6',.25,.5],['D6',.29,-.5],['A6',.345,.3],['F6',.41,-.3]]
// quick and power are the two kinds of attack. repeat is for the later launches of a move that launches several times.
// Caffeinated is drawn by coffee-audio.js. None of its moves launch twice, so its repeat is just the quick sound.
const ELEMENTS={
 // Lift-off: one smooth climb.
 Ship:{
  quick:{seconds:.36,loud:.07,draw(m){
   m.osc(0,.23,260,{to:1500,duty:.25,v:.24,hold:.45,curve:.8})
   m.chip(0,.33,2600,{to:12000,v:.2,hold:.25})
   m.osc(0,.16,130,{to:520,w:T,v:.4})
  }},
  power:{seconds:.62,loud:.122,draw(m){
   m.osc(0,.4,130,{to:1760,duty:.25,v:.24,hold:.5,curve:.85,pan:-.3})
   m.osc(.02,.4,131.5,{to:1772,duty:.125,v:.2,hold:.5,curve:.85,pan:.3})
   m.chip(0,.6,1400,{to:12000,v:.27,hold:.3})
   m.osc(0,.34,65,{to:390,w:T,v:.6,hold:.3})
  }},
  repeat:{seconds:.17,loud:.038,draw(m){
   m.osc(0,.12,520,{to:1760,duty:.25,v:.24,hold:.3})
   m.chip(0,.15,5000,{to:12000,v:.14})
  }}
 },
 // Scan, lock on, zap.
 Debug:{
  quick:{seconds:.33,loud:.045,draw(m){
   for(const t of [0,.045,.09])m.osc(t,.024,1568,{duty:.5,v:.22,hold:.7})
   m.osc(.135,.13,3400,{to:420,duty:.125,v:.32,hold:.2,curve:.7})
   m.chip(.135,.05,11000,{to:5000,v:.14})
   m.osc(.23,.09,1568,{duty:.5,v:.035})
  }},
  power:{seconds:.6,loud:.08,draw(m){
   for(const [t,f] of [[0,1175],[.036,1175],[.072,1568],[.108,1568]])m.osc(t,.022,f,{duty:.5,v:.24,hold:.7})
   m.osc(.145,.34,3600,{to:190,duty:.125,v:.3,hold:.3,curve:.75,pan:-.35})
   m.osc(.15,.34,3400,{to:180,duty:.25,v:.2,hold:.3,curve:.75,pan:.35})
   m.osc(.145,.3,700,{to:58,w:T,v:.6,hold:.2})
   m.chip(.145,.16,12000,{to:4000,v:.17,steps:5})
  }},
  repeat:{seconds:.13,loud:.035,draw(m){
   m.osc(0,.02,1568,{duty:.5,v:.2,hold:.7})
   m.osc(.028,.09,3000,{to:600,duty:.125,v:.3})
  }}
 },
 // One steady note, struck like a bell.
 Focus:{
  quick:{seconds:.42,loud:.103,draw(m){
   m.osc(0,.36,'D4',{w:T,v:.5,hold:.35})
   m.bell(0,.4,'D5',{ratio:2,idx:1.1,v:.34})
   m.bell(0,.36,'A5',{ratio:2,idx:.6,v:.14,pan:.3})
   m.thump(0,.05,300,{to:150,v:.25})
  }},
  power:{seconds:.7,loud:.163,draw(m){
   m.osc(0,.62,'D3',{w:T,v:.62,hold:.4})
   m.osc(0,.6,'A3',{w:'saw',v:.1,hold:.35,pan:-.4})
   m.osc(0,.6,'D4',{w:'saw',v:.11,hold:.35,pan:.4})
   m.bell(0,.68,'D4',{ratio:2,idx:1.6,v:.4})
   m.bell(0,.66,'D5',{ratio:2,idx:1.1,v:.26})
   m.bell(0,.5,'A5',{ratio:2,idx:.6,v:.13,pan:.3})
   m.thump(0,.12,180,{to:73,v:.4})
  }},
  repeat:{seconds:.16,loud:.066,draw(m){
   m.bell(0,.15,'D5',{ratio:2,idx:1,v:.35})
   m.osc(0,.12,'D4',{w:T,v:.3})
  }}
 },
 // Blocks shoved into place, then a ratchet.
 Refactor:{
  quick:{seconds:.34,loud:.076,draw(m){
   clunk(m,0,294,1,-.3)
   clunk(m,.075,196,1.05,.3)
   ticks(m,.15,7,.021,.24)
  }},
  power:{seconds:.6,loud:.098,draw(m){
   clunk(m,0,294,.9,-.4)
   clunk(m,.065,220,1,.4)
   clunk(m,.145,330,.8,-.2)
   clunk(m,.205,147,1.35)
   m.osc(.205,.17,98,{to:49,duty:.5,v:.22})
   m.chip(.205,.13,3400,{to:900,v:.26,steps:4})
   ticks(m,.34,9,.024,.26)
  }},
  repeat:{seconds:.12,loud:.077,draw(m){
   clunk(m,0,247,1)
   clunk(m,.045,185,.7)
   ticks(m,.055,3,.018,.2)
  }}
 },
 // Bubbles popping upward in a flask.
 Research:{
  quick:{seconds:.36,loud:.048,draw(m){
   for(const [f,t,p] of BUBBLES)drop(m,t,f,1,p)
   m.osc(.135,.03,'D7',{duty:.125,v:.09,pan:.6})
   m.osc(.225,.09,'A7',{duty:.125,v:.08,pan:.2})
  }},
  power:{seconds:.64,loud:.094,draw(m){
   for(const [f,t,p] of MORE_BUBBLES)drop(m,t,f,1,p)
   for(const [f,t] of [['D4',0],['F4',.1],['A4',.2]])drop(m,t,f,1.3,0,.1)
   m.run(.25,['D7','F7','A7','D7','A7'],.055,(t,f,i)=>m.osc(t,.06,f,{duty:.125,v:.11,pan:i%2?.6:-.6}))
  }},
  repeat:{seconds:.14,loud:.034,draw(m){
   drop(m,0,'A5',1,-.3)
   drop(m,.045,'D6',1,.3)
  }}
 }
}
export const KINDS=['quick','power','repeat']
export function renderElement(type,kind){
 if(type==='Caffeinated')return coffeeWave(kind==='power')
 const {seconds,loud,draw}=ELEMENTS[type][kind],m=mixer(seconds)
 draw(m)
 return m.done(loud)
}
