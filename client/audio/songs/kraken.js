// Eight Threads: a jig on a sinking deck. Every second bar trades its two swings for three stomps, and the crew shouts them.
// The motif has the same trick in its rhythm: two long, three short. Eight arms rise out of the water, half a tone apart.
import {drum} from '../instruments.js'
import {midi,noteName} from '../score.js'
// The same notes in another key.
const up=(text,by)=>text.replace(/[A-G][#b]?\d/g,note=>noteName(midi(note)+by))
// The swings are sung, the stomps are shouted.
const HAUL=`G4:2 Bb4:2 D5:2 G5:4 F5:2 | F5:3 .:1 C5:3 .:1 A4:3 .:1 | C5:2 E5:2 G5:2 E5:4 D5:2 | D5:3 .:1 Bb4:3 .:1 G4:3 .:1
            G4:2 Bb4:2 D5:2 G5:4 A5:2 | Bb5:3 .:1 G5:3 .:1 Eb5:3 .:1 | F5:2 G5:2 A5:2 C6:4 A5:2 | Bb5:3 .:1 A5:3 .:1 F#5:3 .:1`
const BELOW=`D4:2 G4:2 Bb4:2 D5:4 D5:2 | C5:3 .:1 A4:3 .:1 F4:3 .:1 | G4:2 C5:2 E5:2 C5:4 Bb4:2 | Bb4:3 .:1 G4:3 .:1 D4:3 .:1
             D4:2 G4:2 Bb4:2 D5:4 D5:2 | G5:3 .:1 Eb5:3 .:1 Bb4:3 .:1 | C5:2 C5:2 F5:2 A5:4 F5:2 | D5:3 .:1 C5:3 .:1 A4:3 .:1`
const REEL=`Bb4:1 C5:1 D5:1 F5:1 D5:2 G5:2 D5:2 G5:2 | E5:1 F5:1 G5:1 A5:1 G5:2 E5:2 C5:2 E5:2
            G5:2 F5:1 Eb5:1 Bb4:2 A5:2 G5:1 F5:1 C5:2 | Bb5:2 A5:1 G5:1 F#5:2 G5:4 .:2`
const GALLOP='1:2 1?:1 1?:1 1:2 1:2 1?:1 1?:1 1:2 | 1!:4 1!:4 1!:4'
export default {
 key:'G dorian',bpm:116,beat:6,bar:12,room:1.3,echo:4,
 band:{
  // Two reeds that don't quite agree, as in every accordion that has been to sea.
  reed:{osc:[['pulse',0,.35,.32],['pulse',.13,.3,.32],['saw',-.11,.25]],amp:[.016,.3,.85,.05],cut:[700,3.2,2600,.02,1.2],q:.8,vib:[.003,6.3,.1],gate:.88},
  // Everybody who still has a hand on a rope: hey!
  crew:{osc:[['saw',-.16,.4],['saw',.05,.4],['saw',.2,.4]],amp:[.018,.2,.35,.1],mouth:[[560,2,.6],[1750,4,.4],[2550,6,.2]],gate:.8},
  cannon:drum(1.2,m=>m.thump(0,1.1,170,{to:50,drop:11,v:1}),m=>m.air(0,.7,420,{to:110,type:'lp',v:.9}),m=>m.air(0,.05,1700,{v:.8,q:.7})),
  creak:drum(.8,...Array.from({length:24},(_,i)=>m=>m.osc(.62*(i/24)**1.5,.035,430+i*13,{to:360+i*11,w:'tri',v:.2+.25*Math.sin(i/7.5)}))),
  sea:drum(1.7,m=>m.air(0,1.7,420,{to:1500,v:.6,q:.6,a:1.1,hold:.55}))
 },
 form:'storm verse haul jig lull arms haul2 home',
 lines:{
  bass:{play:'bass',layer:'base',v:.27,low:'E1',duck:.2},
  grit:{play:'grit',layer:'base',v:.2,low:'F2',wet:.08,duck:.15},
  reed:{play:'reed',layer:'base',v:.21,low:'F3',wet:.15,pan:-.3},
  box:{play:'reed',layer:'base',v:.3,echo:.25,wet:.4,pan:.15},
  choir:{play:'choir',layer:'base',v:.15,low:'G3',wet:.5},
  cannon:{play:'cannon',layer:'base',v:.36,wet:.3},
  kick:{play:'kick',layer:'base',v:.45},
  rim:{play:'rim',layer:'base',v:.46,wet:.3,pan:-.2},
  hat:{play:'hat',layer:'base',v:.42,pan:.3},
  creak:{play:'creak',layer:'base',v:.65,wet:.4,pan:.5},
  sea:{play:'sea',layer:'base',v:.5,wet:.2,pan:-.4},
  lead:{play:'lead',layer:'lead',v:.4,echo:.16,wet:.18},
  tune:{play:'reed',layer:'lead',v:.46,wet:.2},
  brass:{play:'brass',layer:'lead',v:.32,wet:.25},
  crew:{play:'crew',layer:'lead',v:.5,low:'G3',wet:.35},
  snare:{play:'snare',layer:'lead',v:.56,wet:.2},
  crash:{play:'crash',layer:'lead',v:.25,wet:.2},
  second:{play:'reed',layer:'heat',v:.38,wet:.2},
  tick:{play:'shaker',layer:'heat',v:1},
  high:{play:'high',layer:'heat',v:.38,wet:.15},
  mid:{play:'mid',layer:'heat',v:.44,wet:.15},
  low:{play:'low',layer:'heat',v:.44,wet:.15}
 },
 parts:{
  storm:{
   chords:'Gm | C Bb F | Gm | Db C D7/F#',
   grit:'G2:2 G2?:1 G2?:1 G2:2 Bb2!:4 A2:2 | C3!:4 Bb2!:4 F2!:4 | G2:2 G2?:1 G2?:1 G2:2 Bb2!:4 C3:2 | Db3!:4 C3!:4 F#2!:4',
   bass:'G1:2 G1?:1 G1?:1 G1:2 Bb1:4 A1:2 | C2:4 Bb1:4 F1:4 | G1:2 G1?:1 G1?:1 G1:2 Bb1:4 C2:2 | Db2:4 C2:4 F#1:4',
   reed:'.:2 c:2 c:2 .:2 c:2 c:2 | c:3 .:1 c:3 .:1 c:3 .:1',
   cannon:'x..... ...... | rest *2 | x... x... x...',
   kick:'x.xx.. ....x. | x...x. ..x...',
   rim:'...... x..... | rest',
   hat:'x.x.x. x.x.x. | x... x... x...',
   tune:'G5:2 D5:2 G5:2 Bb5:4 A5:2 | E5:3 .:1 D5:3 .:1 C5:3 .:1 | G5:2 D5:2 G5:2 Bb5:4 C6:2 | F5:3 .:1 E5:3 .:1 F#5:3 .:1',
   brass:'G3:2 .:4 Bb3!:4 A3:2 | C4!:4 Bb3!:4 F3!:4 | G3:2 .:4 Bb3!:4 C4:2 | Db4!:4 C4!:4 F#3!:4',
   crew:'rest | c:3 .:1 c:3 .:1 c:3 .:1',
   snare:'...... x..... | x... x... x... | ...... x...oo | x... x... x.xX',
   crash:'x..... ...... | rest *3',
   second:'D5:6 D5:6 | G5:3 .:1 F5:3 .:1 A5:3 .:1 | D5:6 D5:6 | Ab5:3 .:1 G5:3 .:1 A5:3 .:1',
   tick:'x.o.o. x.o.o.',
   low:'x..... ....x. | x... x... x...'
  },
  verse:{
   chords:'Gm *2 | C *2 | Eb | Bb/D | C | D7',
   tune:`D5:6 C5:2 Bb4:2 C5:2 | D5:4 G4:4 .:4 | E5:6 D5:2 C5:2 D5:2 | E5:4 G4:4 .:4
         Bb4:2 C5:2 D5:2 Eb5:6 | F5:2 Eb5:2 D5:2 Bb4:6 | C5:2 D5:2 E5:2 G5:4 E5:2 | F#5:4 E5:4 D5:4`,
   crew:'rest | .:8 c:3 .:1 | rest | .:8 c:3 .:1 | rest *3 | c:3 .:1 c:3 .:1 c:3 .:1',
   second:'rest | .:8 D5:2 G5:2 | rest | .:8 E5:2 G5:2 | G4:2 G4:2 Bb4:2 Bb4:6 | D5:2 C5:2 Bb4:2 F4:6 | G4:2 Bb4:2 C5:2 E5:4 C5:2 | A4:4 C5:4 A4:4',
   grit:'1:2 1?:1 1?:1 1:2 .:6 | .:6 1:2 1?:1 1?:1 1:2 | 1:2 1?:1 1?:1 1:2 .:6 | .:6 1:2 1?:1 1?:1 1:2 | 1:2 1?:1 1?:1 1:2 .:6 | .:6 1:2 1?:1 1?:1 1:2 | 1:2 1?:1 1?:1 1:2 .:6 | 1!:4 1!:4 1!:4',
   bass:'1:6 5:4 8:2 | 1:4 5:4 8:4',
   reed:'.:2 c:2 c:2 .:2 c:2 c:2 | .:2 c:2 .:2 c:2 .:2 c:2',
   kick:'x.xx.. ....x. | x...x. ..x...',
   rim:'...... x..... | ...... ..x...',
   hat:'x.x.x. x.x.x. | x... x... x...',
   snare:'...... x..... | ...... ..x... | ...... x..... | ...... ..x.oo | ...... x..... | ...... ..x... | ...... x...oo | x... x... x.xX',
   crash:'x..... ...... | stop',
   tick:'x.o.o. x.o.o.',
   low:'x..... ....x. | ...... ..x...',
   mid:'rest *3 | ...... ....xx | rest *4'
  },
  haul:{
   chords:'Gm | F | C | Gm | Gm | Eb | F | D7',
   lead:HAUL,brass:up(HAUL,-12),second:BELOW,
   crew:'rest | c:3 .:1 c:3 .:1 c:3 .:1',
   grit:GALLOP,
   bass:'1:2 1:1 1:1 1:2 5:2 5:1 5:1 8:2 | 1:4 1:4 1:4',
   reed:'.:2 c:2 c:2 .:2 c:2 c:2 | c:4 c:4 c:4',
   cannon:'x..... ...... | stop',
   kick:'x.xx.x x.xx.x | x...x. ..x.xx',
   rim:'...... x..... | ....x. ..x...',
   hat:'x.x.x. x.x.x. | x.x. x.x. x.x.',
   snare:'...... x..... | x... x... x... | ...... x..... | x... x... x.oo | ...... x..... | x... x... x... | ...... x..... | x... x.xx x.xX',
   crash:'x..... ...... | rest *3 | x..... ...... | rest *3',
   tick:'x.x.x. x.x.x.',
   low:'x..... ...... | x... x... x...',
   high:'rest *3 | ...... ...x.x | rest *3 | ...xx. .x..x.'
  },
  jig:{
   chords:'Gm | F | Eb | D7 | Gm | C | Eb F | Gm',
   tune:`G5:2 F5:1 G5:1 D5:2 Bb4:2 D5:1 C5:1 Bb4:2 | A4:2 C5:1 A4:1 F4:2 A4:2 C5:2 F5:2
         Eb5:2 D5:1 Eb5:1 Bb4:2 G4:2 Bb4:1 C5:1 D5:2 | C5:2 D5:1 C5:1 A4:2 F#4:2 A4:2 C5:2
         ${REEL}`,
   brass:'rest *4 | '+up(REEL,-12),
   second:`rest | .:6 F4:2 A4:2 C5:2 | rest | .:6 D4:2 F#4:2 A4:2 | D5:6 Bb4:6 | C5:6 G4:6 | Bb4:6 C5:6 | D5:6 D5:4 .:2`,
   crew:'rest *3 | .:6 c:3 .:3 | rest *3 | c:3 .:3 c:4 .:2',
   grit:'1!:6 1!:6 *7 | 1!:3 .:3 1!:4 .:2',
   bass:'1:2 5:2 8:2 1:2 5:2 8:2 *6 | 1:2 5:2 8:2 1:2 5:2 8:2 | 1:2 1:2 1:2 1:4 .:2',
   reed:'.:2 c:2 c:2 .:2 c:2 c:2 *7 | rest',
   kick:'x..... x..... | x..... x...x. | x..... x..... | x..... x.x.x. | x..x.. x..x.. *3 | x.x.x. x.....',
   rim:'..x.x. ..x.x.',
   hat:'x.x.x. x.x.x. *7 | rest',
   snare:'x..oo. x..oo. | x..oo. x.xoo. | x..oo. x..oo. | x..oo. x.xxxx | x.oxo. x.oxo. *3 | x.x.x. X.....',
   crash:'x..... ...... | rest *3 | x..... ...... | rest *3',
   tick:'xoxoxo xoxoxo *7 | rest',
   low:'x..... x..... *7 | x.x.x. x.....',
   high:'..x..x ..x..x *7 | rest'
  },
  lull:{
   chords:'Gm | C/G | Gm | Dm/F | Eb *2 | D7sus4 | D7',
   box:`G4:6 D5:6 | E5:4 D5:4 A4:4 | Bb4:12 | .:4 F4:4 A4:4
        Bb4:6 G4:6 | Eb5:4 D5:4 Bb4:4 | G4:6 C5:6 | F#4:6 .:6`,
   choir:'rest *4 | c:12 *4',
   bass:'1:12 *6 | D2:6 D2:6 | D2:2 D2:2 D2:2 D2:2 D2:2 .:2',
   creak:'...x.. ...... | rest *2 | ...... x..... | rest | ..x... ...... | rest *2',
   sea:'x..... ...... | rest *2 | x..... ...... | rest *2 | x..... ...... | rest',
   kick:'x..... ...... *6 | x..... x..... | x.x.x. x.x...',
   rim:'rest | ........x... | rest | ........x... | rest | ........x... | rest *2',
   grit:'rest *6 | D3?:1 D3?:1 D3?:1 D3?:1 D3?:1 D3?:1 D3?:1 D3?:1 D3?:1 D3?:1 D3?:1 D3?:1 | D3:1 D3:1 D3:1 D3:1 D3:1 D3:1 D3!:1 D3!:1 D3!:1 D3!:1 .:2',
   brass:'G3:12 | G3:12 | .:6 D4:6 | A3:12 | Bb3:12 | Bb3:6 Eb4:6 | .:6 G4:6 | F#4:4 A4:4 C5:2 .:2',
   snare:'o.oo.. ...... *6 | o..... o..... | oooooo xxxX..',
   tune:'rest *2 | .:6 G5:2 F5:2 D5:2 | rest *2 | .:8 F5:2 Eb5:2 | rest *2',
   second:'D4:12 | C4:12 | D4:12 | F4:6 D4:6 | G4:6 Eb4:6 | G4:12 | G4:6 G4:6 | A4:4 C5:4 D5:2 .:2',
   low:'x.x... ....x. *6 | x.x... x.x... | x.x.x. x.xx..',
   mid:'rest *7 | .x.x.x .x....'
  },
  arms:{
   chords:'Gm | G7/B | Eb | D7 | Bb | Bb7/D | F | E7',
   grit:`G2!:3 G#2!:3 A2!:3 Bb2!:3 | B2!:3 C3!:3 Db3!:3 D3!:3 | Eb3:2 Eb3?:1 Eb3?:1 Eb3:2 Eb3:2 Eb3?:1 Eb3?:1 Eb3:2 | D3!:4 D3!:4 D3!:4
         Bb2!:3 B2!:3 C3!:3 Db3!:3 | D3!:3 Eb3!:3 E3!:3 F3!:3 | F3:2 F3?:1 F3?:1 F3:2 F3:2 F3?:1 F3?:1 F3:2 | E3!:4 E3!:4 E3!:4`,
   bass:`G1:3 G#1:3 A1:3 Bb1:3 | B1:3 C2:3 Db2:3 D2:3 | Eb2:2 Eb2:1 Eb2:1 Eb2:2 Eb2:2 Eb2:1 Eb2:1 Eb2:2 | D2:4 D2:4 D2:4
         Bb1:3 B1:3 C2:3 Db2:3 | D2:3 Eb2:3 E2:3 F2:3 | F2:2 F2:1 F2:1 F2:2 F2:2 F2:1 F2:1 F2:2 | E2:4 E2:4 E2:4`,
   brass:`G3!:3 G#3!:3 A3!:3 Bb3!:3 | B3!:3 C4!:3 Db4!:3 D4!:3 | Eb4:6 G4:6 | F#4:4 A4:4 D4:4
          Bb3!:3 B3!:3 C4!:3 Db4!:3 | D4!:3 Eb4!:3 E4!:3 F4!:3 | F4:6 A4:6 | G#4:4 B4:4 E4:4`,
   lead:'rest *2 | G5:6 ~Bb5:6 | A5:4 F#5:4 D5:4 | rest *2 | A5:6 ~C6:6 | B5:4 G#5:4 E5:4',
   crew:'rest *3 | c:3 .:1 c:3 .:1 c:3 .:1 | rest *3 | c:3 .:1 c:3 .:1 c:3 .:1',
   second:'G4:3 G#4:3 A4:3 Bb4:3 | B4:3 C5:3 Db5:3 D5:3 | Bb4:6 Eb5:6 | D5:4 C5:4 A4:4 | Bb4:3 B4:3 C5:3 Db5:3 | D5:3 Eb5:3 E5:3 F5:3 | F5:6 A5:6 | G#5:4 E5:4 D5:4',
   reed:'rest *2 | .:2 c:2 c:2 .:2 c:2 c:2 | c:4 c:4 c:4',
   cannon:'x..... ...... | rest *3 | x..... ...... | rest *3',
   creak:'x..... ...... | rest *3',
   kick:'x..x.. x..x.. *2 | x.xx.x x.xx.x | x...x. ..x.xx',
   rim:'rest *2 | ...... x..... | ....x. ..x...',
   hat:'x..x.. x..x.. *2 | x.x.x. x.x.x. | x... x... x...',
   snare:'x..x.. x..x.. | x..x.. x.xxxx | ...... x..... | x... x... x.xx | x..x.. x..x.. | x..x.. x.xxxx | ...... x..... | x..x xxxx xXXX',
   crash:'x..... ...... | rest | x..... ...... | rest',
   tick:'xoxxox xoxxox *2 | x.x.x. x.x.x. | x.x. x.x. x.x.',
   low:'x..x.. x..x.. *2 | x..... ...... | x... x... x...',
   high:'rest | ...... .xx.xx | rest | ...... ...... | rest | ...... .xx.xx | rest | .xx..x x.....'
  },
  haul2:{
   chords:'Am | G | D | Am | Am | F | G | E7',
   lead:up(HAUL,2),brass:up(HAUL,-10),second:up(BELOW,2),
   crew:'rest | c:3 .:1 c:3 .:1 c:3 .:1',
   grit:GALLOP,
   bass:'1:2 1:1 1:1 1:2 5:2 5:1 5:1 8:2 | 1:4 8:4 1:4',
   reed:'c:1 .:1 c:1 .:1 c:1 .:1 c:1 .:1 c:1 .:1 c:1 .:1 | c:4 c:4 c:4',
   cannon:'x..... ...... | rest *3',
   kick:'xxxx.x xxxx.x | x.xxx. xxx.xx',
   rim:'...... x..... | ....x. ..x...',
   hat:'x.x.x. x.x.x. | x.x. x.x. x.x.',
   snare:'...x.. x..x.. | x... x... x... | ...x.. x..x.. | x... x... x.xx | ...x.. x..x.. | x... x... x... | ...x.. x..x.. | x... x.xx xxXX',
   crash:'x..... ...... | rest *3',
   tick:'xoxoxo xoxoxo',
   low:'x..... ...... | x... x... x...',
   mid:'....x. ....x. | rest',
   high:'rest *3 | ...... ...x.x'
  },
  home:{
   chords:'Am | D | F | C/E | Am | D | Eb | D7',
   lead:'A4:6 E5:6 | F#5:4 E5:4 B4:4 | C5:12 | G5:4 E5:4 C5:4 | A5:6 E5:6 | F#5:4 E5:4 A5:4 | G5:6 Bb5:6 | A5:4 F#5:4 D5:4',
   brass:'A3:6 E4:6 | F#4:4 E4:4 B3:4 | C4:6 F4:6 | E4:4 G4:4 E4:4 | A3:6 C4:6 | A3:4 D4:4 F#4:4 | Eb4:6 G4:6 | F#4:4 A4:4 D4:4',
   tune:'rest *2 | .:6 A5:2 G5:2 F5:2 | rest *3 | .:6 G5:2 F5:2 Eb5:2 | rest',
   second:'C5:6 C5:6 | D5:4 C5:4 A4:4 | F4:6 A4:6 | C5:4 G4:4 E4:4 | C5:6 C5:6 | D5:4 A4:4 D5:4 | Bb4:6 Eb5:6 | D5:4 C5:4 A4:4',
   crew:'rest | c:3 .:1 c:3 .:1 c:3 .:1',
   choir:'c:12',
   grit:'1!:6 1!:6 | 1!:4 1!:4 1!:4',
   bass:'1:2 1:1 1:1 1:2 1:2 1:1 1:1 1:2 | 1:4 1:4 1:4',
   reed:'c:1 .:1 c:1 .:1 c:1 .:1 c:1 .:1 c:1 .:1 c:1 .:1 | c:4 c:4 c:4',
   cannon:'x..... ...... | rest *3',
   kick:'xxxxxx xxxxxx | x...x. ..x...',
   rim:'...... x..... | ....x. ..x...',
   hat:'x.x.x. x.x.x. | x... x... x...',
   snare:'...... x..... | x... x... x... | ...... x..... | x... x... x.oo | ...... x..... | x... x... x... | ...... x..... | x... x.xx xXXX',
   crash:'x..... ...... | rest',
   tick:'x.x.x. x.x.x.',
   low:'x..... ....xx | x... x... x...',
   mid:'....xx ...... | rest'
  }
 }
}
