// Root Access: a cold hall of machines that somebody talks their way into. The knock on the door is x.xx.x.. and it never changes.
// F phrygian and D flat major are the same seven notes. In the middle something warm sings the motif in major, and at the end the machine knows it too.
import {drum} from '../instruments.js'
// The acid box: one saw, a filter that whistles, and a hand that turns it open.
const acid=(low,open,fall,q)=>({osc:[['saw',0,.75],['pulse',0,.12,.5]],drive:1.5,amp:[.002,.14,.5,.03],cut:[low,1.5,open,.002,fall],q,gate:.92})
const crush=(by,to)=>m=>{for(let i=0;i<m.L.length;i++)m.L[i]=Math.tanh(m.L[i]*by)*to}
export default {
 key:'F phrygian',bpm:140,room:1.6,echo:3,
 band:{
  dark:acid(130,420,.12,4.5),acid:acid(170,1500,.11,6),scream:acid(260,4200,.1,7),
  // The floor shakes after every kick.
  rumble:{osc:[['sine',0,.9],['saw',-.07,.4],['saw',.09,.4]],drive:1.8,amp:[.02,.5,.9,.06],cut:[90,1.2,60,.01,.3],q:.9,gate:1},
  // A cold chord behind a shutter that is open or shut and nothing between.
  ice:{osc:[['saw',-.1,.35],['pulse',.1,.3,.25],['saw',12.03,.12]],amp:[.001,.06,.75,.012],cut:[700,1.5,1600,.001,.08],q:1,gate:.72,wide:.8},
  // A machine that learned to speak from somebody with a sore throat.
  robot:{osc:[['saw',-.05,.4],['pulse',.05,.4,.3,.1],['pulse',-12,.3,.4]],drive:1.4,mouth:[[560,1,.6],[1250,3.5,.5],[2650,5,.18]],amp:[.006,.3,.8,.05],vib:[.005,5.4,.28],gate:.9},
  glow:{osc:[['tri',0,.7],['sine',12,.18],['saw',.06,.12]],amp:[.03,.6,.8,.25],cut:[500,3,1500,.05,1],q:.7,vib:[.006,4.9,.3],gate:1},
  kick:drum(.3,m=>{m.thump(0,.29,240,{to:46,drop:38,v:1});m.osc(0,.02,1100,{to:200,w:'tri',v:.5});m.air(0,.006,3500,{v:.6})},crush(2.4,.95)),
  slam:drum(.24,m=>{m.air(0,.15,1500,{v:.9,q:.7,hold:.75});m.air(0,.03,5200,{v:.5,type:'hp'});m.bell(0,.22,417,{ratio:1.71,idx:2.4,v:.4})},crush(1.8,.9)),
  relay:drum(.05,m=>{m.osc(0,.045,640,{to:560,w:'tri',v:.6});m.osc(0,.02,2500,{to:2100,duty:.3,v:.3})}),
  disk:drum(.05,m=>m.chip(0,.04,9000,{to:5200,v:.35}),m=>m.osc(0,.012,3400,{w:'sine',v:.3})),
  prompt:drum(.16,m=>m.osc(0,.15,1396.9,{w:'pulse',duty:.5,v:.4,hold:.85})),
  rise:drum(2.58,m=>m.air(0,2.57,260,{to:5200,v:.55,q:1.8,a:2.4,hold:.97,curve:1.3}))
 },
 form:'knock scan core root deeper',
 lines:{
  bass:{play:'acid',layer:'base',v:.32,low:'C2',echo:.12,duck:.2},
  dark:{play:'dark',layer:'base',v:.3,low:'C2',echo:.2,duck:.2},
  scream:{play:'scream',layer:'base',v:.3,low:'C2',echo:.14,duck:.2},
  rumble:{play:'rumble',layer:'base',v:.21,low:'E1',duck:.95},
  ice:{play:'ice',layer:'base',v:.15,low:'Ab3',wet:.2,duck:.3},
  pad:{play:'pad',layer:'base',v:.08,low:'Gb3',wet:.4,duck:.4},
  glow:{play:'glow',layer:'base',v:.25,echo:.2,wet:.4,pan:.1},
  kick:{play:'kick',layer:'base',v:.42},
  hat:{play:'hat',layer:'base',v:.4,pan:.25},
  relay:{play:'relay',layer:'base',v:.3,wet:.3,pan:-.4},
  prompt:{play:'prompt',layer:'base',v:.22,wet:.3},
  lead:{play:'robot',layer:'lead',v:.27,echo:.2,wet:.18},
  slam:{play:'slam',layer:'lead',v:.42,wet:.2},
  open:{play:'open',layer:'lead',v:.34},
  crash:{play:'crash',layer:'lead',v:.26,wet:.2},
  rise:{play:'rise',layer:'lead',v:.4,wet:.2},
  second:{play:'robot',layer:'heat',v:.17,echo:.2,wet:.2},
  disk:{play:'disk',layer:'heat',v:.5},
  high:{play:'high',layer:'heat',v:.34,wet:.12},
  mid:{play:'mid',layer:'heat',v:.4,wet:.12},
  low:{play:'low',layer:'heat',v:.42,wet:.12}
 },
 parts:{
  knock:{
   chords:'Fm *4',
   bass:`F2!:1 .:1 F2:1 F3:1 ~Eb3:1 .:1 F2:1 Gb2:1 ~F2:1 .:1 F2:1 Ab2:1 ~C3:1 .:1 Eb3!:1 ~F3:1
         F2!:1 .:1 F2:1 F3:1 ~Eb3:1 .:1 F2:1 Db3:1 ~C3:1 .:1 Gb2!:1 ~Ab2:1 ~Gb2:1 .:1 F2:1 .:1
         F2!:1 .:1 F2:1 F3:1 ~Eb3:1 .:1 F2:1 Gb2:1 ~F2:1 .:1 F2:1 Ab2:1 ~C3:1 .:1 Eb3!:1 ~F3:1
         F2!:1 .:1 F2!:1 F2!:1 .:1 Gb2!:1 .:6 C2:1 Db2:1 Eb2:1 E2!:1`,
   rumble:'1:16 *3 | 1:6 .:10',
   ice:'rest *3 | c!:1 .:1 c!:1 c!:1 .:1 c!:1 .:10',
   lead:`F5!:1 .:1 F5:1 F5:1 .:1 Gb5:1 .:10 | F5!:1 .:1 F5:1 F5:1 .:1 Ab5:1 .:2 Gb5:2 F5:1 Eb5:1 .:4
         F5!:1 .:1 F5:1 F5:1 .:1 Gb5:1 .:10 | F5:1 .:1 F5:1 F5:1 .:1 Gb5:1 .:10`,
   second:`.:8 C5:1 .:1 C5:1 C5:1 .:1 Db5:1 .:2 | .:12 C5:1 C5:1 .:2
           .:8 C5:1 .:1 C5:1 C5:1 .:1 Db5:1 .:2 | C5:1 .:1 C5:1 C5:1 .:1 Db5:1 .:10`,
   kick:'x... x... x... x... | x... x... x.xx .x.. | x... x... x... x... | x.xx .x.. .... ....',
   hat:'o.xo o.xo o.xo o.xo *3 | rest',
   relay:'x..x ..x. .x.. x... *3 | rest',
   prompt:'rest *3 | .... .... x... ....',
   slam:'.... x..x ..x. x... | .... x..x .... ..x. | .... x..x ..x. x... | x.xx .x.. .... ..xX',
   open:'..x. ..x. ..x. ..x. *3 | rest',
   crash:'x... .... .... .... | stop',
   disk:'xoox ooxo oxoo xoxo *3 | rest',
   low:'rest | .... .... .... .x.x | rest | x.xx .x.. .... ....',
   high:'rest | .... .... .... x.x. | rest *2'
  },
  scan:{
   chords:'Fm *2 | Gb | Fm *2 | Fm7 | Dbmaj7 | C7b9',
   lead:`.:2 F5:2 .:1 Eb5:1 F5:2 .:2 Gb5:3 F5:1 Eb5:2     | C5:3 Db5:1 ~C5:4 .:8
         .:2 Gb5:2 .:1 F5:1 Gb5:2 .:2 Bb5:3 Ab5:1 Gb5:2   | F5:3 Gb5:1 ~F5:4 .:8
         .:2 F5:2 .:1 Eb5:1 F5:2 .:2 Gb5:1 Gb5:1 Gb5:1 F5:1 Eb5:2 | C5:3 Db5:1 ~C5:2 Ab4:2 .:8
         .:2 Ab5:2 .:1 Gb5:1 Ab5:2 .:2 C6:3 Bb5:1 Ab5:2   | G5:3 Ab5:1 ~G5:4 E5:2 .:6`,
   bass:`F2!:1 .:1 F2:1 F3:1 ~Eb3:1 .:1 F2:1 Gb2:1 ~F2:1 .:1 F2:1 Ab2:1 ~C3:1 .:1 Eb3!:1 ~F3:1
         F2!:1 .:1 F2:1 F3:1 ~Eb3:1 .:1 F2:1 Db3:1 ~C3:1 .:1 Gb2!:1 ~Ab2:1 ~Gb2:1 .:1 F2:1 .:1
         Gb2!:1 .:1 Gb2:1 Gb3:1 ~F3:1 .:1 Gb2:1 Ab2:1 ~Gb2:1 .:1 Gb2:1 Bb2:1 ~Db3:1 .:1 F3!:1 ~Gb3:1
         F2!:1 .:1 F2:1 F3:1 ~Eb3:1 .:1 F2:1 Db3:1 ~C3:1 .:1 Gb2!:1 ~Ab2:1 ~Gb2:1 .:1 F2:1 .:1
         F2!:1 .:1 F2:1 F3:1 ~Eb3:1 .:1 F2:1 Gb2:1 ~F2:1 .:1 F2:1 Ab2:1 ~C3:1 .:1 Eb3!:1 ~F3:1
         F2!:1 .:1 F2:1 F3:1 ~Eb3:1 .:1 F2:1 Ab3:1 ~Gb3:1 .:1 F3!:1 ~Eb3:1 ~C3:1 .:1 Eb2:1 .:1
         Db2!:1 .:1 Db2:1 Db3:1 ~C3:1 .:1 Db2:1 Eb2:1 ~Db2:1 .:1 Db2:1 F2:1 ~Ab2:1 .:1 C3!:1 ~Db3:1
         C2!:1 .:1 C2:1 C3:1 ~Bb2:1 .:1 C2:1 Db2:1 ~C2:1 .:1 E2!:1 ~G2:1 ~E2:1 .:1 C2:1 .:1`,
   rumble:'1:16',
   ice:'c:1 .:1 c:1 c:1 .:1 c:1 .:2 c:1 .:1 c:1 c:1 .:1 c:1 .:2',
   kick:'x... x... x... x... | x... x... x.xx .x..',
   hat:'o.xo o.xo o.xo o.xo',
   relay:'x..x ..x. .x.. x...',
   slam:'.... x..x ..x. x... | .... x..x .... ..x. | .... x..x ..x. x... | .... x..x .... ..xx | .... x..x ..x. x... | .... x..x .... ..x. | .... x..x ..x. x... | .... x..x .... xxXX',
   open:'..x. ..x. ..x. ..x.',
   crash:'x... .... .... .... | stop',
   second:`rest | .:8 F4:1 .:1 F4:1 F4:1 .:1 Gb4:1 .:2
           rest | .:8 C5:1 .:1 C5:1 C5:1 .:1 Db5:1 .:2
           rest | .:8 F4:1 .:1 F4:1 F4:1 .:1 Ab4:1 .:2
           rest | .:10 G4:1 G4:1 Bb4:1 Bb4:1 E5:2`,
   disk:'xoox ooxo oxoo xoxo',
   low:'.... .... .... ..x. | .... ..x. .... .x..',
   mid:'.... .... .... ...x | .... ...x .... ....',
   high:'rest | .... .... x..x ....'
  },
  core:{
   chords:'Dbadd9 | Gbmaj7 | Dbmaj7/F | Bbm7 | Ebm7 | Ab7sus4 | Dbadd9 | C7b9',
   glow:`Db5:3 Ab5:3 Bb5:2 Ab5:2 Eb5:2 F5:4 | _:6 Eb5:2 Db5:4 Bb4:4
         C5:3 Ab5:3 F5:2 Eb5:2 C5:2 Db5:4  | _:4 .:4 F5:4 Ab5:4
         Bb5:6 Ab5:2 Gb5:4 F5:4            | Gb5:3 F5:3 Eb5:2 Db5:4 Eb5:4
         F5:6 Ab5:2 Db6:8                  | C6:4 Bb5:2 G5:2 .:8`,
   lead:`F4:6 Gb4:2 Ab4:8 | Bb4:6 Ab4:2 F4:4 Db4:4 | Ab4:6 Gb4:2 F4:8 | F4:4 Ab4:4 Db5:4 C5:4
         Db5:6 C5:2 Bb4:4 Ab4:4 | Bb4:3 Ab4:3 Gb4:2 F4:4 Gb4:4
         Db5:4 Ab4:2 Db5:2 F5:2 Ab5:2 F5:2 Ab5:2 | E5:1 .:1 E5:1 E5:1 .:1 G5:1 .:10`,
   pad:'c:16 *7 | c:8 .:8',
   rumble:'1:16 *7 | 1:8 .:8',
   dark:`rest *4 | Eb2!:1 .:1 Eb2:1 Eb3:1 ~Db3:1 .:1 Eb2:1 F2:1 ~Eb2:1 .:1 Eb2:1 Gb2:1 ~Bb2:1 .:1 Db3!:1 ~Eb3:1
         Ab2!:1 .:1 Ab2:1 Ab3:1 ~Gb3:1 .:1 Ab2:1 Bb2:1 ~Ab2:1 .:1 Ab2:1 Db3:1 ~Eb3:1 .:1 Gb3!:1 ~Ab3:1 | rest *2`,
   bass:`rest *6 | Db2!:1 .:1 Db2:1 Db3:1 ~C3:1 .:1 Db2:1 Eb2:1 ~Db2:1 .:1 Db2:1 F2:1 ~Ab2:1 .:1 C3!:1 ~Db3:1 | rest`,
   scream:'rest *7 | C2!:1 C3:1 ~Db3:1 C2:1 E3!:1 ~G3:1 ~Bb3:1 ~C4:1 .:8',
   kick:'x..x .... .... .... *4 | x... .... x... .... | x... .... x... x... | x... x... x... x... | x.x. x.x. .... ....',
   relay:'.... .... x... .... *4 | .... .... x..x ..x. *2 | x..x ..x. .x.. x... | rest',
   hat:'rest *6 | o.xo o.xo o.xo o.xo | o.xo o.xo .... ....',
   prompt:'rest *7 | .... .... x... x...',
   slam:'.... .... x... .... *5 | .... .... x... ..x. | x... x... x.x. x.x. | xxxx xxXX .... ....',
   crash:'x... .... .... .... | stop',
   rise:'rest *6 | x... .... .... .... | rest',
   second:'rest *2 | F4:6 .:10 | rest | Eb4:8 Db4:8 | Db4:8 Eb4:8 | Ab4:8 Db5:8 | G4:1 .:1 G4:1 G4:1 .:1 Bb4:1 .:10',
   disk:'x.o. .ox. o.x. ..o. *6 | xoox ooxo oxoo xoxo | xoxo xoxo .... ....',
   low:'x..x .... .... ..x. *6 | x... x... x... x... | x.x. x.x. .... ....',
   mid:'.... .... ..x. .... | .... .... x... .x.. | .... .... ..x. .... | .... .... x... .x.. | .... .... ..x. .... | .... .... x... .x.. | .... .... ..x. .... | rest'
  },
  root:{
   chords:'Fm *2 | Gb *2 | Fm *2 | Dbm | C7',
   scream:`F3!:1 F2:1 F2:1 Gb3!:1 F2:1 F2:1 F3!:1 F2:1 F2:1 Eb3!:1 F2:1 F2:1 C3!:1 ~Db3:1 ~C3:1 F2:1
           F3!:1 F2:1 F2:1 Ab3!:1 F2:1 F2:1 Gb3!:1 F2:1 F2:1 F3!:1 F2:1 F2:1 Eb3!:1 ~F3:1 ~Eb3:1 C3:1
           Gb3!:1 Gb2:1 Gb2:1 Bb3!:1 Gb2:1 Gb2:1 Ab3!:1 Gb2:1 Gb2:1 Gb3!:1 Gb2:1 Gb2:1 F3!:1 ~Gb3:1 ~F3:1 Db3:1
           Gb3!:1 Gb2:1 Gb2:1 Db4!:1 Gb2:1 Gb2:1 Bb3!:1 Gb2:1 Gb2:1 Ab3!:1 Gb2:1 Gb2:1 Gb3!:1 ~Ab3:1 ~Gb3:1 Gb2:1
           F3!:1 F2:1 F2:1 Gb3!:1 F2:1 F2:1 F3!:1 F2:1 F2:1 Eb3!:1 F2:1 F2:1 C3!:1 ~Db3:1 ~C3:1 F2:1
           F3!:1 F2:1 F2:1 Ab3!:1 F2:1 F2:1 C4!:1 F2:1 F2:1 Ab3!:1 F2:1 F2:1 F3!:1 ~Ab3:1 ~F3:1 F2:1
           Db3!:1 Db2:1 Db2:1 E3!:1 Db2:1 Db2:1 Ab3!:1 Db2:1 Db2:1 E3!:1 Db2:1 Db2:1 Db3!:1 ~E3:1 ~Db3:1 Db2:1
           C3!:1 .:1 C3!:1 C3!:1 .:1 Db3!:1 .:2 C2:1 E2:1 G2:1 Bb2:1 C3:1 E3:1 G3:1 Bb3:1`,
   rumble:'1!:16 *7 | 1!:6 .:10',
   lead:`F5:6 .:2 F5:1 F5:1 F5:1 .:1 Gb5:4      | ~F5:4 .:4 C5:1 C5:1 C5:1 .:1 Eb5:4
         Db5:6 .:2 Db5:1 Db5:1 Db5:1 .:1 F5:4   | ~Gb5:6 .:2 Bb5:1 Bb5:1 Bb5:1 .:1 Gb5:4
         Ab5:6 .:2 F5:1 F5:1 F5:1 .:1 Ab5:4     | ~C6:4 .:4 Ab5:1 Ab5:1 Ab5:1 .:1 F5:4
         E5:6 .:2 Ab5:1 Ab5:1 Ab5:1 .:1 E5:4    | E5:1 .:1 E5:1 E5:1 .:1 G5:1 .:10`,
   ice:'c:1 .:1 c:1 c:1 .:1 c:1 .:2 c:1 .:1 c:1 c:1 .:1 c:1 .:2 *7 | c!:1 .:1 c!:1 c!:1 .:1 c!:1 .:10',
   kick:'X... X... X... X... *3 | X... X... X.Xx .X.. | X... X... X... X... *3 | x.xx .x.. .... ....',
   hat:'oxxo oxxo oxxo oxxo *7 | rest',
   relay:'x..x ..x. .x.. x... *7 | rest',
   slam:'.... x..x ..x. x..x *3 | .... x..x .... ..xx | .... x..x ..x. x..x *3 | x.xx .x.. oxxx xxXX',
   open:'..x. ..x. ..x. ..x. *7 | rest',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | stop',
   second:`C5:6 .:2 C5:1 C5:1 C5:1 .:1 Db5:4      | ~C5:4 .:4 Ab4:1 Ab4:1 Ab4:1 .:1 C5:4
           Bb4:6 .:2 Bb4:1 Bb4:1 Bb4:1 .:1 Db5:4  | ~Bb4:6 .:2 Gb5:1 Gb5:1 Gb5:1 .:1 Db5:4
           F5:6 .:2 C5:1 C5:1 C5:1 .:1 F5:4       | ~Ab5:4 .:4 F5:1 F5:1 F5:1 .:1 C5:4
           Db5:6 .:2 E5:1 E5:1 E5:1 .:1 Db5:4     | C5:1 .:1 C5:1 C5:1 .:1 E5:1 .:10`,
   disk:'xoox ooxo oxoo xoxo',
   low:'x... ..x. ...x .... | x... ..x. .... .x.x *3 | x... ..x. ...x .... | x... ..x. .... .x.x | x... ..x. ...x .... | x.xx .x.. .... x.xx',
   mid:'.... .... ..x. ..x. *7 | .... .... xx.. ....'
  },
  deeper:{
   chords:'Abm *2 | A | Abm | Fm *2 | Dbmaj7 | Gb',
   lead:`.:2 Ab5:2 .:1 Gb5:1 Ab5:2 .:2 A5:3 Ab5:1 Gb5:2   | Eb5:3 E5:1 ~Eb5:4 .:8
         .:2 A5:2 .:1 Ab5:1 A5:2 .:2 C#6:3 B5:1 A5:2      | Ab5:3 A5:1 ~Ab5:4 .:8
         .:2 F5:2 .:1 Eb5:1 F5:2 .:2 Gb5:3 F5:1 Eb5:2     | C5:3 Db5:1 ~C5:2 Eb5:2 F5:1 F5:1 F5:1 .:1 Ab5:4
         Db5:3 Ab5:3 Bb5:2 Ab5:2 Eb5:2 F5:4               | ~Gb5:4 F5:2 Gb5:2 Bb5:4 Ab5:2 Gb5:2`,
   second:`.:2 Eb5:2 .:1 Db5:1 Eb5:2 .:2 E5:3 Eb5:1 Db5:2  | B4:3 Db5:1 ~B4:4 Ab4:1 .:1 Ab4:1 Ab4:1 .:1 A4:1 .:2
           .:2 E5:2 .:1 E5:1 E5:2 .:2 A5:3 E5:1 E5:2       | Eb5:3 E5:1 ~Eb5:4 Eb5:1 .:1 Eb5:1 Eb5:1 .:1 E5:1 .:2
           .:2 C5:2 .:1 C5:1 C5:2 .:2 Db5:3 C5:1 C5:2      | Ab4:3 Bb4:1 ~Ab4:4 C5:1 C5:1 C5:1 .:1 F5:4
           Ab4:3 F5:3 Gb5:2 F5:2 C5:2 Db5:4                | _:4 Db5:2 Db5:2 Gb5:4 F5:2 Eb5:2`,
   scream:`Ab2!:1 .:1 Ab2:1 Ab3:1 ~Gb3:1 .:1 Ab2:1 A2:1 ~Ab2:1 .:1 Ab2:1 B2:1 ~Eb3:1 .:1 Gb3!:1 ~Ab3:1
           Ab2!:1 .:1 Ab2:1 Ab3:1 ~Gb3:1 .:1 Ab2:1 E3:1 ~Eb3:1 .:1 A2!:1 ~B2:1 ~A2:1 .:1 Ab2:1 .:1
           A2!:1 .:1 A2:1 A3:1 ~Ab3:1 .:1 A2:1 B2:1 ~A2:1 .:1 A2:1 C#3:1 ~E3:1 .:1 Ab3!:1 ~A3:1
           Ab2!:1 .:1 Ab2:1 Ab3:1 ~Gb3:1 .:1 Ab2:1 E3:1 ~Eb3:1 .:1 A2!:1 ~B2:1 ~A2:1 .:1 Ab2:1 .:1 | rest *4`,
   bass:`rest *4 | F2!:1 .:1 F2:1 F3:1 ~Eb3:1 .:1 F2:1 Gb2:1 ~F2:1 .:1 F2:1 Ab2:1 ~C3:1 .:1 Eb3!:1 ~F3:1
         F2!:1 .:1 F2:1 F3:1 ~Eb3:1 .:1 F2:1 Db3:1 ~C3:1 .:1 Gb2!:1 ~Ab2:1 ~Gb2:1 .:1 F2:1 .:1
         Db2!:1 .:1 Db2:1 Db3:1 ~C3:1 .:1 Db2:1 Eb2:1 ~Db2:1 .:1 Db2:1 F2:1 ~Ab2:1 .:1 C3!:1 ~Db3:1
         Gb2!:1 .:1 Gb2:1 Gb3:1 ~F3:1 .:1 Gb2:1 Ab2:1 ~Gb2:1 .:1 Gb2:1 Bb2:1 ~Db3:1 .:1 F3!:1 ~Gb3:1`,
   rumble:'1:16',
   ice:'c:1 .:1 c:1 c:1 .:1 c:1 .:2 c:1 .:1 c:1 c:1 .:1 c:1 .:2',
   kick:'x... x... x... x... | x... x... x.xx .x.. | x... x... x... x... | x... x... x.xx .x.. | x... x... x... x... | x... x... x.xx .x.. | x... x... x... x... | x... x... x.x. x.xx',
   hat:'oxxo oxxo oxxo oxxo',
   relay:'x..x ..x. .x.. x...',
   slam:'.... x..x ..x. x... | .... x..x .... ..x. | .... x..x ..x. x... | .... x..x .... ..xx | .... x..x ..x. x... | .... x..x .... ..x. | .... x..x ..x. x... | .... x..x ..x. xxXX',
   open:'..x. ..x. ..x. ..x.',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | stop',
   disk:'xoox ooxo oxoo xoxo',
   low:'.... .... .... ..x. | .... ..x. .... .x..',
   mid:'.... .... .... ...x | .... ...x .... ....',
   high:'rest | .... .... x..x ....'
  }
 }
}
