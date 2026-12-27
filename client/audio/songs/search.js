// Pending Promise: somebody tiptoes up a staircase in the dark, and the clock counts along. Every four bars are a minor third
// higher, so after four floors the stairs are back where they began. The motif walks in the bass, and the last note never lands.
import {drum} from '../instruments.js'
import {midi,noteName} from '../score.js'
const up=(text,by)=>text.replace(/[A-G][#b]?\d/g,n=>noteName(midi(n)+by))
// Four quick notes to a beat, a bar of each group.
const run=(...groups)=>groups.map(g=>Array(4).fill(g).join(' ')).join(' | ')
// One floor: the tune, which ends with a question, somebody who is right behind, and the feet.
const TUNE=`.:2 F#4:1 A4:1 B4:1 .:3 D5:1 .:1 C#5:1 .:1 B4:1 .:3           | .:2 F#4:1 A4:1 B4:1 .:3 D5:1 .:1 E5:1 .:1 G#4:1 .:3
            .:2 F#4:1 A4:1 B4:1 .:1 C#5:1 .:1 D5:1 .:1 E5:1 .:1 F#5:1 .:1 E5:1 D5:1 | C#5:1 .:3 E5:1 .:3 G5:3 ~G#5:1 ~A5:2 .:2`
const BEHIND=`.:5 F#4:1 A4:1 B4:1 .:5 F#5:1 D5:1 .:1      | .:5 F#4:1 A4:1 B4:1 .:5 B4:1 E5:1 .:1
              .:5 B4:1 .:1 C#5:1 .:1 D5:1 .:1 E5:1 .:1 F#5:1 E5:1 D5:1 | .:2 C#5:1 .:3 E5:1 .:1 G5:3 ~G#5:1 ~A5:2 .:2`
const FEET=`B1:1 .:2 F#2:1 .:2 G#2:1 .:1 F#2:1 .:1 C#2:1 .:1 D2:2 .:2     | E2:1 .:2 B2:1 .:2 D3:1 .:1 B2:1 .:1 G#2:1 .:1 E2:2 .:2
            B1:1 .:2 F#2:1 .:2 A2:1 .:1 F#2:1 .:1 E2:1 .:1 D2:2 .:2       | A1:1 .:2 E2:1 .:2 G2:1 .:1 E2:1 .:1 A1:1 .:1 C#2:2 .:2`
export default {
 key:'B dorian, and up',bpm:129,room:1.2,
 band:{
  reed:{osc:[['pulse',0,.55,.5],['tri',0,.35]],amp:[.014,.2,.75,.05],cut:[420,3.2,1100,.012,.3],q:.9,vib:[.006,5.2,.2],gate:.86},
  pizz:{osc:[['tri',0,.8],['saw',0,.3]],amp:[.002,.13,0,.06],cut:[280,2.6,2500,.002,.045],q:1.3,gate:1},
  foot:{osc:[['tri',0,.8],['saw',0,.35]],amp:[.003,.16,.12,.06],cut:[170,2.5,1500,.002,.05],q:1.3,gate:1},
  blip:{osc:[['sine',0,.8]],amp:[.004,.2,0,.2],gate:1},
  tick:drum(.06,m=>{m.osc(0,.028,2620,{to:2480,w:'tri',v:.6});m.osc(0,.05,1310,{w:'sine',v:.35});m.air(0,.005,5000,{v:.5})}),
  tock:drum(.07,m=>{m.osc(0,.035,1960,{to:1840,w:'tri',v:.6});m.osc(0,.06,980,{w:'sine',v:.4});m.air(0,.005,3800,{v:.45})})
 },
 form:'one two three four wait',
 lines:{
  lead:{play:'reed',layer:'base',v:.34,echo:.14,wet:.22,pan:-.1},
  pizz:{play:'pizz',layer:'base',v:.36,echo:.18,wet:.25,pan:.35},
  brass:{play:'brass',layer:'base',v:.17,wet:.25,pan:-.3},
  stab:{play:'pizz',layer:'base',v:.17,low:'F#3',wet:.3,pan:-.45},
  bell:{play:'bell',layer:'base',v:.24,echo:.34,wet:.5,pan:.15},
  blip:{play:'blip',layer:'base',v:.2,echo:.5,wet:.6,pan:.6},
  pad:{play:'pad',layer:'base',v:.07,low:'F#3',wet:.4},
  bass:{play:'foot',layer:'base',v:.62,low:'E1',wet:.06},
  kick:{play:'kick',layer:'base',v:.46},
  tick:{play:'tick',layer:'base',v:.34,wet:.2,pan:-.3},
  tock:{play:'tock',layer:'base',v:.34,wet:.2,pan:.3},
  rim:{play:'rim',layer:'base',v:.26,wet:.3,pan:.2},
  shaker:{play:'shaker',layer:'base',v:.4,pan:-.25},
  snare:{play:'snare',layer:'base',v:.22,wet:.2},
  low:{play:'low',layer:'base',v:.4,wet:.3}
 },
 parts:{
  one:{
   chords:'Bm7 | E9 | Bm7 | A7',
   lead:up(TUNE,-12),
   bass:FEET,
   blip:'.:14 F#6:2 | rest *3',
   tick:'x... .... x... ....',
   tock:'.... x... .... x...',
   kick:'x... .... .... .... | rest | x... .... .... .... | rest'
  },
  two:{
   chords:'Dm7 | G9 | Dm7 | C7',
   lead:up(TUNE,-9),
   pizz:'rest | .:14 A5:1 B5:1 | rest | .:12 E5:1 G5:1 Bb5:1 C6:1',
   stab:'.:6 c:1 .:7 c:1 .:1',
   bass:up(FEET,3),
   blip:'.:14 A5:2 | rest *3',
   tick:'x... .... x... ....',
   tock:'.... x... .... x...',
   kick:'x... .... x... ....',
   rim:'.... ..x. .... ..x. | .... ..x. .... .xx.'
  },
  three:{
   chords:'Fm7 | Bb9 | Fm7 | Eb7',
   lead:up(TUNE,-6),
   pizz:up(BEHIND,6),
   stab:'.:6 c:1 .:7 c:1 .:1',
   pad:'c:16',
   bass:up(FEET,-6),
   blip:'.:14 C6:2 | rest *3',
   tick:'x.o. x.o. x.o. x.o.',
   tock:'..x. ..x. ..x. ..x.',
   kick:'x..x .... x... ....',
   rim:'.... ..x. .... ..x. | .... ..x. .... .xx.',
   shaker:'..x. ..x. ..x. ..x.'
  },
  four:{
   chords:'G#m7 | C#9 | G#m7 | A#dim7/F#',
   lead:up(TUNE,-3),
   brass:up(TUNE,-15),
   pizz:run('G#4:1 B4:1 D#5:1 F#5:1','C#5:1 F5:1 G#5:1 B5:1','D#5:1 F#5:1 G#5:1 B5:1','E5:1 G5:1 A#5:1 C#6:1'),
   stab:'.:6 c:1 .:7 c:1 .:1',
   pad:'c:16',
   bass:up(FEET,-3),
   tick:'x.o. x.o. x.o. x.o.',
   tock:'..x. ..x. ..x. ..x.',
   kick:'x..x .... x..x .... *3 | x... x... x.x. x...',
   rim:'.... ..x. .... ..x. | .... ..x. .... .xx.',
   shaker:'oxoX oxoX oxoX oxoX',
   snare:'.... x... .... x... *3 | oooo xxxx xxxx X...'
  },
  wait:{
   chords:'G6 | Bm/G | Em/C# *2 | F#7sus4 *2 | A#dim7/F# *2',
   bell:'G4:3 D5:3 E5:2 D5:2 A4:2 B4:4 | rest *7',
   blip:'rest | .:6 F#6:2 .:8 | rest | .:6 G5:2 .:8 | rest | .:6 F#6:2 .:8 | rest *2',
   pad:'c:16 *6 | rest *2',
   pizz:`rest *2 | .:2 E4:1 G4:1 B4:1 .:3 C#5:1 .:1 B4:1 .:1 G4:1 .:3 | .:2 E4:1 G4:1 B4:1 .:1 C#5:1 .:1 E5:1 .:1 G5:1 .:1 B5:1 .:3
         F#4:1 .:1 B4:1 .:1 C#5:1 .:1 E5:1 .:1 F#4:1 .:1 B4:1 .:1 C#5:1 .:1 E5:1 .:1 | B4:1 .:1 C#5:1 .:1 E5:1 .:1 F#5:1 .:1 B4:1 C#5:1 E5:1 F#5:1 B4:1 C#5:1 E5:1 F#5:1
         G5:1 .:3 E5:1 .:3 C#5:1 .:3 A#4:1 .:3 | rest`,
   lead:'rest *6 | rest | .:4 C#4:1 .:1 E4:1 .:1 A#4:6 .:2',
   bass:`G1:2 .:14 | rest | C#2:2 .:14 | rest | F#1:1 .:7 F#1:1 .:7 | F#1:1 .:3 F#1:1 .:3 F#1:1 .:1 F#1:1 .:1 F#1:1 .:1 F#1:1 .:1 | F#1:2 .:14 | rest`,
   tick:'x... .... x... ....',
   tock:'.... x... .... x... *7 | .... x... .... ....',
   low:'x... .... .... .... | rest | x... .... .... .... | rest *5',
   shaker:'rest *4 | ..x. ..x. ..x. ..x. | oxox oxox oxox oxox | rest *2'
  }
 }
}
