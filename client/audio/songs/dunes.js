// Legacy Code: a market in the shade of a machine that nobody dares to touch. An oud and a darbuka play the saidi, the rhythm of the stick fighters of Upper Egypt, over the long bass of trap.
// The scale is hijaz on F#, and the middle turns to nahawand on B, as a maqam would. Then the giant wakes, and the motif is the first thing it remembers.
import {drum} from '../instruments.js'
import {SR} from '../synth.js'
// Rust: something heavy that sticks and slips, faster and faster, and iron that rings with every slip.
function*groan(){
 const n=Math.round(SR*2.5),out=new Float32Array(n),iron=[[92.5,40,.4],[185,40,.45],[277.2,36,.5],[392,32,.5],[740,28,.5],[1175,26,.4],[1976,22,.28]].map(([f,q,v])=>({f,q,v,a:0,c:0}))
 let ph=0,seed=4711,push=0
 for(let i=0;i<n;i++){
  const u=i/n,t=i/SR
  if((ph+=(16+62*Math.sin(Math.PI*u**.8)**2)*(1+push*.35)/SR)>=1){ph-=1;push=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1}
  const x=Math.exp(-ph*9)*(1+push*.4),bend=1-.15*u*u+.06*Math.sin(Math.PI*u)+.006*Math.sin(31*t)
  let sum=0
  for(const s of iron){
   const g=Math.tan(Math.PI*s.f*bend/SR),k=1/s.q,h=(x-(g+k)*s.a-s.c)/(1+g*(g+k)),b=g*h+s.a,l=g*b+s.c
   s.a=g*h+b;s.c=g*b+l;sum+=b*s.v
  }
  out[i]=Math.tanh(sum*2.2)*Math.min(1,t/.12)*Math.min(1,(1-u)*4)**1.5
  if(!(i%6000))yield
 }
 return out
}
export default {
 key:'F# hijaz',bpm:105,room:1.1,echo:3,
 band:{
  // The long drum of trap, with enough edge for a small loudspeaker.
  sub:{osc:[['sine',0,.85],['saw',0,.3],['tri',0,.2]],amp:[.003,1.5,.42,.05],cut:[220,3.4,1700,.002,.08],q:.8,drive:2,gate:.96},
  // Pairs of strings over a round belly: dark, dry, and quick to go.
  oud:{osc:[['pulse',0,.4,.32],['pulse',.1,.34,.24],['tri',0,.45]],amp:[.002,.42,.03,.06],cut:[240,2.4,3300,.001,.045],q:1.2,vib:[.007,5.6,.12],gate:.98},
  // A reed that was made for the open air, kept at some distance here.
  reed:{osc:[['saw',0,.45],['pulse',.04,.4,.22,.04],['tri',-12,.2]],amp:[.014,.3,.78,.06],mouth:[[620,1.3,.6],[1250,2,.5],[2500,4,.16]],vib:[.012,6,.16],drive:1.5,gate:.94},
  strings:{osc:[['saw',-.09,.42],['saw',.09,.42],['tri',0,.2]],amp:[.05,.5,.85,.12],cut:[420,2.4,1500,.04,.6],q:.7,vib:[.008,5.4,.18],gate:.97},
  // The voice of the giant: iron pipes that have not been used for a thousand years.
  giant:{osc:[['saw',-.07,.45],['saw',.07,.45],['pulse',-12,.4,.4]],amp:[.05,.6,.85,.2],mouth:[[300,1.2,.7],[720,2,.5],[1900,4,.18]],vib:[.006,4.2,.35],drive:3,gate:.96},
  groan,
  stomp:drum(1,m=>m.thump(0,.95,104,{to:37,drop:8,v:1}),m=>{m.air(0,.4,320,{to:120,v:.8,type:'lp',q:.8});m.air(.03,.5,2600,{to:900,v:.1})}),
  // The darbuka: dum in the middle, tek on the edge, ka with the other hand.
  dum:drum(.34,m=>{m.thump(0,.32,190,{to:92,drop:26,v:.95});m.osc(0,.12,176,{w:'sine',v:.25});m.air(0,.012,900,{v:.4})}),
  tek:drum(.12,m=>{m.osc(0,.1,1040,{to:985,w:'sine',v:.5});m.osc(0,.05,1730,{w:'tri',v:.3});m.air(0,.03,4200,{v:.5,q:.8})}),
  ka:drum(.09,m=>{m.osc(0,.06,760,{to:720,w:'sine',v:.4});m.air(0,.035,3000,{v:.5,q:.8})}),
  jingle:drum(.13,m=>m.air(0,.12,7600,{v:.45,type:'hp',q:1.4}),...[3310,4170,5230].map(f=>m=>m.osc(0,.11,f,{w:'sine',v:.1}))),
  // Six hats in the time of two steps.
  zip:drum(.3,...[0,1,2,3,4,5].map(k=>m=>m.air(k*.0476,.04,9800-500*k,{v:.3+.05*k,type:'hp',q:.8})))
 },
 form:'dig A caravan wake run',
 lines:{
  bass:{play:'sub',layer:'base',v:.36,low:'E1',duck:.2},
  oud:{play:'oud',layer:'base',v:.5,low:'E3',echo:.14,wet:.18,pan:-.25},
  strings:{play:'strings',layer:'base',v:.11,low:'F#3',wet:.4},
  giant:{play:'giant',layer:'base',v:.24,wet:.4},
  groan:{play:'groan',layer:'base',v:.26,wet:.3},
  kick:{play:'kick',layer:'base',v:.46},
  dum:{play:'dum',layer:'base',v:.36,pan:.2,wet:.06},
  tek:{play:'tek',layer:'base',v:.42,pan:.3,wet:.14},
  ka:{play:'ka',layer:'base',v:.4,pan:.1,wet:.1},
  hat:{play:'hat',layer:'base',v:.5,pan:-.35},
  lead:{play:'reed',layer:'lead',v:.32,echo:.22,wet:.22},
  fast:{play:'hat',layer:'lead',v:.8},
  zip:{play:'zip',layer:'lead',v:.8},
  clap:{play:'clap',layer:'lead',v:.62,wet:.2},
  snare:{play:'snare',layer:'lead',v:.56,wet:.14},
  crash:{play:'crash',layer:'lead',v:.24,wet:.15},
  second:{play:'strings',layer:'heat',v:.4,wet:.25},
  horn:{play:'giant',layer:'heat',v:.26,low:'E2',wet:.2},
  roar:{play:'groan',layer:'heat',v:.24,wet:.3},
  jingle:{play:'jingle',layer:'heat',v:.62},
  stomp:{play:'stomp',layer:'heat',v:.36,wet:.2},
  frame:{play:'mid',layer:'heat',v:.34,wet:.1},
  slap:{play:'tek',layer:'heat',v:.42,wet:.1}
 },
 parts:{
  dig:{
   chords:'F# Bm/F# | F# *2 | G F#',
   oud:`C#4:3 D4:3 C#4:2 B3:1 A#3:1 B3:1 B3:1/2 B3:1/2 B3:1/2 B3:1/2 B3:1/2 B3:1/2 B3:2
        A#3:3 B3:3 A#3:2 G3:1 F#3:1 F#3:1/2 F#3:1/2 F#3:1/2 F#3:1/2 F#3:2 .:2
        C#4:3 D4:3 C#4:2 E4:1 ~F#4:3 F#4:1/2 F#4:1/2 F#4:1/2 F#4:1/2 F#4:2
        E4:2 D4:1 C#4:2 B3:1 A#3:2 G3:1 F#3:1/2 F#3:1/2 F#3:1/2 F#3:1/2 F#3:3 .:2`,
   lead:`.:10 F#5:1 G5:1 F#5:4 | .:10 C#5:1 D5:1 C#5:4 | C#5:3 D5:3 C#5:2 E5:1 ~F#5:7 | E5:2 D5:1 C#5:2 B4:1 A#4:2 G4:1 F#4:5 .:2`,
   bass:`F#1:6 F#1:4 B1:4 ~F#1:2 | F#1:6 F#1:6 .:1 G1:1 ~F#1:2
         F#1:6 F#1:4 A#1:2 B1:2 C#2:2 | G1:6 G1:2 F#1:5 .:1 F#1:2`,
   kick:'x... ..x. ..x. .... | x... ..x. .... .x.. | x... ..x. ..x. .... | x... ..x. x... ..x.',
   dum:'X... ..x. X... ....',
   tek:'..x. .... .... X...',
   ka:'...o .o.. ..o. ..oo',
   hat:'x.o. x.o. x.o. x.oo',
   clap:'.... .... X... ....',
   snare:'.... .... X... .... | .... .... X... ...o | .... .... X... .... | .... .... X.x. xxrX',
   fast:'x.xx x.xx x.xx xrxx | x.xx xxrr x.xx x.xr',
   zip:'rest | .... .... .... ..x. | rest *2',
   crash:'x... .... .... .... | stop',
   horn:'1:3 .:3 1:2 .:8 | 1:3 .:3 1:2 .:4 1:1 .:1 1:2 | 1:3 .:3 1:2 .:8 | 1:3 .:3 1:2 1:4 .:4',
   jingle:'XoxoXoxo XoxoXoxx',
   stomp:'X... .... .... .... | rest',
   frame:'.... .... .... ..xx | .... .... ..x. xx.x',
   slap:'.... ..xx .... .... | .... ...x .... rrx.',
   second:'C#5:2 D5:1/2 C#5:1/2 D5:3 C#5:2 B4:1 A#4:1 B4:6 | A#4:2 B4:1/2 A#4:1/2 B4:3 A#4:2 G4:1 F#4:5 .:2 | C#4:2 D4:1/2 C#4:1/2 D4:3 C#4:2 E4:1 ~F#4:7 | E4:2 D4:1 C#4:2 B3:1 A#3:1 B3:1/2 A#3:1/2 G3:1 F#3:5 .:2'
  },
  A:{
   chords:'F# Bm/F# | F# *2 | G F# | Bm | D | G | G F#',
   lead:`C#5:3 D5:3 C#5:2 B4:1 A#4:1 B4:6 | A#4:3 B4:3 A#4:2 G4:1 F#4:5 .:2
         C#5:3 D5:3 C#5:2 E5:1 ~F#5:7 | E5:2 D5:1 C#5:2 B4:1 A#4:2 G4:1 F#4:5 .:2
         B4:3 D5:3 F#5:2 E5:1 D5:1 B4:4 .:2 | D5:3 F#5:3 A5:2 G5:1 F#5:1 A5:6
         G5:3 F#5:1 E5:2 D5:2 E5:1 D5:1 B4:2 G4:4 | B4:2 A#4:1 G4:3 A#4:2 F#4:6 .:2`,
   second:`C#4:2 D4:1/2 C#4:1/2 D4:3 C#4:2 B3:1/2 C#4:1/2 B3:1/2 A#3:1/2 B3:6 | A#3:2 B3:1/2 A#3:1/2 B3:3 A#3:2 G3:1 F#3:5 .:2
           C#4:2 D4:1/2 C#4:1/2 D4:3 C#4:2 E4:1 ~F#4:7 | E4:2 D4:1 C#4:2 B3:1 A#3:1 B3:1/2 A#3:1/2 G3:1 F#3:5 .:2
           B3:3 D4:3 F#4:1 G4:1/2 F#4:1/2 E4:1 D4:1 B3:4 .:2 | D4:3 F#4:3 A4:1 B4:1/2 A4:1/2 G4:1 F#4:1 A4:6
           G4:3 F#4:1 E4:1 F#4:1/2 E4:1/2 D4:2 E4:1 D4:1 B3:2 G3:4 | B3:2 A#3:1 G3:3 A#3:1 G3:1 F#3:6 .:2`,
   oud:`F#3:1 F#3:1/2 F#3:1/2 .:2 G3:1 F#3:1 .:4 A#3:1 B3:1 C#4:1 B3:1 A#3:1 G3:1
        F#3:1 F#3:1/2 F#3:1/2 .:2 G3:1 F#3:1 .:2 C#4:1/2 C#4:1/2 C#4:1/2 C#4:1/2 B3:1 A#3:1 G3:1 A#3:1 F#3:2
        F#3:1 F#3:1/2 F#3:1/2 .:2 G3:1 F#3:1 .:3 C#4:1 D4:1 C#4:1 B3:1 A#3:1 B3:1 C#4:1
        G3:1 G3:1/2 G3:1/2 .:2 B3:1 G3:1 .:2 F#3:1/2 F#3:1/2 F#3:1/2 F#3:1/2 G3:1 A#3:1 G3:1 F#3:1 .:2
        B3:1 B3:1/2 B3:1/2 .:2 C#4:1 B3:1 .:3 F#4:1 E4:1 D4:1 C#4:1 D4:1 B3:2
        D4:1 D4:1/2 D4:1/2 .:2 E4:1 D4:1 .:2 A3:1/2 A3:1/2 A3:1/2 A3:1/2 D4:1 E4:1 F#4:1 E4:1 D4:2
        G3:1 G3:1/2 G3:1/2 .:2 A3:1 G3:1 .:3 B3:1 C#4:1 D4:1 E4:1 D4:1 B3:2
        G3:1 G3:1/2 G3:1/2 .:2 B3:1 G3:1 F#3:1/2 F#3:1/2 F#3:1/2 F#3:1/2 F#3:1/2 F#3:1/2 F#3:1/2 F#3:1/2 G3:1 A#3:1 C#4:1 A#3:1 F#3:2`,
   bass:`F#1:6 F#1:4 B1:4 ~F#1:2 | F#1:6 F#1:5 .:1 G1:2 ~F#1:2
         F#1:6 F#1:4 A#1:2 B1:2 C#2:2 | G1:6 G1:2 F#1:5 .:1 F#1:2
         B1:6 B1:4 F#1:4 ~A1:2 | D2:6 D2:4 A1:4 ~F#1:2
         G1:6 G1:4 B1:2 A1:2 G1:2 | G1:6 G1:2 F#1:6 .:2`,
   kick:'x... ..x. ..x. .... | x... ..x. .... .x.. | x... ..x. ..x. .... | x... ..x. x... ..x. | x... ..x. ..x. .... | x... ..x. ..x. ...x | x... ..x. ..x. .... | x... ..x. x... ....',
   dum:'X... ..x. X... ....',
   tek:'..x. .... .... X...',
   ka:'...o .o.. ..o. ..oo | ...o .o.. ..oo .o.r',
   hat:'x.o. x.o. x.o. x.oo',
   clap:'.... .... X... ....',
   snare:'.... .... X... .... | .... .... X... ...o | .... .... X... .... | .... .... X... ..xx | .... .... X... .... | .... .... X... ...o | .... .... X... .... | .... .... X.x. xxrX',
   fast:'x.xx x.xx x.xx xrxx | x.xx xxrr x.xx .... | x.xx x.xx xrxx x.xx | x.xx xxxx x.rr xxxr',
   zip:'rest | .... .... .... x.x. | rest *2',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | stop',
   horn:'1:3 .:3 1:2 .:8 | 1:3 .:3 1:2 .:4 1:1 .:1 1:2',
   jingle:'XoxoXoxo XoxoXoxx',
   stomp:'X... .... .... .... | rest',
   frame:'.... .... .... ..xx | .... .... ..x. xx.x',
   slap:'.... ..xx .... .... | .... ...x .... rrx.'
  },
  caravan:{
   chords:'Bm | G | Em | F#7',
   lead:`B4:3 F#5:3 G5:2 F#5:2 C#5:2 D5:4 | _:4 B4:1 C#5:1 D5:1 E5:1 F#5:3 ~G5:5
         E5:3 B5:3 C#6:2 B5:2 F#5:2 G5:4 | ~F#5:3 E5:1 F#5:1 G5:1 F#5:2 A#5:7 .:1`,
   second:`D5:6 ~C#5:2 B4:4 F#4:4 | G4:6 ~A4:2 B4:6 .:2
           G4:6 ~F#4:2 E4:4 B4:4 | A#4:6 ~B4:2 C#5:7 .:1`,
   oud:`B3:1 B3:1/2 B3:1/2 D4:1 F#4:1/2 F#4:1/2 E4:1 D4:1 B3:2 F#3:1 F#3:1/2 F#3:1/2 B3:1 D4:1 C#4:1 B3:1 F#3:2
        G3:1 G3:1/2 G3:1/2 B3:1 D4:1/2 D4:1/2 C#4:1 B3:1 G3:2 D4:1 D4:1/2 D4:1/2 B3:1 D4:1 E4:1 D4:1 B3:2
        E4:1 E4:1/2 E4:1/2 G4:1 B4:1/2 B4:1/2 A4:1 G4:1 E4:2 B3:1 B3:1/2 B3:1/2 E4:1 G4:1 F#4:1 E4:1 B3:2
        F#3:1 F#3:1/2 F#3:1/2 A#3:1 C#4:1/2 C#4:1/2 B3:1 A#3:1 F#3:2 C#4:1/2 C#4:1/2 C#4:1/2 C#4:1/2 E4:1/2 E4:1/2 E4:1/2 E4:1/2 F#4:3 .:1`,
   strings:'c:16 *3 | c:15 .:1',
   bass:'1:3 1:3 1:2 1:3 5:3 ~8:2 *3 | F#1:3 F#1:3 F#1:2 A#1:3 C#2:4 .:1',
   kick:'x..x ..x. x..x ....',
   dum:'X... .... X... .... | X... .... X... ..x.',
   tek:'...x ..x. ...x ..x.',
   ka:'.oo. oo.o .oo. oo.o',
   hat:'x.x. x.x. x.x. x.x.',
   clap:'.... X... .... X... *3 | .... X... X.X. X...',
   snare:'.... X... .... X... | .... X... .o.. X..o | .... X... .... X... | .... X... X.X. X.rX',
   fast:'x.xx x.xx x.xx x.xx | x.xx x.xx x.xx xrxr',
   crash:'x... .... .... .... | stop',
   jingle:'X.xXx.xX x.xXx.xX',
   frame:'x..x ..x. x..x ..xx',
   slap:'rest | .... .... .... .rrx',
   horn:'1:8 .:8'
  },
  wake:{
   chords:'Bm *2 | C7 | F#',
   giant:'.:4 B1:12 | F#2:8 G2:3 F#2:5 | C#2:2 ~D2:2 C2:8 E2:4 | C#2:4 F#2:9 .:3',
   groan:'X... .... .... .... | rest | X... .... .... .... | rest',
   bass:'B1:14 .:2 | B1:8 .:8 | C2:12 G1:4 | F#1:8 F#1:2 F#1:2 F#1:2 .:2',
   kick:'X... .... .... .... | X... .... X... .... | X... .... X... .... | X... x... x.x. x...',
   dum:'rest *2 | .... .... .... ..xx | X... X... X.X. X...',
   tek:'.... .... .... .... | .... x... .... x... | .... x... .... x... | ..x. ..x. .x.x .x..',
   ka:'rest | .... ..o. .... ..o. | .... ..oo .... ..oo | .o.o .o.o .... ....',
   hat:'rest | x... x... x... x... | x.x. x.x. x.x. x.x. | xxxx xxxx xxxx x...',
   strings:'rest *2 | c:16 | c:13 .:3',
   oud:'rest *3 | F#3:1/2 F#3:1/2 F#3:1/2 F#3:1/2 G3:1/2 G3:1/2 G3:1/2 G3:1/2 A#3:1/2 A#3:1/2 A#3:1/2 A#3:1/2 C#4:1/2 C#4:1/2 C#4:1/2 C#4:1/2 E4:1/2 E4:1/2 E4:1/2 E4:1/2 F#4:3 .:3',
   lead:'rest | .:4 F#4:4 B4:4 D5:4 | E5:4 ~G5:4 A#5:4 ~G5:4 | F#5:13 .:3',
   second:'rest | .:4 D4:4 F#4:4 B4:4 | C5:8 E5:8 | A#4:13 .:3',
   clap:'rest | .... .... X... .... | .... .... X... .... | X... X... X.X. X...',
   snare:'rest | .... .... X... .... | .... .... X... .... | x.x. x.x. xxxx X...',
   fast:'rest | rest | x.xx x.xx x.xx x.xr | rrrr rrrr rrrr x...',
   zip:'rest *2 | .... ..x. .... .... | rest',
   crash:'x... .... .... .... | rest | x... .... .... .... | rest',
   horn:'B2:14 .:2 | .:4 B2:12 | C2:12 E2:4 | F#2:13 .:3',
   roar:'.... x... .... .... | rest | .... x... .... .... | rest',
   stomp:'X... .... .... .... | X... .... X... .... | X... .... X... .... | X... x... x.x. x...',
   frame:'rest *3 | xxxx xxxx xxxx x...',
   slap:'rest *3 | .x.x .x.x .x.x ....',
   jingle:'rest | x... x... x... x... | XoxoXoxo XoxoXoxx | XxxxXxxx XxxxX...'
  },
  run:{
   chords:'F# Bm/F# | F# *2 | G F# | Bm | D | Em7 | C7 F#',
   lead:`C#5:3 D5:3 C#5:2 B4:1 A#4:1 B4:2 C#5:1 D5:1 E5:2 | A#4:3 B4:3 A#4:2 G4:1 F#4:3 C#5:1 B4:1 A#4:1 B4:1
         C#5:3 D5:3 C#5:2 E5:1 ~F#5:7 | G5:2 F#5:1 E5:2 D5:1 C#5:2 B4:1 A#4:1 G4:1 F#4:3 .:2
         B4:3 D5:3 F#5:2 E5:1 D5:1 F#5:6 | D5:3 F#5:3 A5:2 G5:1 F#5:1 A5:6
         B5:4 A5:2 G5:2 F#5:2 E5:2 D5:4 | C5:2 E5:2 G5:2 E5:1 C5:1 C#5:1 A#4:1 G4:1 A#4:1 F#4:2 .:2`,
   second:`C#4:2 D4:1/2 C#4:1/2 D4:3 C#4:2 B3:1/2 C#4:1/2 B3:1/2 A#3:1/2 B3:2 C#4:1 D4:1 E4:2 | A#3:2 B3:1/2 A#3:1/2 B3:3 A#3:2 G3:1 F#3:3 C#4:1 B3:1 A#3:1 B3:1
           C#4:2 D4:1/2 C#4:1/2 D4:3 C#4:2 E4:1 ~F#4:7 | G4:2 F#4:1 E4:2 D4:1 C#4:2 B3:1 A#3:1 G3:1 F#3:3 .:2
           B3:3 D4:3 F#4:1 G4:1/2 F#4:1/2 E4:1 D4:1 F#4:6 | D4:3 F#4:3 A4:1 B4:1/2 A4:1/2 G4:1 F#4:1 A4:6
           B4:4 A4:1 B4:1/2 A4:1/2 G4:2 F#4:2 E4:2 D4:4 | C4:2 E4:2 G4:2 E4:1 C4:1 C#4:1 A#3:1 G3:1 A#3:1 F#3:2 .:2`,
   oud:`F#3:1/2 F#3:1/2 F#3:1/2 F#3:1/2 .:2 G3:1 F#3:1 .:4 A#3:1 B3:1 C#4:1 B3:1 A#3:1 G3:1
        F#3:1/2 F#3:1/2 F#3:1/2 F#3:1/2 .:2 G3:1 F#3:1 .:2 C#4:1/2 C#4:1/2 C#4:1/2 C#4:1/2 B3:1 A#3:1 G3:1 A#3:1 F#3:2
        F#3:1/2 F#3:1/2 F#3:1/2 F#3:1/2 .:2 G3:1 F#3:1 .:3 C#4:1 D4:1 C#4:1 B3:1 A#3:1 B3:1 C#4:1
        G3:1/2 G3:1/2 G3:1/2 G3:1/2 .:2 B3:1 G3:1 .:2 F#3:1/2 F#3:1/2 F#3:1/2 F#3:1/2 G3:1 A#3:1 G3:1 F#3:1 .:2
        B3:1 B3:1/2 B3:1/2 F#4:1 B3:1/2 B3:1/2 E4:1 B3:1/2 B3:1/2 D4:1 B3:1/2 B3:1/2 C#4:1 B3:1/2 B3:1/2 D4:1 B3:1/2 B3:1/2 C#4:1 B3:1/2 B3:1/2 F#3:2
        D4:1 D4:1/2 D4:1/2 A4:1 D4:1/2 D4:1/2 G4:1 D4:1/2 D4:1/2 F#4:1 D4:1/2 D4:1/2 E4:1 D4:1/2 D4:1/2 F#4:1 D4:1/2 D4:1/2 E4:1 D4:1/2 D4:1/2 A3:2
        E4:1 E4:1/2 E4:1/2 B4:1 E4:1/2 E4:1/2 A4:1 E4:1/2 E4:1/2 G4:1 E4:1/2 E4:1/2 F#4:1 E4:1/2 E4:1/2 G4:1 E4:1/2 E4:1/2 F#4:1 E4:1/2 E4:1/2 B3:2
        C4:2 E4:2 G4:2 E4:1 C4:1 C#4:1 A#3:1 G3:1 A#3:1 F#3:2 .:2`,
   bass:`F#1:6 F#1:4 B1:4 ~F#1:2 | F#1:6 F#1:5 .:1 G1:2 ~F#1:2
         F#1:6 F#1:4 A#1:2 B1:2 C#2:2 | G1:6 G1:2 F#1:5 .:1 F#1:2
         B1:3 B1:3 B1:2 B1:3 F#1:3 A1:2 | D2:3 D2:3 D2:2 D2:3 A1:3 F#1:2
         E1:3 E1:3 E1:2 E1:3 G1:3 B1:2 | C2:4 C2:2 G1:2 F#1:6 .:2`,
   kick:'x... ..x. ..x. .... | x... ..x. .... .x.. | x... ..x. ..x. .... | x... ..x. x... ..x. | x..x ..x. x..x ..x. *3 | x... ..x. x... x...',
   dum:'X... ..x. X... .... *4 | X... X... X... X... *3 | X... ..x. X... X...',
   tek:'..x. .... .... X... *4 | .... ..X. .... ..X. *3 | ..x. x... .xx. x...',
   ka:'...o .o.. ..o. ..oo | ...o .o.. ..oo .o.r | ...o .o.. ..o. ..oo | ...o .o.. ..oo .o.r | .oox oo.o .oox oo.o *3 | rest',
   hat:'x.o. x.o. x.o. x.oo *4 | x.x. x.x. x.x. x.x. *3 | x.x. x.x. x.x. x...',
   clap:'.... .... X... .... *4 | .... X... .... X... *3 | .... X... X... X...',
   snare:'.... .... X... .... | .... .... X... ...o | .... .... X... .... | .... .... X.x. xxrX | .... X..o .o.. X... | .... X..o .o.. X..o | .... X..o .o.. X.xx | X... X.xx X.xx X...',
   fast:'x.xx x.xx x.xx xrxx | x.xx xxrr x.xx .... | x.xx x.xx xrxx x.xx | x.xx xxxx x.rr xxxr | xxxx xxxx xxxx xxxx | xxxx xxxx xxxx xxrr | xxxx xxxx xxxx xxxx | xxxx xxxx xxxx x...',
   zip:'rest | .... .... .... x.x. | rest *6',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | rest | x... .... .... .... | rest',
   horn:'1:3 .:3 1:2 .:8 | 1:3 .:3 1:2 .:4 1:1 .:1 1:2 | 1:3 .:3 1:2 .:8 | 1:3 .:3 1:2 1:4 .:4 | 1:8 .:4 5:4 *3 | C2:8 F#2:6 .:2',
   groan:'X... .... .... .... | stop',
   jingle:'XoxoXoxo XoxoXoxx *4 | X.xXx.xX x.xXx.xX *3 | XoxoXoxo XoxoX...',
   stomp:'X... .... .... .... | rest | X... .... .... .... | rest | X... .... X... .... *3 | X... .... X... x...',
   frame:'.... .... .... ..xx | .... .... ..x. xx.x | .... .... .... ..xx | .... .... ..x. xx.x | x..x ..x. x..x ..xx *3 | x.xx x.xx x.xx x...',
   slap:'.... ..xx .... .... | .... ...x .... rrx. | .... ..xx .... .... | .... ...x .... rrx. | rest | .... .... .... .rrx | rest | .x.x .x.x .x.x ....'
  }
 }
}
