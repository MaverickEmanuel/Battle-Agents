// Kernel Panic: the machine has read your code and is not impressed. Its riff counts in fives, so nobody can count along.
// The monks sing the motif, first the right way up and then upside down. Then nothing. Then everything, and half a tone higher.
import {drum} from '../instruments.js'
import {midi,noteName} from '../score.js'
// The same notes in another key.
const up=(text,by)=>text.replace(/[A-G][#b]?\d/g,note=>noteName(midi(note)+by))
// The riff, two bars of it: five fives and a seven. One guitar hits above, the other one mutes its strings below, and two feet follow.
const HITS='C3!:2 .:3 Eb3!:2 .:3 C3!:2 .:3 Gb3!:1 | _:1 .:3 F3!:2 .:3 Eb3!:2 Db3!:2 B2!:2 .:1'
const MUTES='.:2 C2:1 C2?:1 C2:1 .:2 C2:1 C2?:1 C2:1 .:2 C2:1 C2?:1 C2:1 .:1 | .:1 C2:1 C2?:1 C2:1 .:2 C2:1 C2?:1 C2:1 .:6 C2:1'
const LOW='C2:2 C2:1 C2?:1 C2:1 Eb2:2 C2:1 C2?:1 C2:1 C2:2 C2:1 C2?:1 C2:1 Gb2:1 | _:1 C2:1 C2?:1 C2:1 F2:2 C2:1 C2?:1 C2:1 Eb2:2 Db2:2 B1:2 C2:1'
const FEET='x.xo xx.x oxx. xoxx | .xox x.xo xx.x .x.x'
const TOMS='x... .x.. ..x. ...x | .... x... .x.x .x..'
const SNARL='C4:3 .:1 C4:2 Eb4:2 D4:4 .:2 C4:2 | Gb4!:4 ~F4:4 Eb4:4 .:4'
const CRY=`G5:4 C6:1 B5:1 C6:4 G5:6 | Gb5:4 Bb5:1 A5:1 Bb5:4 Eb5:6 | F5:4 Ab5:1 G5:1 Ab5:4 Db5:6 | D5:3 F5:3 Ab5:2 G5:4 .:4
           G5:4 C6:1 B5:1 C6:4 G5:6 | Ab5:4 B5:1 Bb5:1 B5:4 Eb5:6 | Ab5:4 Db6:1 C6:1 Db6:4 F5:6 | G5:3 B5:3 D6:6 .:4`
const UNDER=`Eb5:4 G5:1 F5:1 G5:4 C5:6 | Eb5:4 Gb5:1 F5:1 Gb5:4 Bb4:6 | Db5:4 F5:1 Eb5:1 F5:4 Ab4:6 | B4:3 D5:3 F5:2 D5:4 .:4
             Eb5:4 G5:1 F5:1 G5:4 C5:6 | Eb5:4 Ab5:1 G5:1 Ab5:4 B4:6 | F5:4 Ab5:1 G5:1 Ab5:4 Db5:6 | D5:3 G5:3 B5:6 .:4`
export default {
 key:'C minor',bpm:164,room:.8,
 band:{
  // Tight enough for two feet.
  kick:drum(.17,m=>{m.thump(0,.16,230,{to:50,drop:42,v:1});m.osc(0,.03,420,{to:120,w:'tri',v:.4});m.air(0,.007,3400,{v:.7})}),
  clank:drum(.3,...[[1,.13,.4],[1.72,.1,.3],[2.61,.25,.22],[4.13,.2,.14]].map(([r,d,v])=>m=>m.bell(0,d,410*r,{ratio:1.37,idx:1.4,v})),m=>m.air(0,.09,2100,{v:.7,q:.7})),
  mute:{osc:[['saw',0,.7],['saw',.07,.4],['saw',7.02,.35],['tri',0,.4]],amp:[.001,.09,.3,.025],cut:[170,2.4,3600,.001,.045],q:1.1,drive:5,gate:.75,wide:.7},
  axe:{osc:[['saw',0,.6],['pulse',.05,.4,.4,.08],['tri',-12,.2]],amp:[.003,.6,.82,.08],cut:[800,2.6,2600,.004,.5],q:1,drive:3.2,vib:[.012,6.2,.17],gate:.96},
  alarm:{osc:[['pulse',0,.5,.5],['pulse',.09,.3,.25]],amp:[.004,.2,.85,.03],cut:[500,1.6,600,.01,.2],q:1.6,drive:2,gate:.9}
 },
 form:'boot threat cry panic solo last fall',
 lines:{
  bass:{play:'bass',layer:'base',v:.3,low:'E1',duck:.2},
  mute:{play:'mute',layer:'base',v:.26,low:'F#1',duck:.15},
  grit:{play:'grit',layer:'base',v:.17,low:'B2',wet:.08,duck:.15},
  choir:{play:'choir',layer:'base',v:.12,low:'G3',wet:.5},
  monk:{play:'choir',layer:'base',v:.3,wet:.5},
  alarm:{play:'alarm',layer:'base',v:.09,wet:.3,echo:.2,pan:.35},
  // The only thing still running, one beat before the drop.
  blip:{play:'pluck',layer:'base',v:.3},
  kick:{play:'kick',layer:'base',v:.54},
  clank:{play:'clank',layer:'base',v:.5,wet:.25,pan:-.2},
  hat:{play:'hat',layer:'base',v:.4,pan:.3},
  lead:{play:'lead',layer:'lead',v:.36,echo:.16,wet:.18},
  axe:{play:'axe',layer:'lead',v:.27,echo:.2,wet:.2},
  brass:{play:'brass',layer:'lead',v:.34,wet:.25},
  snare:{play:'snare',layer:'lead',v:.6,wet:.18},
  crash:{play:'crash',layer:'lead',v:.27,wet:.2},
  twin:{play:'axe',layer:'heat',v:.26,echo:.15,wet:.2},
  open:{play:'open',layer:'heat',v:.34},
  high:{play:'high',layer:'heat',v:.4,wet:.12},
  mid:{play:'mid',layer:'heat',v:.46,wet:.12},
  low:{play:'low',layer:'heat',v:.44,wet:.12}
 },
 parts:{
  boot:{
   chords:'Cm *4',
   grit:HITS,mute:MUTES,bass:LOW,kick:FEET,
   brass:up(HITS,12),
   alarm:'C5:4 ~Gb5:4 ~C5:4 ~Gb5:4 | rest',
   clank:'.... x... .... x...',
   hat:'x.x. x.x. x.x. x.x.',
   axe:'C6:2 ~Bb5:1 ~A5:1 ~G5:1 ~F5:1 ~Eb5:1 ~C5:3 .:6 | stop',
   snare:'.... x... .... x... | .... x... .... x..o | .... x... .... x... | .... x... .x.x xXXX',
   crash:'x... .... .... .... | rest',
   twin:'rest | .:9 Eb5:2 Db5:2 B4:2 .:1',
   open:'x... x... x... x...',
   low:TOMS,
   high:'rest *3 | .... ..xx .... ....'
  },
  threat:{
   chords:'Cm *2 | Bbm *2 | F#m *2 | G7 *2',
   grit:[HITS,up(HITS,-2),up(HITS,6),'G3!:2 .:3 Ab3!:2 .:3 G3!:2 .:3 B3!:1 | _:1 .:1 D3!:2 F3!:2 Ab3!:2 B3!:4 .:4'].join('|'),
   mute:[MUTES,up(MUTES,-2),up(MUTES,6),'.:2 G2:1 G2?:1 G2:1 .:2 G2:1 G2?:1 G2:1 .:2 G2:1 G2?:1 G2:1 .:1 | rest'].join('|'),
   bass:[LOW,up(LOW,-2),up(LOW,-6),'G1:2 G1:1 G1?:1 G1:1 Ab1:2 G1:1 G1?:1 G1:1 G1:2 G1:1 G1?:1 G1:1 B1:1 | _:1 .:1 D2:2 F2:2 Ab2:2 B2:4 .:4'].join('|'),
   kick:[FEET,FEET,FEET,'x.xo xx.x oxx. xoxx | ..x. x.x. x... ....'].join('|'),
   choir:'c:16 *7 | c:12 .:4',
   brass:[SNARL,up(SNARL,-2),up(SNARL,6),'G4:3 .:1 G4:2 B4:2 Ab4:4 .:2 F4:2 | .:2 D4:2 F4:2 Ab4:2 B4!:4 .:4'].join('|'),
   lead:'rest *7 | .:2 D5:2 F5:2 Ab5:2 B5!:4 .:4',
   twin:`rest | .:12 G5:1 Gb5:1 F5:1 Eb5:1 | rest | .:12 F5:1 E5:1 Eb5:1 Db5:1
         F#5:3 .:1 F#5:2 A5:2 G#5:4 .:2 F#5:2 | C6!:4 ~B5:4 A5:4 .:4 | G5:3 .:1 G5:2 B5:2 Ab5:4 .:2 F5:2 | rest`,
   clank:'.... x... .... x... *7 | rest',
   hat:'x.x. x.x. x.x. x.x. *7 | rest',
   snare:'.... x... .... x... | .... x..o .o.. x... | .... x... .... x... | .... x..o .o.. x.oo | .... x... .... x... | .... x..o .o.. x... | .... x... .... x... | ..x. x.x. X... rXXX',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | rest *2 | .... .... x... ....',
   open:'x... x... x... x... *7 | rest',
   low:[TOMS,TOMS,TOMS,'x... .x.. ..x. ..xx | rest'].join('|')
  },
  cry:{
   chords:'Cm | Ebm | Db | G7 | Cm | Abm | Db | G7',
   lead:CRY,brass:up(CRY,-12),twin:UNDER,
   choir:'c:16',
   grit:'1!:4 1:2 1!:4 1!:6 *3 | 1!:3 1!:3 1!:2 1!:4 .:4 | 1!:4 1:2 1!:4 1!:6 *3 | 1!:3 1!:3 1!:6 .:4',
   mute:'1:2 1:1 1:1 1:2 1:1 1:1 1:2 1:1 1:1 1:1 1?:1 1:1 1?:1',
   bass:'1:2 1:2 1:2 1:2 1:2 1:2 5:2 1:2',
   kick:'x.x. xxx. ..x. xoxo *3 | x..x ..x. x... xoxo | x.x. xxx. ..x. xoxo *3 | x..x ..xo xoxo xoxo',
   clank:'.... x... .... x...',
   hat:'x... x... x... x...',
   snare:'.... x... .... x... | .... x... .... x..o | .... x... .... x... | .... x... x... xoxx | .... x... .... x... | .... x... .... x..o | .... x... .... x... | x..x ..x. x.xx xXXX',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | rest *3',
   open:'x.x. x.x. x.x. x.x.',
   low:'rest *3 | .... .... .... x.xx | rest *3 | .... .... ..xx ....',
   mid:'rest *3 | .... .... x.xx .... | rest *3 | .... ..xx .... ....'
  },
  panic:{
   chords:'Cm *2 | Gb/C *2 | Db Bdim7/D | G7',
   monk:'C4:6 G4:6 Ab4:4 | G4:4 D4:4 Eb4:8 | Db5:6 Gb4:6 F4:4 | Gb4:4 B4:4 Bb4:8 | rest *2',
   grit:'C3!:3 C3!:3 .:4 Db3:1 C3:1 .:2 Gb3!:2 *2 | Gb3!:3 Gb3!:3 .:4 F3:1 Gb3:1 .:2 Db3!:2 *2 | Db3:2 Db3:2 Db3:2 Db3:2 D3:2 D3:2 F3:2 F3:2 | G3!:2 .:14',
   mute:'C2:3 C2:3 C2:2 .:2 C2:1 C2:1 .:2 C2:1 C2:1 *2 | Gb2:3 Gb2:3 Gb2:2 .:2 Gb2:1 Gb2:1 .:2 Gb2:1 Gb2:1 *2 | Db2:1 Db2?:1 Db2:1 Db2?:1 Db2:1 Db2?:1 Db2:1 Db2?:1 D2:1 D2?:1 D2:1 D2?:1 F2:1 F2?:1 F2:1 F2?:1 | rest',
   bass:'C2:3 C2:3 C2:2 .:2 Db2:1 C2:1 .:2 Gb1:2 *4 | Db2:2 Db2:2 Db2:2 Db2:2 D2:2 D2:2 F2:2 F2:2 | G1:2 .:14',
   alarm:'rest *2 | Gb5:4 ~Db5:4 ~Gb5:4 ~Db5:4 *2 | Db5:2 ~G#5:2 ~Db5:2 ~G#5:2 ~D5:2 ~G#5:2 ~F5:2 ~B5:2 | rest',
   blip:'rest *5 | .:12 C6:1 .:3',
   kick:'x..x ..x. ..xx ..xx *4 | x.x. x.x. xxxx xxxx | x... .... .... ....',
   clank:'.... .... x... .... *4 | rest *2',
   hat:'x.x. x.x. x.x. x.x. *4 | rest *2',
   snare:'.... .... X... .... | .... .... X... ..oo | .... .... X... .... | .... .... X... .xxx | x.x. x.x. xxxx XXXX | X... .... .... ....',
   crash:'x... .... .... .... | rest | x... .... .... .... | rest *2 | x... .... .... ....',
   brass:'rest *4 | Db4:2 Db4:2 F4:2 F4:2 D4:2 F4:2 F4:2 B4:2 | G4!:2 .:14',
   twin:'rest | .:12 Eb5:1 D5:1 Db5:1 C5:1 | rest | .:12 Gb5:1 F5:1 E5:1 Eb5:1 | rest *2',
   low:'x..x ..x. .... ..xx *4 | rest *2',
   mid:'.... .... x... .... *4 | rest *2',
   high:'rest *4 | .... .... xxxx XXXX | rest'
  },
  solo:{
   chords:'Cm | G/B | Eb/Bb | F/A | Abm | Cm/G | Gb | G7 Ab7',
   axe:`F5:1 ~G5:7 Eb5:2 F5:1 ~G5:1 C6:4
        B5:4 D5:1 G5:1 B5:1 D6:1 B5:1 G5:1 D5:1 G5:1 B5:2 D6:2
        Eb6:3 D6:1 Bb5:2 G5:2 Eb5:1 G5:1 Bb5:1 G5:1 Bb5:2 Eb6:2
        C6:3 ~D6:1 ~C6:2 A5:2 F5:1 A5:1 C6:1 A5:1 F5:2 .:2
        Eb5:1 Ab5:1 B5:1 Ab5:1 B5:1 Eb6:1 B5:1 Ab5:1 B5:1 Ab5:1 Eb5:1 Ab5:1 B5:4
        Eb5:1 G5:1 C6:1 G5:1 C6:1 Eb6:1 C6:1 G5:1 C6:1 G5:1 Eb5:1 G5:1 C6:4
        C6:1 ~Db6:2 A5:1 ~Bb5:2 Gb5:2 A5:1 ~Bb5:2 F5:1 ~Gb5:2 Db5:2
        D5:1 F5:1 G5:1 B5:1 D6:4 Eb5:1 Gb5:1 Ab5:1 C6:1 Eb6:4`,
   twin:`Eb5:8 G5:8 | G5:8 D5:8 | G5:8 Bb4:8 | A5:8 C5:6 .:2
         B4:1 Eb5:1 Ab5:1 Eb5:1 Ab5:1 B5:1 Ab5:1 Eb5:1 Ab5:1 Eb5:1 B4:1 Eb5:1 Ab5:4
         C5:1 Eb5:1 G5:1 Eb5:1 G5:1 C6:1 G5:1 Eb5:1 G5:1 Eb5:1 C5:1 Eb5:1 G5:4
         Bb5:3 Gb5:3 Db5:2 Gb5:3 Db5:3 Bb4:2 | B4:1 D5:1 F5:1 G5:1 B5:4 C5:1 Eb5:1 Gb5:1 Ab5:1 C6:4`,
   choir:'c:16 *7 | c:8 c:8',
   grit:'1!:2 .:1 1!:2 .:1 1!:2 .:1 1!:2 .:1 1!:4 *7 | 1!:4 1!:4 1!:4 1!:4',
   mute:'1:1 1?:1 1:1 1:1 1?:1 1:1 1:1 1?:1 1:1 1:1 1?:1 1:1 1:1 1?:1 1:1 1?:1',
   bass:'1:2 1:1 1:2 1:1 1:2 1:1 1:2 1:1 1:2 1:2',
   brass:'C4!:4 .:12 | rest *3 | Eb4:8 Ab4:8 | Eb4:8 G4:8 | Gb4:8 Bb4:8 | G4:4 B4:4 Ab4:4 C5:4',
   kick:'x..x ..x. .x.. x.xo *4 | xoox ooxo oxoo xoxo *4',
   clank:'.... x... .... x...',
   hat:'x.x. x.x. x.x. x.x.',
   snare:'.... x... .... x... | .... x..o .... x... | .... x... .... x... | .... x..o .o.. xoxx | ..x. ..x. ..x. ..x. *2 | .... x... .... x... | x... x... xxxx XXXX',
   crash:'X... .... .... .... | rest *3 | x... .... .... .... | rest *3',
   open:'x... x... x... x...',
   low:'x..x ..x. x..x ..x. *3 | x..x ..x. .... ..xx',
   mid:'.... x... .... x... *3 | .... x... xx.x ....'
  },
  last:{
   chords:'C#m | Em | D | G#7 | C#m | Am | D | G#7',
   lead:up(CRY,1),brass:up(CRY,-11),twin:up(UNDER,1),
   monk:'E5:16 | E5:16 | D5:16 | D#5:16 | E5:16 | E5:16 | F#5:16 | G#5:12 .:4',
   choir:'c:16',
   grit:'1!:4 1:2 1!:4 1!:6 *3 | 1!:3 1!:3 1!:2 1!:4 .:4 | 1!:4 1:2 1!:4 1!:6 *3 | 1!:3 1!:3 1!:6 1!:4',
   mute:'1:1 1?:1 1:1 1?:1 1:1 1?:1 1:1 1?:1 1:1 1?:1 1:1 1?:1 1:1 1?:1 1:1 1?:1',
   bass:'1:2 1:2 8:2 1:2 1:2 1:2 8:2 5:2',
   kick:'xoxo xoxo xoxo xoxo',
   clank:'..x. ..x. ..x. ..x.',
   hat:'x... x... x... x...',
   snare:'..x. ..x. ..x. ..x. *3 | ..x. ..x. x... xoxx | ..x. ..x. ..x. ..x. *3 | x..x ..x. x.xx xXXX',
   crash:'x... .... .... .... | rest | x... .... .... .... | rest',
   open:'x... x... x... x...',
   low:'rest *3 | .... .... .... x.xx | rest *3 | .... .... ..xx ....',
   mid:'rest *3 | .... .... x.xx .... | rest *3 | .... ..xx .... ....'
  },
  // The G sharp that led home a moment ago now falls half a tone, and the riff starts again below it.
  fall:{
   chords:'C#m | G#7 G7',
   lead:'C#5:3 G#5:3 A5:2 G#5:2 D#5:2 E5:4 | F#5:3 D#5:3 .:2 F5:3 D5:3 .:2',
   brass:'C#4:3 G#4:3 A4:2 G#4:2 D#4:2 E4:4 | C5:3 F#4:3 .:2 B4:3 F4:3 .:2',
   twin:'E4:3 E5:3 E5:2 E5:2 B4:2 C#5:4 | D#5:3 C5:3 .:2 D5:3 B4:3 .:2',
   choir:'c:16 | c:8 c:8',
   grit:'1!:3 1!:3 1!:2 1!:2 1!:2 1!:4 | 1!:3 1!:3 .:2 1!:3 1!:3 .:2',
   mute:'1:1 1?:1 1:1 1?:1 1:1 1?:1 1:1 1?:1 1:1 1?:1 1:1 1?:1 1:1 1?:1 1:1 1?:1 | rest',
   bass:'1:2 1:1 1:2 1:1 1:2 1:2 1:2 1:4 | G#1:3 G#1:3 .:2 G1:3 G1:3 .:2',
   kick:'x..x ..x. x.x. xoxo | x..x .... x..x ..xx',
   clank:'.... x... .... x... | .... .... .... x...',
   hat:'x.x. x.x. x.x. x.x. | rest',
   snare:'.... x... .... x... | X..X .... X..X ..rX',
   crash:'x... .... .... .... | rest',
   open:'x... x... x... x... | rest',
   low:'rest | .... ..x. .... .x..',
   high:'rest | .... .x.. .... x...'
  }
 }
}
