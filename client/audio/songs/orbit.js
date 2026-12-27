// Escape Sequence: the sun comes up behind the world, and somebody has pressed the button. C lydian floats, because its fourth is too high to fall.
// Three beeps, two beeps, one beep, nothing. Then everything lifts off a minor third higher, and the way home leads through A flat and B flat.
import {drum} from '../instruments.js'
import {SR} from '../synth.js'
const saws=(...tune)=>tune.map(t=>['saw',t,.27])
const crush=(by,to)=>m=>{for(let i=0;i<m.L.length;i++)m.L[i]=Math.tanh(m.L[i]*by)*to}
// Three and a half bars of an engine that means it: air and two saws, and both climb. Pieces of it, so that a phone can breathe in between.
function*engine(){
 const n=Math.round(6.27*SR),out=new Float32Array(n)
 let seed=7,a=0,b=0,p=0,q=0,g=0,step=0
 for(let i=0;i<n;i++){
  if(!(i%64)){g=Math.tan(Math.PI*240*25**((i/n)**1.5)/SR);step=58.27*8**((i/n)**1.8)/SR}
  seed=Math.imul(seed,1664525)+1013904223>>>0
  const h=(seed/2147483648-1-(g+.6)*a-b)/(1+g*(g+.6)),band=g*h+a,low=g*band+b
  a=g*h+band;b=g*band+low;p=(p+step)%1;q=(q+step*1.007)%1
  out[i]=(band*.6+(p+q-1)*.2)*(i/n)**.9*Math.min(1,(n-i)/300)
  if(!(i%4000))yield
 }
 return out
}
export default {
 key:'C lydian',bpm:134,room:2.2,echo:3,
 band:{
  // Five saws a hair apart: one of them is a bee, all of them are a sunrise.
  stack:{osc:saws(-.19,-.08,.01,.1,.2),amp:[.004,.5,.75,.09],cut:[900,2.5,3000,.004,.5],q:.7,gate:.9,wide:.8},
  dawn:{osc:saws(-.16,.01,.17),amp:[.5,1.5,.9,.7],cut:[260,1,1300,1.6,6],q:.8,gate:1,wide:.85},
  flare:{osc:[...saws(-.15,-.06,.02,.09,.16),['pulse',-12,.22,.5]],amp:[.004,.5,.8,.1],cut:[900,3,3800,.004,.6],q:.7,vib:[.005,5.5,.3],gate:.95},
  gallop:{osc:[['saw',0,.5],['saw',.09,.35],['sine',0,.5]],drive:1.3,amp:[.002,.09,.45,.02],cut:[150,1.3,900,.002,.06],q:1.4,gate:.8},
  kick:drum(.36,m=>{m.thump(0,.35,230,{to:44,drop:30,v:1});m.osc(0,.012,2400,{to:700,w:'sine',v:.4});m.air(0,.005,5000,{v:.5})},crush(1.3,1)),
  clap:drum(.42,m=>{for(const t of [0,.009,.019,.031])m.air(t,.02,1600,{v:.7,q:1});m.air(.04,.37,1500,{to:1000,v:.7,q:.7});m.air(.04,.12,5600,{v:.2,type:'hp'})}),
  // A radio, the press of its button, and what is left of a voice after 400 kilometres.
  beep:drum(.17,m=>m.osc(0,.16,1244.5,{w:'sine',v:.7,hold:.9}),m=>m.osc(0,.16,2489,{w:'sine',v:.12,hold:.9})),
  radio:drum(.34,...[[0,740,.06],[.075,932,.05],[.14,622,.07],[.235,830,.04]].map(([t,f,d])=>m=>m.osc(t,d,f,{to:f*1.04,duty:.3,v:.3,hold:.7})),m=>m.air(0,.33,1900,{v:.22,q:1.4,hold:.9})),
  zap:drum(.2,m=>m.osc(0,.19,1900,{to:120,w:'sine',v:.7,curve:.45}),m=>m.osc(0,.1,2600,{to:300,w:'tri',v:.2,curve:.5})),
  riser:engine,
  liftoff:drum(3,m=>m.thump(0,1.6,120,{to:31,drop:3,v:.9}),m=>m.air(0,3,900,{to:160,v:.9,q:.5,curve:.6}),crush(1.5,.9))
 },
 form:'rise glide float count lift',
 lines:{
  bass:{play:'gallop',layer:'base',v:.6,low:'E1',duck:.3},
  drone:{play:'bass',layer:'base',v:.26,low:'E1'},
  stack:{play:'stack',layer:'base',v:.15,low:'G3',wet:.25,duck:.55},
  dawn:{play:'dawn',layer:'base',v:.12,low:'G3',wet:.45},
  arp:{play:'pluck',layer:'base',v:.2,low:'C3',echo:.36,wet:.2,pan:.45},
  bell:{play:'bell',layer:'base',v:.22,echo:.36,wet:.5,pan:-.15},
  kick:{play:'kick',layer:'base',v:.56},
  open:{play:'open',layer:'base',v:.26,pan:.2},
  hat:{play:'hat',layer:'base',v:.26,pan:-.3},
  radio:{play:'radio',layer:'base',v:.16,wet:.3,pan:-.6},
  beep:{play:'beep',layer:'base',v:.26,wet:.35},
  riser:{play:'riser',layer:'base',v:.4},
  liftoff:{play:'liftoff',layer:'base',v:.4,wet:.2},
  lead:{play:'flare',layer:'lead',v:.55,echo:.22,wet:.25},
  clap:{play:'clap',layer:'lead',v:.7,wet:.25},
  snare:{play:'snare',layer:'lead',v:.46,wet:.25},
  crash:{play:'crash',layer:'lead',v:.28,wet:.25},
  second:{play:'brass',layer:'heat',v:.28,wet:.3},
  spark:{play:'pluck',layer:'heat',v:.24,low:'G3',echo:.25},
  shaker:{play:'shaker',layer:'heat',v:.7},
  zap:{play:'zap',layer:'heat',v:.3,echo:.3,wet:.25},
  low:{play:'low',layer:'heat',v:.42,wet:.15},
  high:{play:'high',layer:'heat',v:.34,wet:.15}
 },
 parts:{
  rise:{
   chords:'C | D/C | G/B | Am7 | C | D/C | Em7 | D',
   lead:`E5:4 G5:3 B5:3 A5:4 F#5:2 | _:4 D5:3 F#5:3 A5:4 G5:2
         _:4 D5:3 G5:3 B5:4 A5:2   | _:6 G5:2 E5:4 .:4
         E5:4 G5:3 B5:3 A5:4 F#5:2 | _:4 D5:3 A5:3 D6:4 B5:2
         _:4 G5:3 B5:3 E6:6        | D6:4 A5:3 F#5:3 A5:4 .:2`,
   stack:'c:4 c:3 c:3 c:4 c:2',
   bass:'.:1 1:1 1:1 1:1 .:1 1:1 1:1 1:1 .:1 1:1 1:1 1:1 .:1 1:1 8:1 1:1',
   arp:'8:1 .:1 12:1 8:1 .:1 10:1 14:1 .:1 8:1 .:1 12:1 8:1 .:1 14:1 12:1 10:1',
   kick:'x... x... x... x...',
   open:'..x. ..x. ..x. ..x.',
   hat:'x..x x..x x..x x..x',
   clap:'.... x... .... x... *3 | .... x... .... x..x | .... x... .... x... *3 | .... x... x..x x.xx',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | stop',
   second:`C4:4 E4:6 G4:6 | F#4:4 A4:6 D5:6 | D4:4 G4:6 B4:6 | C5:6 B4:2 A4:8
           C4:4 E4:6 G4:6 | F#4:4 A4:6 D5:6 | B4:4 D5:6 G5:6 | F#5:4 D5:6 A4:6`,
   shaker:'oxoX oxoX oxoX oxoX',
   zap:'rest *3 | .... .... ..x. .... | rest *3 | .... .... x... ....',
   low:'rest *3 | .... .... ...x ..x. | rest *3 | .... ..x. ..x. ..xx',
   high:'rest *3 | .... .... x... .... | rest *3 | .... x... x... x...'
  },
  glide:{
   chords:'Em7 | Bm7 | C | G | Em7 | Bm7 | Ab | Bb',
   lead:`.:4 B4:2 D5:2 E5:6 G5:2 | F#5:6 D5:2 B4:4 .:4
         .:4 G4:2 B4:2 C5:6 E5:2 | D5:10 .:6
         .:4 B4:2 D5:2 E5:6 B5:2 | A5:6 F#5:2 D5:4 .:4
         C5:4 Eb5:4 Ab5:6 G5:2   | F5:4 Bb5:4 D6:6 .:2`,
   bass:'.:1 1:1 1:1 1:1 .:1 1:1 1:1 1:1 .:1 1:1 1:1 1:1 .:1 1:1 8:1 1:1',
   stack:'rest *6 | c:4 c:3 c:3 c:4 c:2 *2',
   arp:'8:1 10:1 12:1 14:1 10:1 12:1 14:1 12:1 8:1 10:1 12:1 14:1 12:1 10:1 14:1 12:1',
   bell:'rest | .:12 D6:2 B5:2 | rest | .:10 G5:2 B5:2 D6:2 | rest | .:12 F#5:2 A5:2 | rest *2',
   kick:'x... x... x... x...',
   open:'..x. ..x. ..x. ..x.',
   radio:'rest | .... .... x... .... | rest | rest | rest | .... .... x... .... | rest *2',
   clap:'.... x... .... x... *7 | x.x. x.x. xxxx xxxx',
   crash:'x... .... .... .... | rest *5 | x... .... .... .... | rest',
   second:`G4:8 B4:8 | A4:8 F#4:8 | E4:8 G4:8 | G4:8 B4:8 | G4:8 B4:8 | F#4:8 A4:8 | Ab4:8 C5:8 | Bb4:8 F5:8`,
   spark:'8:1 .:1 12:1 .:1 10:1 .:1 14:1 .:1 12:1 .:1 10:1 .:1 8:1 .:1 10:1 .:1',
   shaker:'oxoX oxoX oxoX oxoX',
   zap:'rest | .... .... .... ..x. | rest | .... .... x..x ..x.',
   low:'x... ..x. ...x .... | x... ..x. ...x ..x.',
   high:'.... .... .... ..x. | .... .... .... x.x.'
  },
  float:{
   chords:'C *2 | D/C *2 | Cm/Ab | Bb/Ab | Gm7 | Cm7',
   bell:`C5:6 G5:6 A5:4 | G5:4 D5:4 E5:8 | D5:6 A5:6 B5:4 | A5:4 E5:4 F#5:8
         G5:6 Eb5:6 C5:4 | D5:6 F5:6 Bb5:4 | A5:4 Bb5:6 D6:6 | C6:4 G5:4 Eb5:4 .:4`,
   dawn:'c:16',
   drone:'1:16 | _:16 | 1:16 | _:16 | 1:12 8:4 | 1:12 8:4 | 1:12 8:4 | 1:8 5:4 8:4',
   arp:'rest *4 | 8:2 10:2 12:2 14:2 12:2 10:2 14:2 12:2 *4',
   radio:'x... .... .... .... | rest | .... .... x... .... | rest *5',
   kick:'rest *4 | x... .... .... ..x. | x... .... .x.. .... | x... .... .... ..x. | x... .... .x.. ....',
   hat:'rest *4 | x.x. x.x. x.x. x.x. *4',
   open:'rest *4 | .... .... .... ..x. *4',
   lead:`C5:6 G5:6 A5:4 | G5:4 D5:4 E5:8 | D5:6 A5:6 B5:4 | A5:4 E5:4 F#5:8
         C5:6 Eb5:2 G5:8 | F5:6 D5:2 Bb5:8 | A5:4 Bb5:4 F5:4 D5:4 | Eb5:8 G5:4 C6:4`,
   snare:'rest *4 | .... .... x... .... *3 | .... .... x... ..xx',
   crash:'x... .... .... .... | rest | x... .... .... .... | rest | x... .... .... .... | stop',
   second:'G4:16 | E4:16 | F#4:16 | A4:16 | Eb4:8 C5:8 | D5:8 F4:8 | F4:8 D5:8 | C5:8 Eb5:8',
   shaker:'x.o. x.o. x.o. x.o.',
   zap:'.... .... .... x... | rest | .... .... ..x. .... | rest',
   low:'x... .... .... .... | rest | x... .... .... .... | rest | x... .... .... ..x. *4'
  },
  count:{
   chords:'Fm7 *2 | Bb7sus4 | Bb7',
   beep:'x... x... x... .... | x... x... .... .... | x... .... .... .... | rest',
   stack:'c:3 .:1 c:3 .:1 c:3 .:5 | c:3 .:1 c:3 .:9 | c:3 .:13 | rest',
   kick:'x... x... x... .... | x... x... .... .... | x... .... .... .... | rest',
   riser:'x... .... .... .... | stop',
   bass:'1?:1 .:1 1?:1 .:1 1?:1 .:1 1?:1 .:1 1?:1 .:1 1?:1 .:1 1?:1 .:1 1?:1 .:1 *2 | 1:1 1?:1 1?:1 1?:1 1:1 1?:1 1?:1 1?:1 1:1 1?:1 1?:1 1?:1 1:1 1?:1 1?:1 1?:1 | 1:1 1:1 1:1 1:1 1:1 1:1 1:1 1:1 .:8',
   lead:'Ab4:8 C5:8 | Eb5:8 Ab5:8 | Bb5:8 F5:4 Ab5:4 | Bb5:8 .:8',
   snare:'x... x... x... .... | x... x... .... .... | x... o.o. o.o. x.x. | xxxx xxXX .... ....',
   second:'F4:16 | Ab4:16 | Bb4:8 Eb5:8 | D5:8 .:8',
   shaker:'oxoX oxoX oxoX oxoX *3 | xxxx xxxx .... ....',
   low:'x... x... x... .... | x... x... .... .... | x... .... ..x. ..x. | x.x. x.x. .... ....'
  },
  lift:{
   chords:'Eb | F/Eb | Bb/D | Cm7 | Eb | F/Eb | Ab | Bb',
   lead:`G5:4 Bb5:3 D6:3 C6:4 A5:2 | _:4 F5:3 A5:3 C6:4 Bb5:2
         _:4 F5:3 Bb5:3 D6:4 C6:2  | _:6 Bb5:2 G5:4 .:4
         G5:4 Bb5:3 D6:3 C6:4 A5:2 | _:4 F5:3 C6:3 D6:4 Eb6:2
         _:4 C6:3 Ab5:3 Eb5:4 C5:2 | D5:4 F5:3 Bb5:3 D6:4 .:2`,
   second:`Eb4:3 Bb4:3 C5:2 Bb4:2 F4:2 G4:4 | C5:4 A4:6 F4:6 | D5:4 F4:6 Bb4:6 | Eb5:6 D5:2 C5:8
           Eb4:3 Bb4:3 C5:2 Bb4:2 F4:2 G4:4 | A4:4 C5:6 F5:6 | Eb5:4 C5:6 Ab4:6 | Bb4:4 D5:6 F5:6`,
   stack:'c!:4 c!:3 c!:3 c!:4 c!:2',
   bass:'.:1 1:1 8:1 1:1 .:1 1:1 8:1 1:1 .:1 1:1 8:1 1:1 .:1 8:1 5:1 8:1',
   arp:'8:1 .:1 12:1 8:1 .:1 10:1 14:1 .:1 8:1 .:1 12:1 8:1 .:1 14:1 12:1 10:1',
   liftoff:'x... .... .... .... | stop',
   kick:'x... x... x... x... *7 | x... x... x... x.x.',
   open:'..x. ..x. ..x. ..x.',
   hat:'xxox xxox xxox xxox',
   clap:'.... x... .... x... *3 | .... x... .... x..x | .... x... .... x... *3 | .... x... x.x. xxxx',
   snare:'.... x... .... x... *7 | .... x... x.x. xxXX',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | stop',
   spark:'8:1 .:1 12:1 .:1 10:1 .:1 14:1 .:1 12:1 .:1 10:1 .:1 8:1 .:1 10:1 .:1',
   shaker:'oxoX oxoX oxoX oxoX',
   zap:'rest | .... .... .... ..x. | rest | .... .... x..x ..x.',
   low:'x... ..x. ...x .... | x... ..x. ...x ..x.',
   high:'.... .... .... ..x. | .... .... .... x.x.'
  }
 }
}
