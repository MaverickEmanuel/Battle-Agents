// All Green: every check has passed, and the whole street comes out. The brass opens with the motif in major, and the crowd claps
// where the tune takes a breath. The middle is the sunny side of the march, and one half tone in the tune lifts everybody a step up.
import {drum} from '../instruments.js'
import {midi,noteName} from '../score.js'
const up=(text,by)=>text.replace(/[A-G][#b]?\d/g,n=>noteName(midi(n)+by))
const TUNE=`D5:3 .:1 D5:2 G5:5 .:1 A5:2 B5:2     | .:4 A5:3 .:1 G5:5 .:3
            E5:3 .:1 E5:2 A5:5 .:1 B5:2 C6:2     | .:4 B5:3 .:1 A5:5 .:3
            C6:3 .:1 B5:2 A5:2 G5:4 E5:2 G5:2    | Bb5:6 G5:2 E5:4 G5:4
            B5:3 .:1 D6:4 B5:4 G#5:4             | `
export default {
 key:'G major',bpm:140,room:1.1,
 band:{
  tuba:{osc:[['tri',0,.8],['saw',0,.4]],amp:[.012,.2,.55,.05],cut:[170,2.4,900,.01,.12],q:1,drive:1.3,gate:.8},
  // The street shouts hey.
  hey:{osc:[['saw',-.15,.4],['saw',0,.4],['saw',.15,.4]],amp:[.012,.16,.35,.1],mouth:[[560,1.8,.6],[1750,3.2,.4],[2600,5,.2]],gate:.9},
  crowd:drum(.32,...Array.from({length:14},(_,i)=>m=>m.air((i*i*.37)%1*.045,.05+i%4*.03,1100+i*331%1300,{v:.42,q:1.2}))),
  cheer:drum(1.7,...[[760,.5],[1150,.42],[2300,.2]].map(([f,v],i)=>m=>m.air(0,1.7,f,{to:f*1.12,v,q:2.4,a:.18+i*.05,hold:.25})))
 },
 form:'fanfare A trio A2',
 lines:{
  lead:{play:'lead',layer:'base',v:.3,echo:.16,wet:.18},
  brass:{play:'brass',layer:'base',v:.3,wet:.22,pan:-.2},
  second:{play:'brass',layer:'base',v:.23,wet:.22,pan:.3},
  piccolo:{play:'flute',layer:'base',v:.2,echo:.14,wet:.25,pan:.4},
  bell:{play:'bell',layer:'base',v:.2,echo:.3,wet:.4,pan:.2},
  stab:{play:'brass',layer:'base',v:.075,low:'G3',wet:.25,pan:-.35},
  hey:{play:'hey',layer:'base',v:.22,low:'D4',wet:.35},
  bass:{play:'tuba',layer:'base',v:.38,low:'E1',duck:.15},
  kick:{play:'kick',layer:'base',v:.5},
  snare:{play:'snare',layer:'base',v:.4,wet:.16},
  crowd:{play:'crowd',layer:'base',v:.52,wet:.35,pan:.1},
  open:{play:'open',layer:'base',v:.2,pan:.3},
  crash:{play:'crash',layer:'base',v:.2,wet:.2,pan:-.2},
  cheer:{play:'cheer',layer:'base',v:.26,wet:.4}
 },
 parts:{
  fanfare:{
   chords:'G | C/G | Eb F | G/D D7',
   brass:`G4:3 D5:3 E5:2 D5:2 A4:2 B4:4  | .:2 C5:1 D5:1 E5:4 G5:7 .:1
          G5:2 Eb5:2 Bb4:4 A5:2 F5:2 C5:4 | D5:2 G5:2 B5:4 A5:4 F#5:3 .:1`,
   second:`D4:3 B4:3 C5:2 B4:2 F#4:2 G4:4 | .:2 G4:1 B4:1 C5:4 E5:7 .:1
           Eb5:2 Bb4:2 G4:4 F5:2 C5:2 A4:4 | B4:4 D5:4 F#5:4 C5:3 .:1`,
   stab:'c:3 .:5 c:2 .:2 c:4 | .:4 c:4 c:8 | c:4 .:4 c:4 .:4 | c:8 c:4 c:3 .:1',
   bell:'.:8 G5:2 B5:2 D6:4 | rest *3',
   bass:'G1:3 D2:3 E2:2 D2:2 A1:2 B1:4 | C2:4 C2:4 G1:4 C2:4 | Eb2:4 Eb2:2 Eb2:2 F2:4 F2:2 F2:2 | D2:4 D2:4 D2:2 D2:2 D2:2 F#2:2',
   kick:'x..x ..x. x... x... | x... x... x... x... | x... x... x... x... | x... x... x.x. x.x.',
   snare:'x..x ..x. x.x. xxxx | x... xoox x... xxxx | X.oo x.oo X.oo x.oo | X.rr x.rr xrxr rrrX',
   crowd:'x... .... .... .... | rest | x... .... x... .... | x... x... x.x. x.x.',
   crash:'x... .... .... .... | rest | x... .... x... .... | rest',
   cheer:'x... .... .... .... | rest *3'
  },
  A:{
   chords:'G | D/F# G | Am | E/G# Am | C | C#dim7 | G/D E7 | Am7 D7',
   lead:TUNE+'A5:3 .:1 C6:2 B5:2 A5:4 F#5:4',
   brass:up(TUNE,-12)+'A4:3 .:1 C5:2 B4:2 A4:4 F#4:4',
   bell:'rest | F#5:2 A5:2 .:12 | rest | G#5:2 B5:2 .:12 | rest *4',
   hey:'rest | .:4 c:3 .:1 c:3 .:5 | rest | .:4 c:3 .:1 c:3 .:5 | rest *4',
   stab:'rest *4 | .:4 c:2 .:6 c:2 .:2 | .:4 c:2 .:6 c:2 .:2 | .:4 c:2 .:2 .:4 c:2 .:2 *2',
   bass:`1:3 .:1 5:2 8:3 .:1 5:2 3:2 1:2 | 1:3 .:1 1:3 .:1 G2:3 .:1 D2:2 B1:2 | 1:3 .:1 5:2 8:3 .:1 5:2 3:2 1:2 | 1:3 .:1 1:3 .:1 A2:3 .:1 E2:2 D2:2
         C2:3 .:1 G1:2 C2:3 .:1 E2:2 G2:2 C2:2 | C#2:3 .:1 G1:2 C#2:3 .:1 E2:2 G2:2 C#2:2 | D2:3 .:1 B1:2 D2:2 E2:3 .:1 B1:2 G#1:2 | A1:3 .:1 E2:2 A1:2 D2:3 .:1 C2:2 F#1:2`,
   kick:'x... ..x. ..x. .... | x... x... x... ..x.',
   crowd:'x... ..x. .... x... | .... x... x... ....',
   snare:'o.oo x.oo o.oo x.ox | o.oo X... X.oo xoxx | o.oo x.oo o.oo x.ox | o.oo X... X.oo xoxx | o.oo x.oo o.oo x.ox *3 | x.oo x.oo xoxo xxrX',
   open:'..x. ..x. ..x. ..x.',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | rest *3'
  },
  trio:{
   chords:'C | Em7/B | F/A | G7 | C/E | F | D7/F# | G E7',
   second:`G4:6 A4:2 G4:4 E5:4 | D5:6 C5:2 B4:7 .:1 | A4:6 B4:2 A4:4 F5:4 | E5:4 D5:4 B4:4 .:4
           G4:6 A4:2 G4:4 E5:4 | G5:6 F5:2 C5:7 .:1 | A4:4 C5:4 F#5:8     | G5:8 G#5:7 .:1`,
   piccolo:`rest | .:8 G5:1 A5:1 B5:1 C6:1 D6:3 .:1 | rest | .:10 G5:1 A5:1 B5:1 C6:1 D6:1 B5:1
            C5:3 G5:3 A5:2 G5:2 D5:2 E5:4 | .:8 F5:1 G5:1 A5:1 Bb5:1 C6:3 .:1 | .:8 D5:1 E5:1 F#5:1 G5:1 A5:2 C6:2 | B5:2 D6:2 B5:2 G5:2 E5:1 G#5:1 B5:1 D6:1 E6:3 .:1`,
   stab:'.:4 c:2 .:6 c:2 .:2 *7 | .:4 c:2 .:2 c:2 c:2 c:2 .:2',
   bass:`C2:3 .:5 G1:3 .:5 | B1:3 .:5 E2:3 .:5 | A1:3 .:5 F1:3 .:5 | G1:3 .:5 D2:3 .:1 F2:2 D2:2
         E2:3 .:5 C2:3 .:5 | F2:3 .:5 C2:3 .:5 | F#2:3 .:5 D2:3 .:1 E2:2 F#2:2 | G2:3 .:1 G2:2 F2:2 E2:2 .:2 G#1:2 B1:2`,
   kick:'x... .... x... .... *7 | x... x... x.x. x.x.',
   snare:'.... o..o .... o.oo *6 | o.oo o.oo x.oo x.oo | x.xo x.xo xrxr rrrX',
   crowd:'.... x... .... x...',
   open:'..x. ..x. ..x. ..x.',
   crash:'x... .... .... .... | stop'
  },
  A2:{
   chords:'A | E/G# A | Bm | F#/A# Bm | D | D#dim7 | A/E F#7 | Bm7 D7',
   lead:up(TUNE,2)+'B5:3 .:1 D6:2 C#6:2 C6:4 A5:4',
   brass:up(TUNE,-10)+'B4:3 .:1 D5:2 C#5:2 C5:4 A4:4',
   second:`C#4:3 .:1 C#4:2 E4:5 .:1 E4:4     | .:4 G#4:3 .:1 A4:5 .:3
           D4:3 .:1 D4:2 F#4:5 .:1 F#4:4     | .:4 A#4:3 .:1 B4:5 .:3
           A4:3 .:1 F#4:4 A4:4 F#4:4         | A4:6 F#4:2 D#4:4 F#4:4
           E5:3 .:1 E5:4 C#5:4 A#4:4         | D5:3 .:1 F#5:2 E5:2 F#5:4 D5:4`,
   piccolo:`.:4 A5:1 C#6:1 E6:1 C#6:1 A5:1 C#6:1 E6:1 C#6:1 A5:2 .:2 | rest | .:4 B5:1 D6:1 F#6:1 D6:1 B5:1 D6:1 F#6:1 D6:1 B5:2 .:2 | rest
            .:8 F#5:1 A5:1 D6:1 A5:1 F#5:1 A5:1 D6:2 | .:8 F#5:1 A5:1 C6:1 A5:1 F#5:1 A5:1 C6:2 | rest *2`,
   bell:'rest | G#5:2 B5:2 .:12 | rest | A#5:2 C#6:2 .:12 | rest *4',
   hey:'rest | .:4 c:3 .:1 c:3 .:5 | rest | .:4 c:3 .:1 c:3 .:5 | rest *4',
   stab:'rest *4 | .:4 c:2 .:6 c:2 .:2 | .:4 c:2 .:6 c:2 .:2 | .:4 c:2 .:2 .:4 c:2 .:2 *2',
   bass:`1:3 .:1 5:2 8:3 .:1 5:2 3:2 1:2 | 1:3 .:1 1:3 .:1 A2:3 .:1 E2:2 C#2:2 | 1:3 .:1 5:2 8:3 .:1 5:2 3:2 1:2 | 1:3 .:1 1:3 .:1 B2:3 .:1 F#2:2 E2:2
         D2:3 .:1 A1:2 D2:3 .:1 F#2:2 A2:2 D2:2 | D#2:3 .:1 A1:2 D#2:3 .:1 F#2:2 A2:2 D#2:2 | E2:3 .:1 C#2:2 E2:2 F#2:3 .:1 C#2:2 A#1:2 | B1:3 .:1 F#2:2 B1:2 D2:3 .:1 C2:2 F#1:2`,
   kick:'x... ..x. ..x. .... | x... x... x... ..x.',
   crowd:'x... ..x. .... x... | .... x... x... ....',
   snare:'o.oo x.oo o.oo x.ox | o.oo X... X.oo xoxx | o.oo x.oo o.oo x.ox | o.oo X... X.oo xoxx | o.oo x.oo o.oo x.ox *3 | x.oo x.oo xrxr rrXX',
   open:'..x. ..x. ..x. ..x.',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | rest *3',
   cheer:'x... .... .... .... | stop'
  }
 }
}
