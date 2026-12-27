// Rubber Duck Rumble: a swing band the size of paper clips plays on a programmer's desk, and the keyboard is the drummer.
// Everything stops to explain the bug to the duck. The duck squeaks the motif back, first in minor and then in major, and the band comes in half a tone higher.
import {drum} from '../instruments.js'
export default {
 key:'C minor',bpm:134,swing:.3,room:.7,
 band:{
  // A double bass, a piano that has seen a few bars, a clarinet, and a trumpet with a hat over it.
  upright:{osc:[['tri',0,.72],['saw',0,.3],['sine',0,.33]],amp:[.004,.3,.2,.05],cut:[170,2.4,1500,.002,.07],q:.9,drive:1.3,gate:.84},
  piano:{osc:[['tri',0,.5],['pulse',.07,.22,.3],['pulse',-.08,.2,.42]],amp:[.002,.3,.05,.05],cut:[500,2,2800,.002,.1],q:.8,gate:.9},
  clarinet:{osc:[['pulse',0,.55,.5],['tri',0,.4]],amp:[.012,.4,.8,.05],cut:[500,3.6,1500,.008,.3],q:.75,vib:[.009,5.3,.2],gate:.9},
  mute:{osc:[['saw',0,.6],['pulse',.06,.35,.2]],amp:[.01,.25,.7,.05],mouth:[[950,2.2,.5],[1900,3,.35],[3300,5,.12]],vib:[.008,5.8,.18],gate:.85},
  // The duck is pressed and let go: its tone jumps up and falls back, through a very small beak.
  duck:{osc:[['pulse',0,.55,.2],['tri',12,.25]],amp:[.004,.22,.45,.045],mouth:[[1050,1.6,.5],[2300,3,.35],[3700,5,.12]],vib:[.13,3.3,-.18],gate:.8},
  // Two keys that click down and up again, a small one and a larger one, and the space bar.
  click:drum(.06,m=>{m.air(0,.016,3900,{v:1,q:1});m.osc(0,.022,1650,{to:1250,w:'tri',v:.5});m.air(.03,.014,5200,{v:.5,q:1.2})}),
  clack:drum(.07,m=>{m.air(0,.02,2500,{v:1,q:1});m.osc(0,.034,980,{to:760,w:'tri',v:.6});m.air(.036,.014,3900,{v:.45,q:1.2})}),
  thock:drum(.11,m=>{m.osc(0,.09,250,{to:165,w:'tri',v:.8});m.air(0,.03,1100,{v:.6,q:.9});m.air(.05,.014,3200,{v:.25,q:1.2})})
 },
 form:'rumble tune shout debug higher',
 lines:{
  bass:{play:'upright',layer:'base',v:.74,low:'E1',duck:.15},
  piano:{play:'piano',layer:'base',v:.46,low:'G3',wet:.12,pan:-.35},
  stab:{play:'brass',layer:'base',v:.16,low:'C4',wet:.2,pan:.3},
  duck:{play:'duck',layer:'base',v:.4,wet:.3,echo:.2},
  kick:{play:'kick',layer:'base',v:.56},
  thock:{play:'thock',layer:'base',v:.5,wet:.12,pan:-.15},
  click:{play:'click',layer:'base',v:.62,pan:.35},
  clack:{play:'clack',layer:'base',v:.56,pan:.1},
  lead:{play:'clarinet',layer:'lead',v:.35,echo:.14,wet:.18},
  horns:{play:'brass',layer:'lead',v:.33,low:'Bb3',wet:.18},
  quack:{play:'duck',layer:'lead',v:.3,wet:.2},
  snare:{play:'snare',layer:'lead',v:.5,wet:.12},
  clap:{play:'clap',layer:'lead',v:.4,wet:.15},
  crash:{play:'crash',layer:'lead',v:.22,wet:.15},
  second:{play:'mute',layer:'heat',v:.36,wet:.2},
  open:{play:'open',layer:'heat',v:.34},
  shaker:{play:'shaker',layer:'heat',v:.6},
  high:{play:'high',layer:'heat',v:.3,wet:.1},
  mid:{play:'mid',layer:'heat',v:.34,wet:.1},
  low:{play:'low',layer:'heat',v:.36,wet:.1}
 },
 // Piano and brass leave the lowest note to the bass, as swing bands do: Am7b5/F is an F9, and Bdim7/G a G7 with a flat ninth.
 parts:{
  rumble:{
   chords:'Cm6 | Am7b5/F | Ab7 G7 | Cm6',
   lead:`C5:1 .:1 C5:1 Eb5:1 .:1 C5:1 F5:2 F#5:1 G5:3 .:4 | G5:1 .:1 G5:1 Bb5:1 .:1 G5:1 F5:2 Eb5:1 C5:3 .:4
         C5:1 .:1 C5:1 Eb5:1 .:1 C5:1 Gb5:2 F5:1 D5:3 B4:2 D5:2 | G4:1 .:1 A4:1 C5:1 .:1 Eb5:1 C5:4 .:6`,
   horns:`C4:1 .:1 C4:1 Eb4:1 .:1 C4:1 F4:2 F#4:1 G4:3 .:4 | G4:1 .:1 G4:1 Bb4:1 .:1 G4:1 F4:2 Eb4:1 C4:3 .:4
          C4:1 .:1 C4:1 Eb4:1 .:1 C4:1 Gb4:2 F4:1 D4:3 B3:2 D4:2 | G3:1 .:1 A3:1 C4:1 .:1 Eb4:1 C4:4 .:6`,
   second:`G4:1 .:1 G4:1 C5:1 .:1 G4:1 C5:2 C5:1 Eb5:3 .:4 | Eb5:1 .:1 Eb5:1 G5:1 .:1 Eb5:1 C5:2 C5:1 A4:3 .:4
           Ab4:1 .:1 Ab4:1 C5:1 .:1 Ab4:1 Eb5:2 D5:1 B4:3 G4:2 B4:2 | Eb4:1 .:1 Eb4:1 A4:1 .:1 C5:1 G4:4 .:6`,
   quack:'.:14 C6:1 .:1 | .:13 A5:1 C6:1 .:1 | rest | .:9 G5:1 C6:2 .:4',
   stab:'.:12 c:1 .:3 | .:12 c:1 .:3 | rest | .:8 c:1 .:7',
   piano:'.:2 c:1 .:3 c:1 .:3 c:1 .:3 c:1 .:1',
   bass:`C2:2 C2:1 G1:1 A1:2 Bb1:2 C2:2 Eb2:2 C2:2 E2:2 | F2:2 F2:1 C2:1 D2:2 Eb2:2 F2:2 Eb2:2 C2:2 A1:2
         Ab1:2 Ab1:1 Eb2:1 C2:2 Ab1:2 G1:2 G1:1 D2:1 B1:2 D2:2 | C2:2 C2:1 G1:1 A1:2 G1:2 C2:2 .:2 G1:2 B1:2`,
   kick:'x..x x... x..x x...',
   thock:'.... x... .... x...',
   click:'..xo ..xx ..xo ..xo | ..xo ..xx .oxx .oxo',
   clack:'x... x... o... x... | x... x... x... x.x.',
   snare:'.... x..o .... x..o | .... x..o .o.. x... | .... x..o .... x..o | .... x... x.xx X.xX',
   clap:'.... x... .... x...',
   crash:'x... .... .... .... | stop',
   open:'..x. ..x. ..x. ..x.',
   shaker:'x.ox x.ox x.ox x.ox',
   high:'rest | .... .... .... x..x',
   low:'rest | .... .... .... ..x.'
  },
  tune:{
   chords:'Cm Cm/B | Cm/Bb Am7b5 | Cm/Ab | Bdim7/G | Cm Cm/B | Cm/Bb Am7b5 | Dm7b5 Bdim7/G | Cm6',
   lead:`G5:5 ~F#5:1 G5:2 Eb5:3 C5:3 .:2 | .:2 C5:1 D5:1 Eb5:2 G5:2 A5:3 G5:1 Eb5:4
         C6:5 ~Bb5:1 Ab5:2 G5:3 Eb5:3 .:2 | D5:2 F5:2 Ab5:3 G5:1 F5:2 D5:2 B4:4
         G5:5 ~F#5:1 G5:2 Eb5:3 C5:3 .:2 | .:2 C5:1 D5:1 Eb5:2 G5:2 C6:3 A5:1 G5:4
         Ab5:3 F5:3 D5:2 F5:3 D5:1 B4:4 | C5:1 .:1 C5:1 Eb5:1 .:1 C5:1 F5:2 F#5:1 G5:3 .:4`,
   horns:'.:13 D4:1 Eb4:2 | .:12 G4:1 .:1 A4:1 .:1 | rest | .:12 F4:1 .:1 G4:1 .:1 | .:13 D4:1 Eb4:2 | .:12 G4:1 .:1 A4:1 .:1 | rest | C4:1 .:1 C4:1 Eb4:1 .:1 C4:1 F4:2 F#4:1 G4:3 .:4',
   quack:'rest *7 | .:13 G5:1 C6:1 .:1',
   second:`.:8 G4:3 Eb4:3 .:2 | .:8 Eb5:3 Eb5:1 C5:4 | .:2 Eb5:2 C5:2 Eb5:6 .:4 | .:8 D5:2 B4:2 F4:4
           .:8 G4:3 Eb4:3 .:2 | .:8 G5:3 Eb5:1 Eb5:4 | F5:3 D5:3 Ab4:2 D5:3 B4:1 G4:4 | G4:1 .:1 G4:1 C5:1 .:1 G4:1 C5:2 C5:1 Eb5:3 .:4`,
   piano:'.:2 c:1 .:3 c:1 .:3 c:1 .:3 c:1 .:1 *7 | c:1 .:5 c:1 .:9',
   stab:'rest *3 | .:8 c:1 .:2 c:1 .:4 | rest *3 | .:12 c:1 .:3',
   bass:`C2:2 C2:1 G1:1 C2:2 Eb2:2 B1:2 B1:1 G1:1 B1:2 Eb2:2 | Bb1:2 Bb1:1 G1:1 Bb1:2 Eb2:2 A1:2 A1:1 G1:1 A1:2 C2:2
         Ab1:2 Ab1:1 Eb2:1 C2:2 Eb2:2 Ab1:2 C2:2 Bb1:2 Ab1:2 | G1:2 G1:1 D2:1 F2:2 D2:2 G1:2 G1:2 A1:2 B1:2
         C2:2 C2:1 G1:1 C2:2 Eb2:2 B1:2 B1:1 G1:1 B1:2 Eb2:2 | Bb1:2 Bb1:1 G1:1 Bb1:2 Eb2:2 A1:2 A1:1 G1:1 A1:2 C2:2
         D2:2 D2:1 Ab1:1 F2:2 D2:2 G1:2 G1:1 D2:1 F2:2 B1:2 | C2:1 .:1 C2:1 Eb2:1 .:1 C2:1 F2:2 F#2:1 G2:3 .:4`,
   kick:'x... x... x... x..x *7 | x.xx .xx. xx.. ....',
   thock:'.... x... .... x... *7 | rest',
   click:'..xo ..xo ..xx ..xo | ..xo ..xo .xxo ..xx | ..xo ..xo ..xx ..xo | ..xo ..xo .xxo ..xx | ..xo ..xo ..xx ..xo | ..xo ..xo .xxo ..xx | ..xo ..xo ..xx ..xo | .o.. x..o .... .xx.',
   clack:'o... x... o... x... *7 | x.x. .x.. x... ....',
   snare:'.... x..o .... x... | .... x..o .o.. x..o | .... x..o .... x... | .... x..o .o.o x.xo | .... x..o .... x... | .... x..o .o.. x..o | .... x..o .... x.oo | rest',
   clap:'.... x... .... x... *7 | .... .... x... ....',
   crash:'x... .... .... .... | stop',
   open:'..x. ..x. ..x. ..x. *7 | rest',
   shaker:'x.ox x.ox x.ox x.ox *7 | rest',
   high:'..x. .... ..x. .... | ..x. .... ..x. .xx. | ..x. .... ..x. .... | ..x. .... ..x. .xx. | ..x. .... ..x. .... | ..x. .... ..x. .xx. | ..x. .... ..x. .... | .... .... .... .xx.',
   mid:'.... .xx. .... .x.. *7 | .... .... .... x...',
   low:'x... .... .... ..x. *7 | rest'
  },
  shout:{
   chords:'Eb6 | G7/D | C7 | Am7b5/F | Abm6 | Eb/Bb | F#dim7 | Bdim7/G',
   lead:`G5:3 Bb5:3 C6:2 Bb5:3 G5:3 .:2 | B5:6 ~A5:1 ~G5:1 F5:4 D5:4
         G5:3 Bb5:3 C6:2 Bb5:3 G5:3 .:2 | A5:6 ~G5:1 ~F5:1 Eb5:4 C5:4
         Ab5:3 B5:3 Db6:2 B5:3 Ab5:3 .:2 | Bb5:6 ~Ab5:1 ~G5:1 Eb5:4 G5:4
         F#5:1 .:1 A5:1 C6:1 .:1 Eb6:3 .:8 | D6:3 B5:3 Ab5:2 G5:2 F5:2 D5:2 B4:2`,
   second:`Bb4:3 Eb5:3 G5:2 Eb5:3 Bb4:3 .:2 | D5:6 .:2 B4:4 G4:4
           E5:3 G5:3 G5:2 E5:3 Bb4:3 .:2 | C5:6 .:2 A4:4 G4:4
           F5:3 Ab5:3 Ab5:2 F5:3 Eb5:3 .:2 | G5:6 .:2 Bb4:4 Eb5:4
           Eb5:1 .:1 F#5:1 A5:1 .:1 C6:3 .:8 | B5:3 G5:3 F5:2 D5:2 D5:2 B4:2 G4:2`,
   horns:`c?:1 .:2 c?:2 .:11 *6 | c?:1 .:1 c?:1 c?:1 .:1 c?:3 .:8 | c?:1 .:2 c?:2 .:3 c?:1 .:3 c?:1 .:3`,
   quack:'rest *6 | .:10 C6:1 .:1 A5:1 C6:1 .:2 | rest',
   piano:'.:2 c:1 .:3 c:1 .:3 c:1 .:3 c:1 .:1 *6 | c:1 .:1 c:1 c:1 .:12 | .:2 c:1 .:3 c:1 .:3 c:1 .:3 c:1 .:1',
   bass:`1:2 .:1 1:1 5:2 .:1 1:1 1:2 .:1 3:1 5:2 3:2 *3 | F1:2 .:1 F1:1 C2:2 .:1 F1:1 F1:2 .:1 A1:1 C2:2 A1:2 | 1:2 .:1 1:1 5:2 .:1 1:1 1:2 .:1 3:1 5:2 3:2 | 1:2 .:1 1:1 5:2 .:1 1:1 1:2 .:1 3:1 5:2 1:2 | F#1:1 .:1 A1:1 C2:1 .:1 Eb2:3 .:8 | G1:2 .:1 G1:1 D2:2 B1:2 G1:2 A1:2 B1:2 D2:2`,
   kick:'x..x .... x..x ..x. *6 | x.xx .x.. .... .... | x..x .... x... x...',
   thock:'.... x... .... x... *6 | .... .... x... .... | .... x... .... x...',
   click:'..xo ..xx ..xo ..xo | .xoo ..xx ..xx .oxo | ..xo ..xx ..xo ..xo | .xoo ..xx ..xx .oxo | ..xo ..xx ..xo ..xo | .xoo ..xx ..xx .oxo | .... .... .xXx .X.. | ..xo ..xx ..xo .xxo',
   clack:'x... x... o... x... *6 | .... .... X..X X... | x... x... x... x...',
   snare:'.... x..o .o.. x... | .... x..o .o.. x..o | .... x..o .o.. x... | .... x..o .oo. x.xo | .... x..o .o.. x... | .... x..o .o.. x..o | x.xx .X.. .... .... | .... x..x x.xx X.XX',
   clap:'.... x... .... x... *6 | .... .x.. .... .... | .... x... .... x...',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | rest | .... .x.. .... .... | rest',
   open:'..x. ..x. ..x. ..x. *6 | rest | ..x. ..x. ..x. ..x.',
   shaker:'x.ox x.ox x.ox x.ox *6 | rest | x.ox x.ox x.ox x.ox',
   low:'x... .... ..x. .... *6 | rest | .... .... x..x ....',
   mid:'.... ..x. .... .... *6 | rest | .... x... ..x. ....',
   high:'.... .... .... .xx. *6 | rest | .... .xx. .... x.xx'
  },
  debug:{
   chords:'Cm6 *2 | Am7b5/F *2 | A#m7b5/F# | Bm7b5/G | G#7 *2',
   duck:'rest | C5:3 G5:3 A5:2 G5:2 D5:2 Eb5:4 | rest | F5:3 C6:3 D6:2 C6:2 G5:2 A5:4 | rest *3 | .:12 G#5:2 .:2',
   bass:`C2:2 .:14 | rest | F1:2 .:14 | rest | F#1:2 .:4 F#1:2 .:2 F#1:2 C#2:2 E2:2 | G1:2 .:4 G1:2 .:2 G1:2 D2:2 F2:2
         G#1:2 G#1:2 D#2:2 D#2:2 G#1:2 G#1:2 D#2:2 F#2:2 | G#1:2 .:14`,
   piano:'c:1 .:15 | rest | c:1 .:15 | rest | c:1 .:5 c:1 .:9 *2 | .:2 c:1 .:3 c:1 .:3 c:1 .:3 c:1 .:1 | c:1 .:15',
   stab:'c:1 .:15 | rest | c:1 .:15 | rest | c:1 .:5 c:1 .:9 *2 | c?:6 .:2 c?:6 .:2 | c:1 .:15',
   kick:'x... .... .... .... | rest | x... .... .... .... | rest | x... ..x. ..x. .... *2 | x... x... x... x... | x... .... .... ....',
   thock:'x... .... .... ..x. | .... x... .... x... | x... .... .... ..x. | .... x... .... x... | .... x... .... x... *2 | x... x... x... x... | .... .... X... ....',
   click:'..Xx .X.X X..X .XrX | rest | ..XX .XX. rX.X XrX. | rest | ..xo .xox .xxo .xxo | ..xx .xxx .xxx .xxx | .xxx .xxx .xXx .XXX | rest',
   clack:'.... X.X. .XX. X... | rest | .... X..X ..X. .... | rest | x... x... x... x... *2 | X... X... X.X. X.X. | .... .... X... ....',
   lead:`rest *4 | E5:1 .:1 E5:1 F#5:1 .:1 E5:1 .:4 E5:1 F#5:1 G#5:2 A#5:2 | F5:1 .:1 F5:1 G5:1 .:1 F5:1 .:4 F5:1 G5:1 A5:2 B5:2
         F#5:1 .:1 F#5:1 G#5:1 .:1 F#5:1 G#5:1 .:1 C6:1 .:1 C6:1 D#6:1 .:1 C6:1 D#6:2 | F#6:1 .:15`,
   horns:'c?:1 .:15 | rest | c?:1 .:15 | rest | c?:1 .:5 c?:1 .:9 *2 | c?:6 .:2 c?:6 .:2 | c?:1 .:15',
   snare:'x... .... .... .... | rest | x... .... .... .... | rest | .... x... .... x..o | .... x..o .o.. x.xo | xoxo xoxo xxxx XXXX | X... .... .... ....',
   crash:'x... .... .... .... | rest | x... .... .... .... | rest *4 | x... .... .... ....',
   second:'rest *2 | .:8 Eb5:3 C5:1 A4:4 | rest | C#5:1 .:1 C#5:1 E5:1 .:1 C#5:1 .:10 | D5:1 .:1 D5:1 F5:1 .:1 D5:1 .:10 | D#5:6 .:2 F#5:6 .:2 | rest',
   shaker:'..xx oxxo xxox xxox | x.ox x.ox x.ox x.ox | ..xx oxxo xxox xxox | x.ox x.ox x.ox x.ox *4 | rest',
   high:'..x. x..x .... .... | .... .... .... .xx. | ..x. x..x .... .... | .... .... .... .xx. | ..x. .x.. ..x. .x.. *2 | x.xx .xx. x.xx .xx. | rest',
   mid:'.... .... x.x. .... | .... .... ..x. x... | .... .... x.x. .... | .... .... ..x. x... | .... x... .... x... *2 | .x.. x..x .x.. x..x | rest',
   low:'x... .... .... x..x | x... ..x. .... .... | x... .... .... x..x | x... ..x. .... .... | x... ..x. x... ..x. *2 | x... x... x... x... | x... .... .... ....'
  },
  higher:{
   chords:'C#m6 | A#m7b5/F# | A7 G#7 | C#m6 | C#m6 | A#m7b5/F# | A7 G#7 | G7',
   lead:`C#5:1 .:1 C#5:1 E5:1 .:1 C#5:1 F#5:2 G5:1 G#5:3 .:4 | G#5:1 .:1 G#5:1 B5:1 .:1 G#5:1 F#5:2 E5:1 C#5:3 .:4
         C#5:1 .:1 C#5:1 E5:1 .:1 C#5:1 G5:2 F#5:1 D#5:3 C5:2 D#5:2 | G#4:1 .:1 A#4:1 C#5:1 .:1 E5:1 C#5:2 E5:2 G#5:2 A#5:2 B5:2
         C#6:6 ~B5:1 ~A#5:1 G#5:3 E5:3 .:2 | .:2 C#5:2 E5:2 G#5:2 C#6:3 ~A#5:3 G#5:2
         C#6:3 A5:3 G5:2 C6:3 G#5:3 F#5:2 | B5:3 G5:3 F5:2 D5:2 B4:2 .:4`,
   horns:`C#4:1 .:1 C#4:1 E4:1 .:1 C#4:1 F#4:2 G4:1 G#4:3 .:4 | G#4:1 .:1 G#4:1 B4:1 .:1 G#4:1 F#4:2 E4:1 C#4:3 .:4
          C#4:1 .:1 C#4:1 E4:1 .:1 C#4:1 G4:2 F#4:1 D#4:3 C4:2 D#4:2 | G#3:1 .:1 A#3:1 C#4:1 .:1 E4:1 C#4:4 .:6
          C#4:1 .:1 C#4:1 E4:1 .:1 C#4:1 F#4:2 G4:1 G#4:3 .:4 | G#4:1 .:1 G#4:1 B4:1 .:1 G#4:1 F#4:2 E4:1 C#4:3 .:4
          c?:1 .:2 c?:2 .:3 c?:1 .:2 c?:2 .:3 | c?:1 .:2 c?:2 .:3 G4:2 F4:2 .:4`,
   second:`G#4:1 .:1 G#4:1 C#5:1 .:1 G#4:1 C#5:2 C#5:1 E5:3 .:4 | E5:1 .:1 E5:1 G#5:1 .:1 E5:1 C#5:2 C#5:1 A#4:3 .:4
           A4:1 .:1 A4:1 C#5:1 .:1 A4:1 E5:2 D#5:1 C5:3 G#4:2 C5:2 | E4:1 .:1 E4:1 A#4:1 .:1 C#5:1 G#4:4 .:6
           G#5:6 .:2 E5:3 C#5:3 .:2 | .:2 A#4:2 C#5:2 E5:2 G#5:3 F#5:3 E5:2
           A5:3 E5:3 E5:2 G#5:3 D#5:3 D#5:2 | G5:3 D5:3 D5:2 B4:2 G4:2 .:4`,
   quack:'.:14 C#6:1 .:1 | .:13 A#5:1 C#6:1 .:1 | rest *5 | .:12 G5:1 .:1 B5:1 .:1',
   piano:'.:2 c:1 .:3 c:1 .:3 c:1 .:3 c:1 .:1',
   stab:'.:12 c:1 .:3 | .:12 c:1 .:3 | rest | .:8 c:1 .:7 | .:12 c:1 .:3 | .:12 c:1 .:3 | c:1 .:2 c:1 .:4 c:1 .:2 c:1 .:4 | c:1 .:2 c:1 .:12',
   bass:`C#2:2 C#2:1 G#1:1 A#1:2 B1:2 C#2:2 E2:2 C#2:2 F2:2 | F#2:2 F#2:1 C#2:1 D#2:2 E2:2 F#2:2 E2:2 C#2:2 A#1:2
         A1:2 A1:1 E2:1 C#2:2 A1:2 G#1:2 G#1:1 D#2:1 C2:2 D#2:2 | C#2:2 C#2:1 G#1:1 A#1:2 G#1:2 C#2:2 G#1:2 A#1:2 C2:2
         C#2:2 C#2:1 G#1:1 A#1:2 B1:2 C#2:2 E2:2 C#2:2 F2:2 | F#2:2 F#2:1 C#2:1 D#2:2 E2:2 F#2:2 E2:2 C#2:2 A#1:2
         A1:2 A1:1 E2:1 G2:2 E2:2 G#1:2 G#1:1 D#2:1 F#2:2 D#2:2 | G1:2 G1:1 D2:1 F2:2 D2:2 G1:2 G1:2 A1:2 B1:2`,
   kick:'x..x x... x..x x..x',
   thock:'.... x... .... x...',
   click:'.oxo ..xx .xxo ..xo | .oxo ..xx .xxx .oxo',
   clack:'x... x... o... x... | x... x... x... x.x.',
   snare:'.... x..o .... x..o | .... x..o .o.. x..o | .... x..o .... x..o | .... x..o .oxo x.xx | .... x..o .... x..o | .... x..o .o.. x..o | .... x..o .... x..o | x..x x..x x.xx XXXX',
   clap:'.... x..x .... x... | .... x... .... x..x',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | stop',
   open:'..x. ..x. ..x. ..x.',
   shaker:'xoox xoox xoox xoox',
   high:'.... ..x. .... .x.. | .... ..xx .... x..x',
   mid:'.... .... ..x. .... | .... .... .x.. ....',
   low:'x... .... x... .... | x... .... ..x. ..x.'
  }
 }
}
