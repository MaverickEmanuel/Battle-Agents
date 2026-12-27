// Branches in Bloom: petals and fists. A koto in its old tuning, hirajoshi on D, gallops with a rock band and a row of taiko.
// The middle opens into D major, where a bamboo flute sings the motif. Then one drum gathers speed, everybody holds their breath, and the tune comes back a tone higher.
import {drum} from '../instruments.js'
export default {
 key:'D in-scale',bpm:148,room:1.2,echo:3,
 band:{
  // Silk strings over a wooden body. A slide is the left hand pressing the string down behind its bridge.
  koto:{osc:[['pulse',0,.55,.13],['tri',0,.5],['pulse',12.03,.14,.3]],amp:[.001,.75,.04,.14],cut:[320,2.2,5200,.001,.075],q:1.3,vib:[.004,5.4,.16],gate:1},
  // The same koto through an amplifier.
  blade:{osc:[['pulse',0,.5,.2,.05],['saw',.06,.4],['tri',-12,.22]],amp:[.002,.6,.55,.08],cut:[520,2.6,4200,.001,.2],q:1.1,drive:2,vib:[.011,5.9,.2],gate:.93},
  // Bamboo: hardly any overtones, a chuff of air at the front, and a slow, deep vibrato from the neck.
  bamboo:{osc:[['tri',0,.75],['sine',12,.2],['pulse',0,.06,.5]],fm:[7.13,2.4,.05],amp:[.045,.5,.85,.16],cut:[700,2.6,1500,.03,.5],q:.7,vib:[.013,4.6,.32],gate:.97},
  breath:drum(.5,m=>m.air(0,.09,2300,{to:1500,v:.8,q:.9}),m=>m.air(.02,.46,1250,{to:950,v:.34,q:1.6,a:.03})),
  // Big, small, and the sticks on the wooden rim.
  odaiko:drum(.85,m=>m.thump(0,.8,128,{to:58,drop:13,v:.95}),m=>{m.thump(0,.3,250,{to:112,drop:22,v:.4});m.air(0,.03,1100,{v:.5})}),
  shime:drum(.11,m=>{m.osc(0,.1,560,{to:455,w:'tri',v:.6});m.osc(0,.06,910,{to:760,w:'sine',v:.25});m.air(0,.012,3400,{v:.55})}),
  ka:drum(.07,m=>{m.osc(0,.06,1240,{to:1130,w:'tri',v:.55});m.osc(0,.035,2050,{w:'sine',v:.3});m.air(0,.006,3600,{v:.6})}),
  // A row of drummers who shout together.
  shout:{osc:[['saw',-.45,.4],['saw',.12,.4],['saw',.5,.35],['saw',-12.2,.3]],amp:[.018,.16,.4,.09],mouth:[[720,2.4,.55],[1180,3.4,.45],[2700,6,.14]],gate:1}
 },
 form:'fists A B petals A2 turn',
 lines:{
  bass:{play:'bass',layer:'base',v:.36,low:'E1',duck:.25},
  koto:{play:'koto',layer:'base',v:.4,echo:.16,wet:.22,pan:-.3},
  flute:{play:'bamboo',layer:'base',v:.3,echo:.2,wet:.45,pan:.15},
  breath:{play:'breath',layer:'base',v:.12,wet:.4,pan:.15},
  pad:{play:'pad',layer:'base',v:.07,low:'A3',wet:.35},
  kick:{play:'kick',layer:'base',v:.5},
  odaiko:{play:'odaiko',layer:'base',v:.32,wet:.25},
  shime:{play:'shime',layer:'base',v:.2,pan:.35,wet:.06},
  ka:{play:'ka',layer:'base',v:.3,pan:-.35,wet:.15},
  lead:{play:'blade',layer:'lead',v:.46,echo:.2,wet:.15},
  guitar:{play:'grit',layer:'lead',v:.17,low:'E2'},
  snare:{play:'snare',layer:'lead',v:.52,wet:.16},
  open:{play:'open',layer:'lead',v:.26},
  crash:{play:'crash',layer:'lead',v:.24,wet:.15},
  second:{play:'bamboo',layer:'heat',v:.46,echo:.18,wet:.25},
  shout:{play:'shout',layer:'heat',v:.55,wet:.3},
  row:{play:'shime',layer:'heat',v:.38},
  high:{play:'high',layer:'heat',v:.3,wet:.12},
  mid:{play:'mid',layer:'heat',v:.32,wet:.12},
  low:{play:'odaiko',layer:'heat',v:.24,wet:.25}
 },
 parts:{
  fists:{
   chords:'D5 *2 | Gm | Eb A5',
   koto:`D4:1 D4:1 .:1 D5:1 Eb5:2 D5:2 A4:2 Bb4:1 A4:1 .:1 G4:1 ~A4:2
         D4:1 D4:1 .:1 D5:1 Eb5:2 D5:2 G5:2 Eb5:1 D5:1 .:1 Bb4:1 ~A4:2
         G4:1 G4:1 .:1 G5:1 A5:2 G5:2 D5:2 Eb5:1 D5:1 .:1 Bb4:1 ~D5:2
         Bb5:1 G5:1 Eb5:1 D5:1 Bb4:1 A4:1 G4:1 Eb4:1 A3:2 .:1 A3:1 Bb3:2 A3:2`,
   lead:`D4:1 D4:1 .:1 D5:1 Eb5:2 D5:2 A4:2 Bb4:1 A4:1 .:1 G4:1 ~A4:2
         D4:1 D4:1 .:1 D5:1 Eb5:2 D5:2 G5:2 Eb5:1 D5:1 .:1 Bb4:1 ~A4:2
         G4:1 G4:1 .:1 G5:1 A5:2 G5:2 D5:2 Eb5:1 D5:1 .:1 Bb4:1 ~D5:2
         Bb5:1 G5:1 Eb5:1 D5:1 Bb4:1 A4:1 G4:1 Eb4:1 .:4 Bb4:2 A4:2`,
   bass:`D2:1 D2:1 .:1 D2:1 Eb2:2 D2:2 A1:2 Bb1:1 A1:1 .:1 G1:1 A1:2 *2
         G1:1 G1:1 .:1 G1:1 A1:2 G1:2 D2:2 Eb2:1 D2:1 .:1 Bb1:1 D2:2
         Eb2:6 Eb2:2 A1:2 .:1 A1:1 Bb1:2 A1:2`,
   guitar:`D3:1 D3:1 .:1 D3:1 Eb3:2 D3:2 A2:2 Bb2:1 A2:1 .:1 G2:1 A2:2 *2
           G2:1 G2:1 .:1 G2:1 A2:2 G2:2 D3:2 Eb3:1 D3:1 .:1 Bb2:1 D3:2
           Eb3:6 Eb3:2 A2:2 .:1 A2:1 Bb2:2 A2:2`,
   kick:'x..x ..x. x..x ..x. *3 | x... ..x. x..x x.x.',
   odaiko:'X... .... X... .... *3 | X... .... X..x X.X.',
   shime:'X.oo X.oo X.oo X.oo *3 | xoxo xoxo X..x X.X.',
   ka:'.... x... .... x... *3 | .... x... .... ....',
   snare:'.... X..o .... X... | .... X..o .... X.oo | .... X..o .... X... | .... X... x..x xXXX',
   crash:'x... .... .... .... | stop',
   second:'D5:12 ~Eb5:2 ~D5:2 | A5:14 .:2 | Bb5:6 ~A5:2 G5:6 .:2 | G5:8 ~A5:6 .:2',
   shout:'.:12 A3:1 ~E3:2 .:1 | .:14 A3:1 ~E3:1 | .:12 A3:1 ~E3:2 .:1 | .:8 A3:1 ~E3:2 .:1 D4:1 ~A3:2 .:1',
   row:'xoox ooxo xoox ooxo',
   low:'X... ..X. X... ..X. *3 | X... .... X..x X.X.',
   high:'.... .... ...x ..xx | .... .... ..x. xx.. | .... .... ...x ..xx | .... .... .xx. .x.x'
  },
  A:{
   chords:'D5 | Eb | Gm | A7sus4 | D5 | Bb | Ebmaj7 | D5',
   lead:`A4:2 D5:2 Eb5:1 ~D5:3 .:2 A4:2 Bb4:2 A4:2 | G4:4 .:2 G4:2 A4:2 Bb4:2 D5:4
         D5:2 G5:2 A5:1 ~G5:3 .:2 D5:2 Eb5:2 D5:2 | A4:6 .:2 Bb4:1 A4:1 G4:2 A4:4
         A4:2 D5:2 Eb5:1 ~D5:3 .:2 D5:2 Eb5:2 G5:2 | Bb5:4 A5:2 G5:2 D5:4 .:4
         Eb5:2 G5:2 Eb5:2 D5:1 Bb4:3 G4:2 A4:2 Bb4:2 | Eb5:3 ~D5:9 .:4`,
   second:`D4:2 G4:2 Bb4:1 ~A4:3 .:2 D4:2 G4:2 D4:2 | Eb4:4 .:2 Eb4:2 D4:2 G4:2 Bb4:4
           Bb4:2 D5:2 Eb5:1 ~D5:3 .:2 G4:2 Bb4:2 G4:2 | D4:6 .:2 G4:1 E4:1 D4:2 E4:4
           D4:2 G4:2 Bb4:1 ~A4:3 .:2 A4:2 Bb4:2 D5:2 | F5:4 F5:2 D5:2 Bb4:4 .:4
           G4:2 Bb4:2 G4:2 G4:1 G4:3 Eb4:2 D4:2 G4:2 | G4:3 ~A4:9 .:4`,
   koto:`D4:2 A3:1 D4:1 Eb4:2 D4:1 A3:1 D4:2 A3:2 Bb3:2 A3:1 G3:1 | G3:2 Bb3:1 Eb4:1 D4:2 Bb3:1 G3:1 Eb4:2 Bb3:2 D4:2 Bb3:1 A3:1
         G3:2 D4:1 G4:1 Eb4:2 D4:1 Bb3:1 G4:2 D4:2 Eb4:2 D4:1 Bb3:1 | A3:2 D4:1 A4:1 Bb4:2 A4:1 D4:1 A3:2 D4:2 Bb3:2 A3:1 G3:1
         D4:2 A3:1 D4:1 Eb4:2 D4:1 A3:1 D4:2 A3:2 Bb3:2 A3:1 G3:1 | Bb3:2 D4:1 G4:1 A4:2 G4:1 D4:1 G5:1 D5:1 Bb4:1 A4:1 G4:1 D4:1 Bb3:1 A3:1
         G3:2 Bb3:1 Eb4:1 D4:2 Bb3:1 G3:1 Eb4:2 Bb3:2 D4:2 Bb3:1 G3:1 | D4:2 A3:1 D4:1 A4:2 D4:1 A3:1 .:2 D5:1 D5:1 Eb5:2 ~D5:2`,
   bass:'1:2 1:1 1:1 1:2 1:1 1:1 1:2 1:1 1:1 5:2 8:2',
   guitar:'1:2 1?:1 1?:1 .:4 1:2 1?:1 1?:1 .:4',
   kick:'x.xx ..x. x.xx ..x.',
   odaiko:'X... .... .... .... | rest | X... .... .... .... | .... .... ..X. X.X.',
   shime:'XooX ooXo oXoo X.X.',
   ka:'.... x... .... x.xx',
   snare:'.... X..o .... X... | .... X..o .o.. X... | .... X..o .... X... | .... X... ..x. xxX. | .... X..o .... X... | .... X..o .o.. X... | .... X..o .... X... | .... X..o x.x. xXXX',
   open:'x... x... x... x...',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | stop',
   shout:'rest *3 | .:12 A3:1 ~E3:2 .:1 | rest *3 | .:12 D4:1 ~A3:2 .:1',
   row:'oXoo Xoox ooXo oXoX',
   low:'.... .... .... ..x. | .... .... x..x ....',
   mid:'rest | .... .... .... x.x.',
   high:'.... ..x. .... .... | .... .... .... ...x'
  },
  B:{
   chords:'Gm | Gm/Eb | F | Dm | Bb | Gm7 | Bb C | D',
   lead:`G4:3 D5:3 Eb5:2 D5:2 A4:2 Bb4:4 | _:2 G4:2 Bb4:2 D5:2 G5:6 .:2
         A5:3 G5:1 ~F5:4 C5:2 D5:2 F5:4 | F5:1 ~D5:7 .:2 A4:2 C5:2 D5:2
         Bb4:3 F5:3 G5:2 F5:2 C5:2 D5:4 | _:2 Bb4:2 D5:2 F5:2 Bb5:6 .:2
         F5:2 D5:2 F5:2 Bb5:2 G5:2 E5:2 G5:2 C6:2 | D6:10 ~A5:2 F#5:2 .:2`,
   flute:`G4:3 D5:3 Eb5:2 D5:2 A4:2 Bb4:4 | _:2 G4:2 Bb4:2 D5:2 G5:6 .:2 | rest *2
          Bb4:3 F5:3 G5:2 F5:2 C5:2 D5:4 | _:2 Bb4:2 D5:2 F5:2 Bb5:6 .:2 | rest *2`,
   breath:'x..x .... .... .... | .... .... x... .... | rest *2 | x..x .... .... .... | .... .... x... .... | rest *2',
   second:`Bb5:6 ~A5:2 G5:4 D5:4 | Eb5:6 ~D5:2 Bb4:6 .:2
           C5:6 ~D5:2 A4:4 C5:4 | A4:8 .:2 F4:2 A4:2 A4:2
           D5:6 ~Eb5:2 D5:4 Bb4:4 | Bb4:2 G4:2 Bb4:2 D5:2 G5:6 .:2
           D5:2 Bb4:2 D5:2 F5:2 E5:2 C5:2 E5:2 G5:2 | A5:10 ~F#5:2 D5:2 .:2`,
   koto:`G3:1 D4:1 G4:1 A4:1 Bb4:1 A4:1 G4:1 D4:1 G3:1 D4:1 G4:1 A4:1 Bb4:1 A4:1 G4:1 D4:1
         G3:1 Bb3:1 Eb4:1 G4:1 Bb4:1 G4:1 Eb4:1 Bb3:1 G3:1 Bb3:1 Eb4:1 G4:1 Bb4:1 G4:1 Eb4:1 Bb3:1
         A3:1 C4:1 F4:1 G4:1 A4:1 G4:1 F4:1 C4:1 A3:1 C4:1 F4:1 G4:1 A4:1 C5:1 A4:1 F4:1
         A3:1 D4:1 F4:1 A4:1 D5:1 A4:1 F4:1 D4:1 A3:1 D4:1 F4:1 A4:1 D5:1 A4:1 F4:1 D4:1
         Bb3:1 D4:1 F4:1 G4:1 Bb4:1 G4:1 F4:1 D4:1 Bb3:1 D4:1 F4:1 G4:1 Bb4:1 G4:1 F4:1 D4:1
         G3:1 D4:1 F4:1 G4:1 Bb4:1 G4:1 F4:1 D4:1 G3:1 D4:1 F4:1 G4:1 Bb4:1 G4:1 F4:1 D4:1
         F4:1 Bb3:1 D4:1 F4:1 Bb4:1 F4:1 Bb4:1 D5:1 G4:1 C4:1 E4:1 G4:1 C5:1 G4:1 C5:1 E5:1
         F#5:1 D5:1 A4:1 F#4:1 D5:1 A4:1 F#4:1 D4:1 A4:1 F#4:1 D4:1 A3:1 D4:4`,
   bass:'1:3 1:3 1:4 1:2 5:2 8:2 *6 | 1:3 1:3 1:2 1:3 1:3 1:2 | 1:3 1:3 1:4 1:2 5:2 3:2',
   guitar:'1:6 1:4 1:6 *6 | 1:3 1:3 1:2 1:3 1:3 1:2 | 1:12 .:4',
   pad:'c:16 *6 | c:8 c:8 | c:16',
   kick:'x... ..x. ..x. ...x *6 | x..x ..x. x..x ..x. | x... ..x. .... ....',
   odaiko:'X... .... .... .... *6 | X... .... X... .... | X... .... .... ....',
   shime:'x.o. x.o. x.o. x.oo',
   ka:'.... x... .... x...',
   snare:'.... X... .... X... | .... X... .... X..o | .... X... .... X... | .... X..o .o.. X.oo | .... X... .... X... | .... X... .... X..o | .... X... .... X... | X... X... x.x. xXXX',
   open:'x... x... x... x...',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | rest | rest | x... .... .... ....',
   shout:'rest *6 | rest | .:12 D4:1 ~A3:2 .:1',
   row:'xoxX oxoX xoxX oxoX',
   low:'X... .... ..X. ....',
   mid:'rest | .... .... .... ..xx',
   high:'.... .... .... x..x | .... ..x. .... ....'
  },
  petals:{
   chords:'D | Bm7/G | Bm7 | A7sus4 A | Bm7/G | Em7 | B7sus4 *2',
   flute:`D5:6 A5:6 B5:4 | A5:4 E5:4 F#5:8
          _:2 E5:2 F#5:2 A5:2 B5:6 ~A5:2 | A5:4 ~F#5:2 ~E5:6 .:4
          D5:3 E5:1 F#5:4 A5:6 ~F#5:2 | E5:6 ~D5:2 B4:4 E5:4
          F#5:2 ~A5:2 ~B5:12 | _:4 .:12`,
   breath:'x... ..x. .... .... | rest | .... .... x... .... | rest | x... .... x... .... | x... .... .... .... | x... .... .... .... | rest',
   koto:`D4:1 A4:1 D5:1 E5:1 F#5:2 E5:1 D5:1 A4:2 B4:2 A4:2 F#4:2 | G3:1 D4:1 A4:1 B4:1 D5:2 B4:1 A4:1 F#4:2 A4:2 D4:4
         B3:1 F#4:1 A4:1 B4:1 D5:2 B4:1 A4:1 F#4:2 E4:2 D4:2 A3:2 | A3:1 E4:1 A4:1 B4:1 D5:2 B4:1 A4:1 E4:2 B4:2 C#5:2 E5:2
         G3:1 D4:1 A4:1 B4:1 D5:1 E5:1 F#5:1 A5:1 F#5:2 D5:2 B4:2 A4:2 | E4:1 B4:1 D5:1 E5:1 G5:2 E5:1 D5:1 B4:2 A4:2 G4:2 E4:2
         B4:1 A4:1 F#4:1 E4:1 B3:12 | rest`,
   pad:'c:16 *3 | c:8 c:8 | c:16 *3 | rest',
   bass:'1?:10 5?:2 8?:4 *3 | 1?:8 1?:4 3?:4 | 1?:10 5?:2 8?:4 | 1:8 5:4 1:4 | 1:16 | rest',
   lead:`D4:6 A4:6 B4:4 | A4:4 E4:4 F#4:4 A4:2 D5:2
         F#5:6 ~E5:2 D5:4 B4:4 | D5:4 ~E5:8 .:4
         B4:6 ~A4:2 D5:6 ~B4:2 | B4:6 ~A4:2 G4:4 B4:4 | rest *2`,
   second:'F#5:6 ~E5:2 D5:4 F#5:4 | D5:6 ~C#5:2 B4:8 | .:8 F#5:6 ~E5:2 | E5:4 ~D5:2 ~C#5:6 .:4 | .:8 D5:6 ~A4:2 | G4:6 ~F#4:2 E4:4 G4:4 | rest *2',
   guitar:'1:16 *6 | 1:10 .:6 | rest',
   kick:'x... .... ..x. .... *6 | rest *2',
   odaiko:'X... .... .... ..o. | o... .... .... ..o. | x... .... .... ..o. | o... .... ..o. o.x. | x... .... .... ..o. | o... .... ..o. o.x. | X... ..X. ...X ...X | ..X. X.xx rrX. ....',
   shime:'.... .... x... ..oo | .... .... x... .o.o | .... .... x... ..oo | .... .... x... oooo | .... .... x... ..oo | .... .... x... .... | rest *2',
   ka:'.... .... .... .... | .... .... ..x. .... | rest | .... .... ..x. x... | rest | .... .... ..x. x... | rest *2',
   snare:'.... .... X... .... *5 | .... .... X... oxxX | rest | .... .... ..X. ....',
   open:'o... o... o... o... *6 | rest *2',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | rest *3',
   shout:'rest *7 | .:12 A3:2 ~E4:2',
   low:'x... ..o. .... x.o. *6 | X... ..x. ...x ...x | ..x. x.xx oox. ....',
   row:'o.oo o.oo x.oo o.oo *6 | rest *2',
   high:'.... ..x. .... .... | .... ..x. ...x .x.. | .... ..x. .... .... | .... ..x. ...x .x.. | .... ..x. .... .... | .... ..x. ...x .xx. | rest | .... .... rrx. ....',
   mid:'rest | .... .... .... x... | rest | .... .... .... x... | rest | .... .... .... x..x | rest | .... ..oo rrx. ....'
  },
  A2:{
   chords:'E5 | F | Am | B7sus4 | E5 | C | Fmaj7 | E5',
   lead:`B4:2 E5:2 F5:1 ~E5:3 .:2 B4:2 C5:2 B4:2 | A4:4 .:2 A4:2 B4:2 C5:2 E5:4
         E5:2 A5:2 B5:1 ~A5:3 .:2 E5:2 F5:2 E5:2 | B4:6 B4:1 C5:1 E5:1 F5:1 E5:1 C5:1 B4:4
         B4:2 E5:2 F5:1 ~E5:3 .:2 E5:2 F5:2 A5:2 | C6:4 B5:2 A5:2 E5:4 .:4
         F5:2 A5:2 F5:2 E5:1 C5:3 A4:2 B4:2 C5:2 | F5:3 ~E5:9 .:4`,
   second:`E4:2 A4:2 C5:1 ~B4:3 .:2 E4:2 A4:2 E4:2 | F4:4 .:2 F4:2 E4:2 A4:2 C5:4
           C5:2 E5:2 F5:1 ~E5:3 .:2 A4:2 C5:2 A4:2 | E4:6 E4:1 A4:1 B4:1 C5:1 B4:1 A4:1 E4:4
           E5:6 ~F5:2 E5:4 C5:4 | E5:4 G5:2 E5:2 C5:4 .:4
           A4:2 C5:2 A4:2 A4:1 A4:3 F4:2 E4:2 A4:2 | A4:3 ~B4:9 .:4`,
   koto:`E4:1 E4:1 B3:1 E4:1 F4:1 F4:1 E4:1 B3:1 E4:1 E4:1 B3:1 B3:1 C4:1 C4:1 B3:1 A3:1 | A3:1 A3:1 C4:1 F4:1 E4:1 E4:1 C4:1 A3:1 F4:1 F4:1 C4:1 C4:1 E4:1 E4:1 C4:1 B3:1
         A3:1 A3:1 E4:1 A4:1 F4:1 F4:1 E4:1 C4:1 A4:1 A4:1 E4:1 E4:1 F4:1 F4:1 E4:1 C4:1 | B3:1 B3:1 E4:1 B4:1 C5:1 C5:1 B4:1 E4:1 B3:1 B3:1 E4:1 E4:1 C4:1 C4:1 B3:1 A3:1
         E4:1 E4:1 B3:1 E4:1 F4:1 F4:1 E4:1 B3:1 E4:1 E4:1 B3:1 B3:1 C4:1 C4:1 B3:1 A3:1 | C4:1 C4:1 E4:1 A4:1 B4:1 B4:1 A4:1 E4:1 A5:1 E5:1 C5:1 B4:1 A4:1 E4:1 C4:1 B3:1
         A3:1 A3:1 C4:1 F4:1 E4:1 E4:1 C4:1 A3:1 F4:1 F4:1 C4:1 C4:1 E4:1 E4:1 C4:1 A3:1 | E4:1 E4:1 B3:1 E4:1 B4:1 B4:1 E4:1 B3:1 .:2 E5:1 E5:1 F5:2 ~E5:2`,
   bass:'1:2 1:1 1:1 1:2 1:1 1:1 1:2 1:1 1:1 5:2 8:2 *4 | 1:1 1:1 1:1 1:1 1:1 1:1 8:1 1:1 1:1 1:1 1:1 1:1 5:2 8:2 *4',
   guitar:'1:2 1?:1 1?:1 .:2 1:2 1:2 1?:1 1?:1 .:2 1:2 *4 | 1:3 1:3 1:4 1:3 1:3 *4',
   kick:'x.xx ..x. x.xx ..x. *4 | x..x x... x..x x... *4',
   odaiko:'X... .... .... .... | rest | X... .... .... .... | .... .... ..X. X.X. | X... .... X... .... *3 | X... .... ..X. X.X.',
   shime:'XooX ooXo oXoo X.X.',
   ka:'.... x... .... x.xx *4 | ..x. ..x. ..x. ..x. *4',
   snare:'.... X..o .... X... | .... X..o .o.. X... | .... X..o .... X... | .... X... ..x. xxXX | ..X. ..X. ..X. ..X. *3 | ..X. ..X. x.x. xXXX',
   open:'x... x... x... x...',
   crash:'x... .... .... .... | rest',
   shout:'rest *3 | .:12 B3:1 ~F#3:2 .:1 | rest *3 | .:12 E4:1 ~B3:2 .:1',
   row:'oXoo Xoox ooXo oXoX',
   low:'X... ..x. .... ..X. | X... .... x..x .... *3 | X... ..X. X... ..X. *3 | X... .... x..x X.X.',
   mid:'rest | .... .... .... x.x.',
   high:'.... ..x. .... .... | .... .... .... ...x | .... ..x. .... ..xx | .... .... .xx. ...x'
  },
  turn:{
   chords:'E5 | F | G | A5',
   koto:`E4:1 E4:1 .:1 E5:1 F5:2 E5:2 B4:2 C5:1 B4:1 .:1 A4:1 ~B4:2
         F4:1 F4:1 .:1 F5:1 A5:2 F5:2 C5:2 E5:1 C5:1 .:1 B4:1 ~C5:2
         G4:1 G4:1 .:1 G5:1 A5:2 G5:2 D5:2 E5:1 D5:1 .:1 B4:1 ~D5:2
         A4:4 A4:4 A4:4 .:4`,
   lead:`B5:1 C6:1 B5:1 A5:1 F5:1 E5:1 F5:1 A5:1 B5:2 E5:1 F5:1 E5:1 C5:1 B4:2
         A4:1 B4:1 C5:1 E5:1 F5:1 E5:1 F5:1 A5:1 C6:2 B5:1 A5:1 F5:2 ~E5:2
         D5:1 E5:1 G5:1 A5:1 B5:2 G5:1 A5:1 B5:1 A5:1 G5:1 E5:1 D5:1 E5:1 G5:2
         A5:4 A5:4 A5:4 .:4`,
   bass:`E1:1 E1:1 .:1 E2:1 F2:2 E2:2 B1:2 C2:1 B1:1 .:1 A1:1 B1:2
         F1:1 F1:1 .:1 F2:1 A2:2 F2:2 C2:2 E2:1 C2:1 .:1 B1:1 C2:2
         G1:1 G1:1 .:1 G2:1 A2:2 G2:2 D2:2 E2:1 D2:1 .:1 B1:1 D2:2
         A1:4 A1:4 A1:4 .:4`,
   guitar:`E2:1 E2:1 .:1 E3:1 F3:2 E3:2 B2:2 C3:1 B2:1 .:1 A2:1 B2:2
           F2:1 F2:1 .:1 F3:1 A3:2 F3:2 C3:2 E3:1 C3:1 .:1 B2:1 C3:2
           G2:1 G2:1 .:1 G3:1 A3:2 G3:2 D3:2 E3:1 D3:1 .:1 B2:1 D3:2
           A2:4 A2:4 A2:4 .:4`,
   kick:'x..x ..x. x..x ..x. *3 | x... x... x... ....',
   odaiko:'X... .... X... .... *3 | X... X... X... ....',
   shime:'X.oo X.oo X.oo X.oo *3 | .... .... .... xxx.',
   ka:'.... x... .... x... *3 | .... .... .... xxx.',
   snare:'.... X..o .... X... | .... X..o .... X.oo | .... X..o x.x. xXXX | X... X... X... ....',
   crash:'x... .... .... .... | rest *3',
   second:'.:14 E5:2 | .:12 C5:2 A4:2 | .:12 B4:2 D5:2 | E5:4 E5:4 E5:4 .:4',
   shout:'.:12 B3:1 ~F#3:2 .:1 | .:12 B3:1 ~F#3:2 .:1 | .:12 B3:1 ~F#3:2 .:1 | .:12 D4:1 D4:1 ~A3:1 .:1',
   row:'xoox ooxo xoox ooxo *3 | .... .... .... XXX.',
   low:'X... ..X. X... ..X. *3 | X... X... X... ....',
   mid:'.... .... .... .... | .... .... .x.x .x.. | .... ..xx .x.. xx.. | rest',
   high:'.... .... ...x ..xx | .... .... x.x. x.x. | .... xx.. x.xx ..xx | rest'
  }
 }
}
