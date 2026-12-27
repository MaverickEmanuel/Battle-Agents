// Memory Leak: a house party in a drowned temple. The bass sways, bubbles play the congas, and a lyre counts in threes against the beat.
// In the middle nothing is ever freed: every bar keeps one drop more, until the sea is full. Then comes the wave, and on top of it the tune finds itself in E, a floor higher.
import {drum} from '../instruments.js'
import {SR} from '../synth.js'
const hz=n=>440*2**((n-69)/12)
// A whale, singing through the notes of path: [second, note]. It never jumps, it glides.
const whale=(seconds,path)=>function*(){
 const n=Math.round(SR*seconds),out=new Float32Array(n)
 let ph=0,k=0
 for(let i=0;i<n;i++){
  const t=i/SR,u=i/n
  if(path[k+2]&&t>=path[k+1][0])k++
  const [[t0,a],[t1,b]]=path.slice(k,k+2),x=Math.min(1,Math.max(0,(t-t0)/(t1-t0))),note=a+(b-a)*x*x*(3-2*x)
  ph+=hz(note+.22*Math.sin(27*t)*Math.min(1,t))/SR
  const w=6.283*ph
  out[i]=(Math.sin(w+.5*Math.sin(w*2)*(1-u))*.6+Math.sin(w*2)*.2+Math.sin(w*3.01)*.08)*Math.min(1,t/.35)*Math.min(1,(1-u)*3)**1.4*(.82+.18*Math.sin(19*t))
  if(!(i%4000))yield
 }
 return out
}
// Water: noise through a filter that opens or closes, in seconds and hertz. rise lets it come, or fall.
const water=(seconds,from,to,rise)=>function*(){
 const n=Math.round(SR*seconds),out=new Float32Array(n)
 let seed=7,a=0,b=0,c=0
 for(let i=0;i<n;i++){
  const u=i/n,x=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1
  if(!(i%32))c=1-Math.exp(-6.283*from*(to/from)**(rise?u*u:Math.sqrt(u))/SR)
  a+=(x-a)*c;b+=(a-b)*c
  out[i]=b*1.6*(rise?u**2.2*Math.min(1,(1-u)*30):Math.min(1,i/240)*(1-u)**2.4)*(.85+.15*Math.sin(5.1*i/SR))
  if(!(i%4000))yield
 }
 return out
}
export default {
 key:'Db major',bpm:122,swing:.16,room:1.7,echo:3,
 band:{
  round:{osc:[['sine',0,.75],['tri',0,.35],['saw',0,.14]],amp:[.004,.3,.6,.05],cut:[200,3,1300,.003,.1],q:1,drive:1.5,gate:.9},
  // A chord thrown into the echo: the filter shuts before anybody has seen it.
  dub:{osc:[['saw',-.07,.34],['saw',.08,.34],['pulse',0,.2,.3]],amp:[.003,.2,.08,.12],cut:[260,1.5,2700,.003,.07],q:1.7,gate:1},
  lyre:{osc:[['tri',0,.6],['pulse',0,.22,.2],['sine',12,.2]],fm:[3,1.2,.08],amp:[.002,.6,0,.2],cut:[400,3,3600,.001,.1],q:.9,gate:1},
  // Somebody out there, or only the water. She slides into her notes.
  siren:{osc:[['saw',-.05,.4],['saw',.06,.4],['tri',0,.4]],amp:[.035,.5,.86,.16],mouth:[[560,1.3,.6],[1080,2,.5],[2650,5,.14]],vib:[.011,5.1,.28],gate:.97},
  sonar:{osc:[['sine',0,.85],['sine',.03,.2]],amp:[.004,1.3,0,.5],gate:1},
  // Light from far above, moving with the tide.
  sea:{osc:[['saw',-.1,.46],['saw',.09,.46]],amp:[.3,1,.85,.5],cut:[340,1.5,950,.6,1.4],q:.8,vib:[.003,.5,0],gate:1,wide:.8},
  // Two basses that beat against each other, for when the pressure rises.
  hull:{osc:[['saw',-.14,.45],['saw',.14,.45],['pulse',-12,.25,.5]],amp:[.006,.4,.75,.06],cut:[200,2.6,1500,.01,.3],q:1.1,drive:2.6,gate:.9},
  pop:drum(.09,m=>{m.osc(0,.075,470,{to:1020,w:'sine',v:.8,curve:1.6});m.air(0,.004,3000,{v:.25})}),
  glug:drum(.17,m=>{m.osc(0,.085,170,{to:330,w:'sine',v:.85,curve:1.5});m.osc(.07,.09,230,{to:480,w:'sine',v:.5,curve:1.5})}),
  // The old one nearly sings the motif. The young one only knows the chord of G flat, so she may only call there.
  whale:whale(3.6,[[0,53],[.8,68],[1.4,68],[1.8,70],[2.3,68],[3,63],[3.6,65]]),
  calf:whale(2.7,[[0,66],[.6,78],[1,77],[1.5,73],[2.1,70],[2.7,66]]),
  swell:water(3.9,160,5200,true),
  breaker:water(3.4,7000,240,false)
 },
 form:'dive A leak wave ebb',
 lines:{
  bass:{play:'round',layer:'base',v:.36,low:'F1',duck:.35},
  dub:{play:'dub',layer:'base',v:.19,low:'C#4',echo:.42,wet:.3,pan:-.25},
  lyre:{play:'lyre',layer:'base',v:.3,low:'C#4',echo:.4,wet:.3,pan:.4},
  pad:{play:'sea',layer:'base',v:.075,low:'C#3',wet:.4,duck:.4},
  sonar:{play:'sonar',layer:'base',v:.13,echo:.4,wet:.6,pan:-.15},
  whale:{play:'whale',layer:'base',v:.3,wet:.7,pan:-.3},
  calf:{play:'calf',layer:'base',v:.2,wet:.8,pan:.4},
  swell:{play:'swell',layer:'base',v:.3},
  breaker:{play:'breaker',layer:'base',v:.26,wet:.2},
  kick:{play:'kick',layer:'base',v:.48},
  rim:{play:'rim',layer:'base',v:.26,wet:.3,pan:.3},
  hat:{play:'hat',layer:'base',v:.6,pan:-.3},
  pop:{play:'pop',layer:'base',v:.26,wet:.25,pan:-.4},
  glug:{play:'glug',layer:'base',v:.26,wet:.2,pan:.2},
  lead:{play:'siren',layer:'lead',v:.29,echo:.26,wet:.3},
  clap:{play:'clap',layer:'lead',v:.68,wet:.25},
  open:{play:'open',layer:'lead',v:.7},
  snare:{play:'snare',layer:'lead',v:.44,wet:.18},
  crash:{play:'crash',layer:'lead',v:.24,wet:.2},
  second:{play:'siren',layer:'heat',v:.23,echo:.2,wet:.3},
  hull:{play:'hull',layer:'heat',v:.3,low:'F1'},
  spark:{play:'lyre',layer:'heat',v:.24,low:'C#5',echo:.2,wet:.1},
  shaker:{play:'shaker',layer:'heat',v:1.2},
  high:{play:'high',layer:'heat',v:.3,wet:.12},
  mid:{play:'mid',layer:'heat',v:.34,wet:.12},
  low:{play:'low',layer:'heat',v:.34,wet:.12}
 },
 parts:{
  dive:{
   chords:'Fm7/Db | Dbadd9/Bb | Bbm7/Gb | Gb/Ab Ab7',
   breaker:'X... .... .... .... | rest *3',
   sonar:'Ab5:16 | rest | Ab5:16 | rest',
   bass:`1:2 .:1 1:1 .:2 3:1 1:2 .:1 1:1 .:1 8:2 5:1 3:1 *3 | 1:2 .:1 1:1 .:2 5:1 1:2 .:1 1:1 .:1 8:2 Bb1:1 C2:1`,
   dub:'.:3 c:2 .:1 c:2 .:2 c:2 .:1 c:2 .:1',
   lyre:'7:1 .:2 5:1 .:2 3:1 .:2 8:1 .:2 5:1 .:3',
   kick:'x... x... x... x... *3 | x... x... x... x..x',
   rim:'x..x ..x. ..x. x...',
   hat:'o.xo o.xo o.xo oxxo',
   pop:'..x. .x.. x..x .x.. | ..x. .x.. x.x. .xx.',
   glug:'.... .... .... ..x. | .... x... .... ....',
   lead:'.:2 Ab4:1 C5:3 Eb5:2 ~F5:6 .:2 | .:10 F5:1 Ab5:1 ~F5:4 | .:2 Ab4:1 Db5:3 F5:2 ~Ab5:6 .:2 | .:10 Gb5:1 Eb5:1 ~C5:4',
   second:'.:8 C5:4 Ab4:4 | .:10 Db5:1 F5:1 ~Db5:4 | .:8 F5:4 Db5:4 | .:10 Eb5:1 C5:1 ~Ab4:4',
   clap:'.... x... .... x...',
   open:'..x. ..x. ..x. ..x.',
   snare:'rest *3 | .... .... ..x. xxrX',
   crash:'x... .... .... .... | stop',
   hull:'1:2 .:1 1:1 .:2 3:1 1:2 .:1 1:1 .:1 8:2 5:1 3:1 *3 | 1:2 .:1 1:1 .:2 5:1 1:2 .:1 1:1 .:1 8:2 Bb1:1 C2:1',
   shaker:'oxXo oxXo oxXo oxXx',
   high:'.... ..x. .... .x.. | .... ..x. ..x. .xx.',
   mid:'.... ...x .... ..x.',
   low:'...x .... x... .... | ...x .... x... ...x'
  },
  A:{
   chords:'Fm7/Db | Dbadd9/Bb | Bbm7/Gb | Gb/Ab Ab7 | Fm7/Db | Dbadd9/Bb | Ebm7 | C#m7/A',
   lead:`.:2 Ab4:1 C5:3 Eb5:2 ~F5:6 .:2 | .:2 Eb5:1 Db5:3 C5:2 ~Bb4:6 .:2
         .:2 Ab4:1 Db5:3 F5:2 ~Ab5:6 .:2 | .:2 Gb5:1 F5:1 Db5:2 Eb5:2 ~C5:6 .:2
         .:2 Ab4:1 C5:3 Eb5:2 ~F5:3 Ab5:1 ~F5:2 .:2 | Eb5:3 Db5:3 Bb4:2 ~Ab4:4 .:4
         .:2 Bb4:1 Eb5:3 F5:2 ~Gb5:4 F5:2 Eb5:2 | ~E5:3 B4:3 C#5:2 E5:2 ~G#5:4 .:2`,
   second:`.:8 C5:4 Ab4:2 .:2 | .:8 F4:4 Ab4:2 .:2
           .:8 F5:4 Db5:2 .:2 | .:8 Eb4:4 Gb4:2 .:2
           .:8 C5:4 Ab4:2 .:2 | .:8 F4:4 Ab4:2 Bb4:2
           .:8 Bb4:4 Db5:2 Bb4:2 | ~B4:4 G#4:4 A4:2 ~C#5:4 .:2`,
   sonar:'rest *2 | Ab5:16 | rest *3 | Bb5:16 | rest',
   bass:`1:2 .:1 1:1 .:2 3:1 1:2 .:1 1:1 .:1 8:2 5:1 3:1 *3 | 1:2 .:1 1:1 .:2 5:1 1:2 .:1 1:1 .:1 8:2 Bb1:1 C2:1
         1:2 .:1 1:1 .:2 3:1 1:2 .:1 1:1 .:1 8:2 5:1 3:1 *2 | Eb2:2 .:1 Eb2:1 .:2 Bb1:1 Eb2:2 .:1 Eb2:1 .:1 Db2:2 C2:1 Bb1:1 | 1:2 .:1 1:1 .:2 3:1 1:2 .:1 1:1 .:1 8:2 5:1 3:1`,
   dub:'.:3 c:2 .:1 c:2 .:2 c:2 .:1 c:2 .:1',
   lyre:'7:1 .:2 5:1 .:2 3:1 .:2 8:1 .:2 5:1 .:3 *6 | Db5:1 .:2 Bb4:1 .:2 Gb4:1 .:2 Eb5:1 .:2 Bb4:1 .:3 | 7:1 .:2 5:1 .:2 3:1 .:2 8:1 .:2 5:1 .:3',
   pad:'rest *4 | c:16 *4',
   kick:'x... x... x... x... *3 | x... x... x... x..x',
   rim:'x..x ..x. ..x. x...',
   hat:'o.xo o.xo o.xo oxxo',
   pop:'..x. .x.. x..x .x.. | ..x. .x.. x.x. .xx.',
   glug:'.... .... .... ..x. | .... x... .... ....',
   clap:'.... x... .... x... *3 | .... x... .... x..x',
   open:'..x. ..x. ..x. ..x.',
   snare:'rest *3 | .... .... ...o .oo. | rest *3 | .... .... x.x. xxrX',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | stop',
   hull:`1:2 .:1 1:1 .:2 3:1 1:2 .:1 1:1 .:1 8:2 5:1 3:1 *3 | 1:2 .:1 1:1 .:2 5:1 1:2 .:1 1:1 .:1 8:2 Bb1:1 C2:1
         1:2 .:1 1:1 .:2 3:1 1:2 .:1 1:1 .:1 8:2 5:1 3:1 *2 | Eb2:2 .:1 Eb2:1 .:2 Bb1:1 Eb2:2 .:1 Eb2:1 .:1 Db2:2 C2:1 Bb1:1 | 1:2 .:1 1:1 .:2 3:1 1:2 .:1 1:1 .:1 8:2 5:1 3:1`,
   shaker:'oxXo oxXo oxXo oxXx',
   high:'.... ..x. .... .x.. | .... ..x. ..x. .xx.',
   mid:'.... ...x .... ..x.',
   low:'...x .... x... .... | ...x .... x... ...x'
  },
  leak:{
   chords:'Dbadd9/Bb *2 | Gbadd9 *2 | Ebm7 *2 | Gb/Ab | Ab7',
   whale:'x... .... .... .... | rest *3 | .... .... x... .... | rest *3',
   calf:'rest *2 | .... x... .... .... | rest *5',
   lyre:`.:3 F5:1 .:12 | .:3 F5:1 .:6 Ab5:1 .:5
         .:3 F5:1 .:2 Ab5:1 .:3 Bb4:1 .:5 | .:1 Db5:1 .:1 F5:1 .:2 Ab5:1 .:3 Bb4:1 .:2 F5:1 .:2
         .:1 Db5:1 .:1 Gb5:1 .:1 Eb5:1 Bb5:1 .:2 Gb5:1 Eb5:1 .:2 Bb4:1 .:1 Db5:1 | Eb5:1 Db5:1 .:1 Gb5:1 Eb5:1 .:1 Bb5:1 Gb5:1 .:1 Eb5:1 Db5:1 .:1 Bb4:1 Db5:1 Eb5:1 Gb5:1
         Ab4:1 Db5:1 Eb5:1 Gb5:1 Ab4:1 Db5:1 Eb5:1 Gb5:1 Bb4:1 Eb5:1 Gb5:1 Ab5:1 Bb4:1 Eb5:1 Gb5:1 Ab5:1
         C5:1/2 Eb5:1/2 Gb5:1/2 Ab5:1/2 C5:1/2 Eb5:1/2 Gb5:1/2 Ab5:1/2 Eb5:1/2 Gb5:1/2 Ab5:1/2 C6:1/2 Eb5:1/2 Gb5:1/2 Ab5:1/2 C6:1/2 Gb5:1/2 Ab5:1/2 C6:1/2 Eb6:1/2 Gb5:1/2 Ab5:1/2 C6:1/2 .:9/2`,
   sonar:'Ab5:16 | rest | Ab5:16 | rest | Bb5:16 | rest | Ab5:16 | .:14 Ab5:2',
   pad:'c:16 *7 | c:11 .:5',
   dub:'c:3 .:13 | rest | c:3 .:13 | rest | c:3 .:7 c:2 .:4 | c:3 .:7 c:2 .:4 | .:3 c:2 .:1 c:2 .:2 c:2 .:1 c:2 .:1 | c:2 c:2 c:2 c:2 c:1 c:1 c:1 .:5',
   bass:'1:14 .:2 | 1:8 3:4 5:4 | 1:14 .:2 | 1:8 3:4 5:4 | 1:6 1:4 1:6 | 1:6 1:4 Bb1:3 Db2:3 | Ab1:2 .:1 Ab1:1 .:2 Ab1:1 Ab1:2 .:1 Ab1:1 .:1 Ab2:2 Ab1:2 | Ab1:2 Ab1:2 Ab1:2 Ab1:2 Ab1:1 Ab1:1 Ab1:1 .:5',
   swell:'rest *6 | x... .... .... .... | rest',
   kick:'x... .... .... .... | rest | x... .... .... .... | x... .... .... ...x | x... .... x... .... | x... .... x... ...x | x... x... x... x... | x.x. x.x. xxx. ....',
   glug:'.... .... .... .x.. | .... ..x. .... .... | .... x... .... .x.. | .... ..x. ..x. .... | .... x... ..x. .x.. | ..x. ..x. ..x. .x.. | .x.x .x.. .x.x .x.. | rest',
   pop:'rest *2 | .... .... ..x. .... | .... .x.. ..x. .... | ..x. .x.. ..x. ...x | ..x. .x.x ..x. .x.x | .xx. .xx. .xx. .xx. | xxxx xxxx xxx. ....',
   hat:'rest *4 | o.x. o.x. o.x. o.x. *2 | o.xo o.xo o.xo oxxo | rest',
   lead:`Db5:6 Ab5:6 Bb5:4 | Ab5:4 Eb5:4 F5:6 .:2
         Gb4:6 Db5:6 Eb5:4 | Db5:4 Ab4:4 Bb4:6 .:2
         .:2 Bb4:1 Eb5:3 F5:2 ~Gb5:8 | .:2 Db5:1 Gb5:3 Ab5:2 ~Bb5:8
         .:2 Ab5:1 Gb5:3 Eb5:2 ~Db5:4 Eb5:2 Gb5:2 | Ab5:3 ~C6:8 .:5`,
   second:`F4:6 ~F5:6 Db5:4 | C5:4 Bb4:4 Ab4:6 .:2
           Bb4:12 ~Ab4:4 | Bb4:4 ~F4:4 ~Gb4:6 .:2
           .:8 Eb5:4 ~Db5:4 | .:8 Gb5:4 ~F5:4
           .:2 Eb5:1 Db5:3 Bb4:6 Bb4:2 Db5:2 | Eb5:3 ~Gb5:8 .:5`,
   clap:'rest *4 | .... x... .... x... *3 | x... x... x.x. ....',
   snare:'rest *6 | ..o. ..o. o.o. oooo | xxxx xxxx xXX. ....',
   open:'rest *4 | ..x. ..x. ..x. ..x. *3 | rest',
   crash:'x... .... .... .... | stop',
   hull:'1:16 | 1:14 .:2 | 1:16 | 1:14 .:2 | 1:6 1:4 1:6 | 1:6 1:4 Bb1:3 Db2:3 | Ab1:2 .:1 Ab1:1 .:2 Ab1:1 Ab1:2 .:1 Ab1:1 .:1 Ab2:2 Ab1:2 | Ab1:2 Ab1:2 Ab1:2 Ab1:2 Ab1:1 Ab1:1 Ab1:1 .:5',
   shaker:'..o. ..o. ..o. ..o. *2 | o.x. o.x. o.x. o.x. *2 | oxXo oxXo oxXo oxXx *3 | XxXx XxXx XxX. ....',
   low:'x... .... .... ..x. | .... ..x. x... .... | x... .... .... ..x. | .... ..x. x... ..x. | x..x .... x... ..x. | x..x .... x... ..xx | x..x ..x. x..x ..x. | x.x. x.x. xxx. ....',
   mid:'rest *2 | .... ..x. .... .... *2 | .... ..x. .... .x.. *2 | .... ..x. .x.. .x.x | .x.x .x.x xxx. ....',
   high:'rest *4 | .... ...x .... ...x *2 | .... .x.x .... x.x. | .... xxxx xxx. ....'
  },
  wave:{
   chords:'Fm7/Db | Dbadd9/Bb | Bbm7/Gb | Gb/Ab Ab7 | G#m7/E | Eadd9/C# | C#m7/A | A/B B7',
   breaker:'X... .... .... .... | rest *3 | X... .... .... .... | rest *3',
   lead:`.:2 Ab4:1 C5:3 Eb5:2 ~F5:3 Ab5:1 ~F5:2 Eb5:1 C5:1 | Eb5:3 Db5:3 Bb4:2 ~Ab4:3 Bb4:1 Db5:2 .:2
         .:2 Ab4:1 Db5:3 F5:2 ~Ab5:4 Bb5:1 ~Ab5:3 | .:2 Gb5:1 F5:1 Db5:2 Eb5:2 ~C5:5 Eb5:1 F5:1 Gb5:1
         ~G#5:2 B4:2 D#5:3 F#5:1 ~G#5:3 B5:1 ~G#5:2 F#5:1 D#5:1 | F#5:3 E5:3 C#5:2 ~B4:3 C#5:1 E5:2 .:2
         .:2 B4:1 E5:3 G#5:2 ~B5:4 C#6:1 ~B5:3 | .:2 A5:1 G#5:1 E5:2 F#5:2 ~D#5:6 .:2`,
   second:`.:8 C5:4 Ab4:2 .:2 | .:8 F4:4 F4:2 F4:2
           .:8 F5:4 Db5:4 | .:8 Eb4:5 Gb4:1 Ab4:1 Bb4:1
           ~B4:4 .:4 D#5:4 B4:2 .:2 | .:8 G#4:4 G#4:2 G#4:2
           .:8 G#5:4 E5:4 | .:8 F#4:4 A4:2 .:2`,
   sonar:'rest *2 | Ab5:16 | rest *3 | G#5:16 | rest',
   bass:`1:2 .:1 1:1 .:1 1:1 3:1 1:2 .:1 1:1 1:1 8:2 5:1 3:1 *3 | 1:2 .:1 1:1 .:1 1:1 5:1 1:2 .:1 1:1 1:1 8:2 Bb1:1 C2:1
         1:2 .:1 1:1 .:1 1:1 3:1 1:2 .:1 1:1 1:1 8:2 5:1 3:1 *3 | 1:2 .:1 1:1 .:1 1:1 5:1 1:2 .:1 1:1 1:1 8:2 1:1 1:1`,
   dub:'.:3 c:2 .:1 c:2 .:2 c:2 .:1 c:2 .:1',
   lyre:'1:1 5:1 7:1 3:1 5:1 8:1 7:1 5:1 10:1 7:1 5:1 8:1 5:1 3:1 7:1 5:1',
   pad:'c:16',
   kick:'x... x... x... x... | x... x... x... x..x',
   rim:'x..x ..x. ..x. x...',
   hat:'oxXo oxXo oxXo oxXx',
   pop:'..x. .x.. x..x .x.. | ..x. .x.. x.x. .xx.',
   glug:'.... .... .... ..x. | .... x... .... ....',
   clap:'.... x... .... x... | .... x... .... x..x',
   open:'..x. ..x. ..x. ..x.',
   snare:'.... o..o .... o... | .... o..o .o.. o.oo | .... o..o .... o... | .... o... x.x. xxrX | .... o..o .... o... | .... o..o .o.. o.oo | .... o..o .... o... | .... o... x.x. xxrX',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | rest *3',
   hull:`1:2 .:1 1:1 .:1 1:1 3:1 1:2 .:1 1:1 1:1 8:2 5:1 3:1 *3 | 1:2 .:1 1:1 .:1 1:1 5:1 1:2 .:1 1:1 1:1 8:2 Bb1:1 C2:1
         1:2 .:1 1:1 .:1 1:1 3:1 1:2 .:1 1:1 1:1 8:2 5:1 3:1 *3 | 1:2 .:1 1:1 .:1 1:1 5:1 1:2 .:1 1:1 1:1 8:2 1:1 1:1`,
   spark:'1:1 3:1 5:1 7:1 5:1 3:1 5:1 7:1 8:1 7:1 5:1 3:1 5:1 7:1 5:1 3:1',
   shaker:'oxXo oxXo oxXo oxXx',
   high:'.... ..x. .... .x.. | .... ..x. ..x. .xx.',
   mid:'.... ...x .... ..x. | ..x. ...x .... ..x.',
   low:'...x .... x... .... | ...x .... x... ...x'
  },
  ebb:{
   chords:'C#m7/A *2 | Gb/Ab Ab7 *2',
   lead:`A4:3 E5:3 F#5:2 E5:2 B4:2 C#5:4 | _:4 .:4 G#4:2 B4:2 C#5:2 E5:2
         Ab4:3 Eb5:3 F5:2 Eb5:2 Bb4:2 C5:4 | _:4 .:12`,
   lyre:`A4:3 E5:3 F#5:2 E5:2 B4:2 C#5:4 | .:6 E5:1 .:1 B4:1 .:1 G#4:1 .:5
         Ab4:3 Eb5:3 F5:2 Eb5:2 Bb4:2 C5:4 | .:4 Gb5:1 Eb5:1 C5:1 Ab4:1 .:8`,
   second:`E4:6 ~F#4:2 G#4:8 | .:8 E4:4 G#4:4
           Eb4:6 ~F4:2 Gb4:8 | _:4 .:12`,
   sonar:'rest | Ab5:16 | rest | .:8 Ab5:8',
   bass:`1:2 .:1 1:1 .:2 3:1 1:2 .:1 1:1 .:1 8:2 5:1 3:1 *2 | 1:2 .:1 1:1 .:2 5:1 1:2 .:1 1:1 .:1 8:2 5:1 3:1 | 1:2 .:1 1:1 1:1 .:11`,
   dub:'.:3 c:2 .:1 c:2 .:2 c:2 .:1 c:2 .:1 *3 | .:3 c:1 c:1 .:11',
   pad:'c:16 *3 | c:6 .:10',
   kick:'x... x... x... x... *3 | x..x x... .... ....',
   rim:'x..x ..x. ..x. x... *3 | x..x x... .... ....',
   hat:'o.xo o.xo o.xo oxxo *3 | o.xo .... .... ....',
   pop:'..x. .x.. x..x .x.. | ..x. .x.. x.x. .xx. | ..x. .x.. x..x .x.. | .... .... ..x. .xrx',
   glug:'.... .... .... ..x. | .... x... .... .... | .... .... .... ..x. | .... .... x... x...',
   clap:'.... x... .... x... *3 | x..x x... .... ....',
   open:'..x. ..x. ..x. ..x. *3 | rest',
   snare:'rest *2 | .... .... ..x. xxrX | x..x X... .... ..rX',
   crash:'x... .... .... .... | rest *3',
   hull:`1:2 .:1 1:1 .:2 3:1 1:2 .:1 1:1 .:1 8:2 5:1 3:1 *2 | 1:2 .:1 1:1 .:2 5:1 1:2 .:1 1:1 .:1 8:2 5:1 3:1 | 1:2 .:1 1:1 1:1 .:11`,
   shaker:'oxXo oxXo oxXo oxXx *3 | oxXo .... .... ....',
   high:'.... ..x. .... .x.. | .... ..x. ..x. .xx. | .... ..x. .... .x.. | .... .... x.x. ....',
   mid:'.... ...x .... ..x. *3 | .... .... ...x .x..',
   low:'...x .... x... .... | ...x .... x... ...x | ...x .... x... .... | x..x x... .... x.xx'
  }
 }
}
