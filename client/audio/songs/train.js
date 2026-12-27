// Express Pipeline: a fight on the roof of a night train. The wheels say da-DUM, da-DUM, and the tune is the signal before a crossing:
// long, long, short, long. In the tunnel only the wheels are left, and behind it the moon is out and everything is a tone higher.
import {drum,voice} from '../instruments.js'
import {hz,SR} from '../synth.js'
const PIPE={osc:[['tri',0,.6],['pulse',.06,.2,.5],['sine',12.05,.14]],amp:[.05,.3,.88,.16],cut:[900,2,2600,.05,1.5],q:.7,vib:[.004,6.2,.15]}
// Four pipes as one chord. bend says how far off its note a pipe is, and when.
const chord=(notes,seconds,bend)=>notes.map(n=>m=>voice(PIPE,bend.map(([t,by])=>[t,hz(n)*by]),seconds).forEach((x,i)=>{m.L[i]+=x*.3}))
// A steam whistle needs a moment to reach its note, and some steam gets past it.
const whistle=(notes,seconds)=>drum(seconds,...chord(notes,seconds-.18,[[0,.88],[.035,.94],[.08,.98],[.13,1]]),m=>m.air(0,seconds,2700,{v:.16,q:.6,a:.05,hold:.7}))
const crush=(by,to)=>m=>{for(let i=0;i<m.L.length;i++)m.L[i]=Math.tanh(m.L[i]*by)*to}
// Comes closer, goes by, and is gone.
const pass=m=>{for(let i=0;i<m.L.length;i++){const t=i/SR;m.L[i]*=t<1.1?(t/1.1)**2.2:Math.exp((1.1-t)*3)}}
export default {
 key:'D minor',bpm:174,room:1.2,echo:3,
 band:{
  // Two saws that drift against each other, with a floor below.
  reese:{osc:[['saw',-.16,.5],['saw',.16,.5],['sine',0,.4]],drive:1.5,amp:[.006,.4,.85,.05],cut:[190,1.6,900,.1,.5],q:1.3,gate:.96},
  tunnel:{osc:[['saw',-.13,.5],['saw',.13,.5],['sine',0,.5]],drive:1.2,amp:[.03,.6,.9,.1],cut:[95,1.1,110,.4,1.2],q:1.6,gate:1},
  horn:{osc:[['pulse',0,.42,.4,.08],['saw',.08,.28],['saw',-.08,.28],['sine',12,.14]],drive:1.2,amp:[.01,.5,.82,.09],cut:[650,2.5,3200,.02,.5],q:.8,vib:[.007,5.3,.22],gate:.95},
  kick:drum(.2,m=>{m.thump(0,.19,190,{to:52,drop:40,v:1});m.osc(0,.03,900,{to:220,w:'tri',v:.4});m.air(0,.006,3600,{v:.6})},crush(1.7,1)),
  snare:drum(.22,m=>{m.osc(0,.1,250,{to:188,w:'tri',v:.75});m.osc(0,.05,470,{to:350,w:'sine',v:.3});m.air(0,.2,2700,{to:1900,v:.8,q:.6});m.air(0,.07,7000,{v:.3,type:'hp'})},crush(1.6,.85)),
  brush:drum(.11,m=>{m.air(0,.1,2500,{to:1900,v:.7,q:.7,a:.004});m.osc(0,.05,215,{to:180,w:'tri',v:.4})}),
  chuff:drum(.1,m=>m.air(0,.095,3300,{to:2300,v:.7,q:.7,a:.012})),
  clack:drum(.12,m=>{m.osc(0,.07,290,{to:225,w:'tri',v:.8});m.bell(0,.11,1130,{ratio:1.53,idx:1.2,v:.28});m.air(0,.018,2200,{v:.6})}),
  ride:drum(.4,m=>{for(const [f,v] of [[3110,.16],[4270,.12],[5630,.1]])m.bell(0,.38,f,{ratio:1.37,idx:.7,v});m.air(0,.05,8000,{v:.25,type:'hp'})}),
  whistle:whistle(['A4','B4','D5','F5'],1.35),
  higher:whistle(['B4','C#5','E5','G5'],1.35),
  long:whistle(['B4','C#5','E5','G5'],.66),
  toot:whistle(['B4','C#5','E5','G5'],.36),
  // The other train: its whistle falls while it goes by, and it pushes a wall of air.
  passing:drum(2.3,...chord(['F4','A4','B4','D5'],2.1,[[0,1.09],[.8,1.08],[.95,1.05],[1.05,1],[1.15,.95],[1.3,.92],[1.5,.91]]),m=>m.air(0,2.3,420,{to:260,v:1.1,q:.6,hold:.9}),pass),
  steam:drum(1.5,m=>m.air(0,1.5,3800,{to:900,v:.6,q:.5,a:.02}))
 },
 form:'depart rails tunnel moon brake run',
 lines:{
  bass:{play:'reese',layer:'base',v:.42,low:'G1',duck:.3},
  under:{play:'tunnel',layer:'base',v:.27,low:'G1',duck:.3},
  wire:{play:'pluck',layer:'base',v:.25,low:'C3',echo:.26,wet:.15,pan:.4},
  pad:{play:'pad',layer:'base',v:.085,low:'Bb3',wet:.35,duck:.4},
  far:{play:'horn',layer:'base',v:.15,echo:.3,wet:.7,pan:-.2},
  kick:{play:'kick',layer:'base',v:.5},
  brush:{play:'brush',layer:'base',v:.4,wet:.1,pan:.1},
  chuff:{play:'chuff',layer:'base',v:.3,pan:.3},
  clack:{play:'clack',layer:'base',v:.34,wet:.12,pan:-.35},
  wall:{play:'clack',layer:'base',v:.5,echo:.4,wet:.6},
  whistle:{play:'whistle',layer:'base',v:.4,wet:.35},
  call:{play:'toot',layer:'base',v:.3,wet:.5},
  higher:{play:'higher',layer:'base',v:.3,wet:.35},
  passing:{play:'passing',layer:'base',v:.36,wet:.4,pan:.3},
  lead:{play:'horn',layer:'lead',v:.42,echo:.18,wet:.16},
  snare:{play:'snare',layer:'lead',v:.56,wet:.14},
  ride:{play:'ride',layer:'lead',v:.24},
  crash:{play:'crash',layer:'lead',v:.26,wet:.2},
  long:{play:'long',layer:'lead',v:.4,wet:.4},
  toot:{play:'toot',layer:'lead',v:.4,wet:.4},
  second:{play:'brass',layer:'heat',v:.3,wet:.25},
  piston:{play:'pluck',layer:'heat',v:.24,low:'G3',echo:.15},
  ghost:{play:'snare',layer:'heat',v:.26,wet:.1},
  tick:{play:'shaker',layer:'heat',v:.6},
  steam:{play:'steam',layer:'heat',v:.4,wet:.3},
  high:{play:'high',layer:'heat',v:.34,wet:.12},
  mid:{play:'mid',layer:'heat',v:.4,wet:.12},
  low:{play:'low',layer:'heat',v:.4,wet:.12}
 },
 parts:{
  depart:{
   chords:'Dm | Am7/C | Bm7b5 | Bbmaj7 | Gm7 | F/A | Ebmaj7 | A7',
   lead:`D5:7 .:1 F5:7 .:1                  | E5:3 .:1 A5:10 .:2
         .:2 A5:2 B5:2 A5:2 F5:4 D5:4       | F5:6 ~E5:2 D5:6 .:2
         G5:7 .:1 Bb5:7 .:1                 | A5:3 .:1 C6:10 .:2
         .:2 Bb5:2 A5:2 Bb5:2 G5:4 Eb5:4    | E5:6 ~F5:2 C#5:6 .:2`,
   bass:`D2:4 .:2 D2:3 .:1 A2:2 ~F2:2 ~E2:2   | C2:4 .:2 C2:3 .:1 G2:2 ~E2:2 ~C2:2
         B1:4 .:2 B1:3 .:1 F2:2 ~D2:2 ~C2:2   | Bb1:4 .:2 Bb1:3 .:1 F2:2 ~D2:2 ~A1:2
         G1:4 .:2 G1:3 .:1 D2:2 ~Bb1:2 ~G1:2  | A1:4 .:2 A1:3 .:1 F2:2 ~C2:2 ~D2:2
         Eb2:4 .:2 Eb2:3 .:1 Bb2:2 ~G2:2 ~Eb2:2 | A1:4 .:2 A1:2 .:2 C#2:2 E2:2 G2:2`,
   wire:'8:2 10:2 12:2 8:2 10:2 12:2 8:2 10:2',
   kick:'x... .... ..x. .... | x... ...x ..x. .... | x... .... ..x. .... | x..x .... ..x. ..x.',
   brush:'.... x..o .o.. x..o | .... x..o .o.. x.o.',
   chuff:'x.o. x.o. x.o. x.o.',
   clack:'x... ...o x... ...o',
   whistle:'x... .... .... .... | stop',
   snare:'.... x... .... x... *3 | .... x... .... x..o | .... x... .... x... *3 | .... x..x ..x. xxXX',
   ride:'x.x. x.x. x.x. x.x.',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | stop',
   second:`A4:8 D5:8 | C5:4 E5:12 | F4:8 B4:8 | D5:8 A4:8 | D5:8 G5:8 | F5:4 A5:12 | D5:8 Bb4:8 | C#5:8 A4:8`,
   ghost:'o.o. ..oo .o.o ..oo',
   tick:'xoxo xoxo xoxo xoxo',
   high:'rest *3 | .... .... x..x .... | rest *4',
   mid:'rest *3 | .... .... .x.. x...',
   low:'x... .... ..x. .... *3 | x... .... ..x. ..x.'
  },
  rails:{
   chords:'Dm7 | G7 | Cm7 | F7 | Bbm7 | Eb7 | A7sus4 | A7',
   lead:`D5:2 D5:2 D5:2 F5:4 D5:2 A5:4       | G5:6 F5:2 B4:4 .:4
         C5:2 C5:2 C5:2 Eb5:4 C5:2 G5:4      | F5:6 Eb5:2 A4:4 .:4
         Bb4:2 Bb4:2 Bb4:2 Db5:4 F5:2 Ab5:4  | G5:4 Eb5:4 Bb5:6 .:2
         A5:2 A5:2 A5:2 D6:4 A5:2 G5:4       | E5:4 G5:4 C#5:6 .:2`,
   bass:'1:2 1:2 .:2 1:2 8:2 1:2 3:2 .:2 *7 | A1:2 A1:2 .:2 A1:2 C#2:2 E2:2 G2:2 .:2',
   wire:'8:2 12:2 10:2 8:2 12:2 10:2 8:2 12:2',
   pad:'c:16',
   kick:'x... .... ..x. .... | x..x .... ..x. .... | x... .... ..x. .... | x..x ...x ..x. ....',
   brush:'.... x..o .o.. x..o',
   chuff:'x.o. x.o. x.o. x.o.',
   clack:'x... ...o x... ...o',
   snare:'.... x... .... x... *3 | .... x..o .o.. x... | .... x... .... x... *3 | .... x... x.x. xXXX',
   ride:'..x. ..x. ..x. ..x.',
   crash:'x... .... .... .... | stop',
   piston:'8:1 .:1 8:1 .:1 8:1 .:1 10:1 .:1 10:1 .:1 8:1 .:1 12:1 .:1 12:1 .:1',
   ghost:'o.o. ..oo .o.o ..oo',
   tick:'xoxo xoxo xoxo xoxo',
   second:`F4:8 A4:8 | B4:8 G4:8 | Eb4:8 G4:8 | A4:8 F4:8 | F4:8 Db5:8 | Bb4:8 G4:8 | D5:8 E5:8 | C#5:8 A4:6 .:2`,
   high:'rest | .... .... .... x.x. | rest | .... .... x..x ....',
   mid:'rest | .... .... ...x .... | rest | .... .... .x.. x...',
   low:'rest | .... .... x... ...x | rest | .... .... ..x. ..x.'
  },
  tunnel:{
   chords:'Dm *2 | Eb/D | Dm | Dm/Bb | Am7 | Em/C B7 | B7',
   far:`D4:6 A4:6 Bb4:4 | A4:4 E4:4 F4:8 | G4:6 Bb4:6 G4:4 | A4:12 .:4
        D5:6 F5:6 A5:4  | A5:4 G5:4 E5:8 | G5:4 E5:4 B5:4 A5:2 F#5:2 | rest`,
   under:'D2:16 *4 | Bb1:16 | A1:16 | C2:8 B1:8 | rest',
   pad:'rest *4 | c:16 *2 | c:8 c:8 | rest',
   wall:'x... ...o x... ...o *7 | X... ...X X... ...X',
   clack:'rest *7 | X... ...X X... ...X',
   call:'rest *7 | .... .... .... x...',
   kick:'x... .... .... .... *4 | x... .... ..x. .... *2 | x... x... x.x. x.x. | rest',
   brush:'rest *4 | .... x..o .... x..o *2 | rest *2',
   chuff:'rest *4 | o.o. o.o. o.o. o.o. *2 | x.o. x.o. xoxo xxxx | rest',
   passing:'rest | .... .... x... .... | stop',
   lead:`D5:6 A5:6 Bb5:4 | A5:4 E5:4 F5:8 | G5:6 Bb5:6 G5:4 | A5:12 .:4
         D5:6 F5:6 A5:4  | A5:4 G5:4 E5:8 | G5:4 E5:4 B5:4 A5:2 F#5:2 | rest`,
   snare:'.... .... x... .... *4 | .... .... x... .... | .... .... x... ..x. | x.x. x.x. xxxx xxXX | rest',
   second:'rest *4 | F4:8 D4:8 | E4:8 G4:8 | G4:8 D#5:8 | rest',
   ghost:'x..o x.o. .x.o x..o *4 | o.o. ..oo .o.o ..oo *3 | rest',
   tick:'..x. ..x. ..x. ..x. *4 | xoxo xoxo xoxo xoxo *3 | rest',
   low:'x... .... ..x. .... | x... .... ..x. ..x. | x... .... ..x. .... | x... .... ..x. .xx. | x... .... ..x. .... | x... .... ..x. ..x. | x... x... x.x. x.x. | rest'
  },
  moon:{
   chords:'Em | Bm7/D | C#m7b5 | Em/C | Am7 | G/B | F | B7',
   lead:`E5:7 .:1 G5:7 .:1                  | F#5:3 .:1 B5:10 .:2
         .:2 B5:2 C#6:2 B5:2 G5:4 E5:4      | G5:6 ~F#5:2 E5:6 .:2
         A5:7 .:1 C6:7 .:1                  | B5:3 .:1 D6:10 .:2
         .:2 C6:2 B5:2 C6:2 A5:4 F5:4       | F#5:6 ~G5:2 D#5:6 .:2`,
   second:`B4:8 E5:8 | D5:4 F#5:12 | G4:8 B4:8 | E5:8 B4:8 | C5:8 E5:8 | D5:4 G5:12 | A4:8 C5:8 | D#5:8 A4:8`,
   bass:`E2!:4 .:2 E2!:3 .:1 B2!:2 ~G2:2 ~F#2:2    | D2!:4 .:2 D2!:3 .:1 A2!:2 ~F#2:2 ~D2:2
         C#2!:4 .:2 C#2!:3 .:1 G2!:2 ~E2:2 ~D2:2   | C2!:4 .:2 C2!:3 .:1 G2!:2 ~E2:2 ~B1:2
         A1!:4 .:2 A1!:3 .:1 E2!:2 ~C2:2 ~A1:2     | B1!:4 .:2 B1!:3 .:1 G2!:2 ~D2:2 ~E2:2
         F2!:4 .:2 F2!:3 .:1 C3!:2 ~A2:2 ~F2:2     | B1!:4 .:2 B1!:2 .:2 D#2!:2 F#2!:2 A2!:2`,
   wire:'8:2 10:2 12:2 8:2 10:2 12:2 8:2 10:2',
   pad:'c:16',
   kick:'X... .... ..X. .... | X..x ...x ..X. .... | X... .... ..X. .... | X..x .... ..X. x.x.',
   brush:'.... x..o .o.. x..o | .... x..o .o.. x.o.',
   chuff:'X.o. X.o. X.o. X.o.',
   clack:'x... ...o x... ...o',
   higher:'x... .... .... .... | stop',
   snare:'.... x... .... x... | .... x..o .o.. x... | .... x... .... x... | .... x..o .o.. x..x | .... x... .... x... | .... x..o .o.. x... | .... x... .... x... | .... x..x ..x. xxXX',
   ride:'x.x. x.x. x.x. x.x.',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | stop',
   piston:'8:1 .:1 8:1 .:1 12:1 .:1 8:1 .:1 10:1 .:1 10:1 .:1 12:1 .:1 10:1 .:1',
   ghost:'o.o. ..oo .o.o ..oo',
   tick:'xoxo xoxo xoxo xoxo',
   high:'rest | .... .... .... x.x. | rest | .... .... x..x ....',
   mid:'rest | .... .... ...x .... | rest | .... .... .x.. x...',
   low:'x... .... ..x. .... | x... .... x... ...x'
  },
  brake:{
   chords:'Em | G/D | C | Gm/Bb A7',
   lead:'B4:7 .:1 E5:7 .:1 | F#5:3 .:1 G5:10 .:2 | G5:7 .:1 E5:4 C5:4 | D5:8 C#5:4 E5:2 .:2',
   long:'x... .... x... .... | .... x... .... .... | rest *2',
   toot:'rest | x... .... .... .... | rest *2',
   bass:'E2:12 ~B1:4 | D2:12 ~B1:4 | C2:12 ~G1:4 | Bb1:8 A1:4 C#2:2 E2:2',
   pad:'c:16 *3 | c:8 c:8',
   wire:'8:4 10:4 12:4 10:4',
   kick:'x... .... .... ..x. | x... .... .... .... | x... .... .... ..x. | x... .... x... x.x.',
   brush:'.... .... x... ...o',
   clack:'x... ...o x... ...o',
   chuff:'x... o... x... o... *3 | x.o. x.o. xoxo xxxx',
   snare:'.... .... X... .... | .... .... X... ...o | .... .... X... .... | .... .... X.x. xxXX',
   ride:'x... x... x... x...',
   crash:'x... .... .... .... | stop',
   second:'G4:8 B4:8 | B4:4 D5:12 | E4:8 G4:8 | G4:8 G4:8',
   steam:'.... .... x... .... | rest | .... .... x... .... | rest',
   tick:'x.o. x.o. x.o. x.o.',
   low:'x... .... .... ..x. | x... .... ..x. ..x.',
   mid:'rest | .... .... .... x...',
   high:'rest *3 | .... .... .... .x.x'
  },
  run:{
   chords:'Dm | Am7/C | Bm7b5 | Bbmaj7 | Gm7 | F/A | Ebmaj7 | A7',
   lead:`D5:4 D5:2 D5:2 F5:4 F5:2 F5:2       | E5:2 E5:2 A5:10 .:2
         .:2 A5:2 B5:2 A5:2 F5:2 D5:2 F5:4   | F5:6 ~E5:2 D5:2 F5:2 D5:2 .:2
         G5:4 G5:2 G5:2 Bb5:4 Bb5:2 Bb5:2    | A5:2 A5:2 C6:10 .:2
         .:2 Bb5:2 A5:2 G5:2 Bb5:4 D6:4      | C#6:6 A5:2 E5:4 .:4`,
   second:`D4:3 A4:3 Bb4:2 A4:2 E4:2 F4:4 | C4:4 E4:12 | D4:8 F4:8 | D4:8 F4:8
           G4:3 D5:3 Eb5:2 D5:2 A4:2 Bb4:4 | C5:4 A4:12 | G4:8 Bb4:8 | A4:8 C#5:6 .:2`,
   bass:`D2:2 D2:2 .:2 D2:3 .:1 A2:2 ~F2:2 ~E2:2   | C2:2 C2:2 .:2 C2:3 .:1 G2:2 ~E2:2 ~C2:2
         B1:2 B1:2 .:2 B1:3 .:1 F2:2 ~D2:2 ~C2:2   | Bb1:2 Bb1:2 .:2 Bb1:3 .:1 F2:2 ~D2:2 ~A1:2
         G1:2 G1:2 .:2 G1:3 .:1 D2:2 ~Bb1:2 ~G1:2  | A1:2 A1:2 .:2 A1:3 .:1 F2:2 ~C2:2 ~D2:2
         Eb2:2 Eb2:2 .:2 Eb2:3 .:1 Bb2:2 ~G2:2 ~Eb2:2 | A1:4 .:2 A1:2 .:2 C#2:2 E2:2 G2:2`,
   wire:'8:2 10:2 12:2 8:2 10:2 12:2 8:2 10:2',
   kick:'x... .... ..x. .... | x..x ...x ..x. .... | x... .... ..x. .... | x..x .... ..x. x.x.',
   brush:'.... x..o .o.. x..o | .... x..o .o.. x.o.',
   chuff:'xoxo xoxo xoxo xoxo',
   clack:'x..o x..o x..o x..o',
   snare:'.... x... .... x..o | .... x..o .o.. x... | .... x... .... x..o | .... x..o .o.. x..x | .... x... .... x..o | .... x..o .o.. x... | .... x... .... x..o | .... x.x. x.xx xXXX',
   ride:'x.x. x.x. x.x. x.x.',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | stop',
   piston:'8:1 .:1 8:1 .:1 12:1 .:1 8:1 .:1 10:1 .:1 10:1 .:1 12:1 .:1 10:1 .:1',
   ghost:'o.o. ..oo .o.o ..oo',
   tick:'xoxo xoxo xoxo xoxo',
   high:'rest | .... .... .... x.x. | rest | .... .... x..x ....',
   mid:'rest | .... .... ...x .... | rest | .... .... .x.. x...',
   low:'x... .... ..x. .... | x... .... x... ...x'
  }
 }
}
