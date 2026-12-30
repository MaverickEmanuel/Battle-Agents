// Daily Stand-Up: sun through the window, everybody on their feet. Somebody whistles, a guitar goes wah, and fingers snap.
// The chords take the stairs down and up again. In the middle every instrument reports in turn, and the bass has the motif.
import {drum} from '../instruments.js'
export default {
 key:'F major',bpm:103,soft:2,swing:.3,room:.7,
 band:{
  whistle:{osc:[['sine',0,.85],['sine',12,.05],['tri',0,.08]],amp:[.035,.3,.85,.07],vib:[.01,5.6,.22],gate:.93},
  // A muted string under a pedal: the filter opens a moment after the note, and that is the wah.
  wah:{osc:[['saw',0,.55],['pulse',0,.35,.3]],amp:[.002,.21,0,.05],cut:[170,1.1,5600,.055,.042],q:4.2,gate:1},
  finger:{osc:[['tri',0,.75],['saw',0,.4],['pulse',0,.16,.3]],amp:[.003,.24,.5,.04],cut:[190,2.6,1900,.002,.08],q:1.5,drive:1.5,gate:.84},
  snap:drum(.15,m=>{m.air(0,.02,2300,{v:.9,q:2.2});m.air(.007,.13,1750,{to:1500,v:.8,q:3});m.osc(.004,.03,1580,{to:1250,w:'sine',v:.4})}),
  scratch:drum(.34,m=>m.air(0,.11,600,{to:2600,v:.8,q:2.6,a:.02}),m=>m.air(.13,.07,2300,{to:700,v:.7,q:2.6,a:.01}),m=>m.air(.22,.12,600,{to:3000,v:.8,q:2.6,a:.02}))
 },
 form:'A B round A2 B2',
 lines:{
  whistle:{play:'whistle',layer:'base',v:.25,echo:.16,wet:.22,pan:.08},
  second:{play:'flute',layer:'base',v:.2,echo:.12,wet:.25,pan:-.35},
  brass:{play:'brass',layer:'base',v:.24,wet:.2,pan:-.1},
  stab:{play:'brass',layer:'base',v:.09,low:'F3',wet:.25,pan:.35},
  solo:{play:'keys',layer:'base',v:.26,echo:.2,wet:.25,pan:-.2},
  wah:{play:'wah',layer:'base',v:.38,low:'F2',wet:.08,pan:.4},
  keys:{play:'keys',layer:'base',v:.13,low:'F3',wet:.18,pan:-.35},
  bass:{play:'finger',layer:'base',v:.36,low:'E1',duck:.15},
  kick:{play:'kick',layer:'base',v:.5},
  snap:{play:'snap',layer:'base',v:.85,wet:.22,pan:-.1},
  snare:{play:'snare',layer:'base',v:.3,wet:.12},
  hat:{play:'hat',layer:'base',v:.32,pan:.25},
  open:{play:'open',layer:'base',v:.16,pan:.25},
  shaker:{play:'shaker',layer:'base',v:.5,pan:-.3},
  scratch:{play:'scratch',layer:'base',v:.5,wet:.15,pan:.3}
 },
 parts:{
  A:{
   chords:'Am7/F | F/D | Bb/G | Bb/C Edim/C | Am7/F | C#dim/A | Dm/Bb | Bdim7 Bb/C',
   whistle:`A5:2 G5:1 A5:3 F5:2 D5:3 C5:5    | .:2 C5:1 D5:1 F5:3 D5:1 A5:2 G5:2 F5:3 .:1
            Bb5:2 A5:1 Bb5:3 G5:2 F5:3 D5:5  | .:2 D5:1 E5:1 F5:3 D5:1 E5:4 .:4
            A5:2 G5:1 A5:3 F5:2 D5:3 C5:5    | .:2 C#5:1 E5:1 G5:3 F5:1 E5:6 .:2
            D6:2 C6:1 D6:3 Bb5:2 A5:3 F5:5   | .:2 F5:1 G#5:1 B5:3 B5:1 C6:3 Bb5:1 G5:2 .:2`,
   wah:'8:1 .:2 8:1 .:1 10:1 12:1 .:1 14:1 .:1 12:1 10:1 .:2 8?:1 .:1',
   keys:'c:3 .:3 c:1 .:3 c:2 .:4',
   bass:`F1:2 .:1 F1:2 .:1 A1:1 C2:1 .:2 D2:2 .:1 F2:1 E2:1 Eb2:1   | D2:2 .:1 D2:2 .:1 F2:1 A2:1 .:2 D2:2 .:1 C2:1 A1:1 G#1:1
         G1:2 .:1 G1:2 .:1 Bb1:1 D2:1 .:2 F2:2 .:1 G2:1 D2:1 C#2:1 | C2:2 .:1 C2:2 .:1 F2:1 G2:1 .:2 Bb1:2 .:1 C2:1 D2:1 E2:1
         F1:2 .:1 F1:2 .:1 C2:1 D2:1 .:2 F2:2 .:1 E2:1 D2:1 Bb1:1  | A1:2 .:1 A1:2 .:1 C#2:1 E2:1 .:2 G2:2 .:1 E2:1 C#2:1 A1:1
         Bb1:2 .:1 Bb1:2 .:1 D2:1 F2:1 .:2 A2:2 .:1 F2:1 D2:1 Bb1:1 | B1:2 .:1 B1:2 .:1 D2:1 F2:1 C2:2 .:1 C2:2 .:1 C2:1 B1:1`,
   kick:'x..x ...x ..x. .... | x..x ...x ..x. .x..',
   snap:'.... x... .... x...',
   snare:'.... ...o .o.. ...o *7 | .... ...o .o.. o.xx',
   hat:'x.xo x.xo x.xo xoxo',
   open:'rest *3 | .... .... .... ..x. | rest *3 | .... .... .... x...'
  },
  B:{
   chords:'Dm/Bb | C/A | Cm/Ab | Bb/G Edim/C | Dm/Bb | C#dim/A | F/D Bdim/G | Bb/G Bb/C',
   brass:`F4:2 A4:2 D5:8 ~C5:2 A4:2   | C5:6 ~Bb4:1 ~A4:1 G4:4 .:4
          Eb4:2 G4:2 C5:8 ~Bb4:2 G4:2 | Bb4:6 ~A4:1 ~G4:1 E4:4 .:4
          F4:2 A4:2 D5:6 C5:2 D5:2 F5:2 | E5:6 ~C#5:2 A4:4 .:4
          F5:4 E5:2 D5:2 B4:6 .:2     | Bb4:4 D5:4 C5:6 .:2`,
   whistle:`rest | .:11 C5:1 E5:1 G5:1 A5:2 | rest | .:11 G5:1 A5:1 Bb5:1 C6:2
            rest | .:11 E5:1 G5:1 A5:1 C#6:2 | .:10 D5:2 F5:2 A5:2 | G5:6 .:10`,
   wah:'.:2 10?:1 12:1 .:2 10:1 .:1 .:2 12?:1 14:1 .:2 12:1 .:1',
   keys:'c:3 .:3 c:1 .:3 c:2 .:4 *7 | c:8 c:8',
   bass:'1:3 1:1 .:2 8:1 1:3 .:2 3:2 8:2 *6 | 1:3 1:1 .:2 8:1 .:1 1:3 1:1 .:2 3:1 8:1 *2',
   kick:'x..x ..xx .... ..x.',
   snap:'.... x... .... x...',
   snare:'.... x..o .o.. x... *7 | .... x..o .o.. x.xx',
   shaker:'oxoX oxoX oxoX oxoX',
   hat:'x.x. x.x. x.x. x.x.',
   open:'.... .... .... ..x.',
   scratch:'rest *7 | .... .... .... x...'
  },
  round:{
   chords:'F9 *2 | Bb9 *2 | Fm/Db | Gm7b5/Eb | Bb/C *2',
   bass:`F2:3 C3:3 D3:2 C3:2 G2:2 A2:4 | .:2 F2:1 .:1 Ab2:1 A2:1 .:2 C3:1 D3:1 Eb3:1 D3:1 C3:1 A2:1 F2:2
         Bb1:2 .:8 Bb1:1 .:1 Bb1:1 .:3 *2 | Db2:3 .:7 Ab1:2 Db2:2 .:2 | Eb2:3 .:7 Bb1:2 Eb2:2 .:2
         C2:2 .:1 C2:2 .:1 C2:1 C2:1 .:2 Bb1:2 .:4 | C2:2 .:14`,
   wah:`rest *2 | Bb4:1 .:1 Bb4:1 D5:1 .:1 F5:1 .:1 G5:1 F5:1 .:1 D5:1 C#5:1 C5:1 .:1 Bb4:1 .:1
        Ab5:2 .:1 G5:1 F5:1 .:1 D5:1 F5:1 .:2 Bb4:1 C5:1 D5:2 .:2 | rest *4`,
   solo:`rest *4 | F5:3 Ab5:1 C6:4 Ab5:2 F5:2 Eb5:4 | G5:3 Bb5:1 Db6:4 Bb5:2 G5:2 F5:4 | G5:4 .:12 | rest`,
   keys:'rest *4 | c:4 .:2 c:2 .:2 c:2 .:4 *2 | c:4 .:12 | rest',
   whistle:'rest *7 | .:8 C5:2 D5:1 E5:1 G5:4',
   kick:'x... .... ..x. .... *6 | x..x ..xx .x.. ..x. | x... .... .... ....',
   snap:'.... x... .... x... *7 | .... x... .... ....',
   snare:'rest *6 | .... x..o .or. x.xX | rest',
   hat:'x.x. x.x. x.x. x.x. *6 | x.xo x.xo x.xo x... | rest',
   scratch:'rest | .... .... .... x... | rest | .... .... .... x... | rest *4'
  },
  A2:{
   chords:'Am7/F | F/D | Bb/G | Bb/C Edim/C | F6 | C#dim/A | Dm/Bb | Bdim7 Bb/C',
   whistle:`A5:2 G5:1 A5:3 F5:2 D5:3 C5:5    | .:2 C5:1 D5:1 F5:3 D5:1 A5:2 G5:2 F5:3 .:1
            Bb5:2 A5:1 Bb5:3 G5:2 F5:3 D5:5  | .:2 D5:1 E5:1 F5:3 D5:1 E5:2 G5:2 C6:2 .:2
            F5:3 C6:3 D6:2 C6:2 G5:2 A5:4    | .:2 C#5:1 E5:1 G5:3 F5:1 E5:6 .:2
            D6:2 C6:1 D6:3 Bb5:2 A5:3 F5:5   | .:2 F5:1 G#5:1 B5:3 B5:1 C6:3 Bb5:1 G5:2 .:2`,
   second:`C5:6 A4:5 G4:5 | F4:4 A4:4 C5:4 A4:3 .:1
           D5:6 Bb4:5 A4:5 | Bb4:7 .:1 Bb4:4 .:4
           A4:6 F4:4 C5:6 | G4:7 .:1 C#5:6 .:2
           F5:6 D5:5 D5:5 | D5:7 .:1 F5:4 D5:2 .:2`,
   stab:'rest | .:13 c:1 c:2 | rest | .:13 c:1 c!:2 | rest | .:13 c:1 c:2 | rest | c:2 .:6 c:2 .:6',
   wah:'8:1 .:2 8:1 .:1 10:1 12:1 .:1 14:1 .:1 12:1 10:1 .:2 8?:1 .:1',
   keys:'c:3 .:3 c:1 .:3 c:2 .:4',
   bass:`F1:2 .:1 F1:2 .:1 F2:1 C2:1 .:2 D2:2 .:1 F2:1 E2:1 Eb2:1   | D2:2 .:1 D2:2 .:1 D3:1 C3:1 .:2 A2:2 .:1 F2:1 A1:1 G#1:1
         G1:2 .:1 G1:2 .:1 G2:1 F2:1 .:2 D2:2 .:1 D2:1 Bb1:1 B1:1  | C2:2 .:1 C2:2 .:1 C3:1 Bb2:1 .:2 G2:2 .:1 E2:1 G1:1 E1:1
         F1:2 .:1 F1:2 .:1 C2:1 D2:1 .:2 F2:2 .:1 E2:1 D2:1 Bb1:1  | A1:2 .:1 A1:2 .:1 A2:1 G2:1 .:2 E2:2 .:1 C#2:1 E2:1 A1:1
         Bb1:2 .:1 Bb1:2 .:1 D2:1 F2:1 .:2 A2:2 .:1 F2:1 D2:1 Bb1:1 | B1:2 .:1 B1:2 .:1 D2:1 F2:1 C2:2 .:1 C2:2 .:1 C2:1 B1:1`,
   kick:'x..x ...x ..x. .... | x..x ...x ..x. .x..',
   snap:'.... x... .... x...',
   snare:'.... x..o .o.. x..o *7 | .... x..o .o.. o.xx',
   hat:'x.xo x.xo x.xo xoxo',
   shaker:'..x. ..x. ..x. ..x.',
   open:'rest *3 | .... .... .... ..x. | rest *3 | .... .... .... x...'
  },
  B2:{
   chords:'Dm/Bb | C/A | Cm/Ab | Bb/G Edim/C | Dm/Bb | C#dim/A | F/D Bdim/G | Bb/G Bb/C',
   brass:`F4:2 A4:2 D5:8 ~C5:2 A4:2   | C5:6 ~Bb4:1 ~A4:1 G4:4 .:4
          Eb4:2 G4:2 C5:8 ~Bb4:2 G4:2 | Bb4:6 ~A4:1 ~G4:1 E4:4 .:4
          F4:2 A4:2 D5:6 C5:2 D5:2 F5:2 | E5:6 ~C#5:2 A4:4 .:4
          F5:4 E5:2 D5:2 B4:6 .:2     | Bb4:4 D5:4 C5:6 .:2`,
   second:`.:4 F5:6 ~G5:2 A5:4 | G5:6 ~E5:2 E5:4 .:4
           .:4 Eb5:6 ~F5:2 G5:4 | F5:6 ~D5:2 Bb4:4 .:4
           .:4 F5:6 ~G5:2 A5:4 | G5:6 ~E5:2 C#5:4 .:4
           A5:6 F5:2 D5:6 .:2 | D5:4 F5:4 G5:6 .:2`,
   whistle:`rest | .:11 C5:1 E5:1 G5:1 A5:2 | rest | .:11 G5:1 A5:1 Bb5:1 C6:2
            rest | .:11 E5:1 G5:1 A5:1 C#6:2 | rest | .:10 F5:2 G5:2 .:2`,
   wah:'.:2 10?:1 12:1 .:2 10:1 .:1 .:2 12?:1 14:1 .:2 12:1 .:1',
   keys:'c:3 .:3 c:1 .:3 c:2 .:4 *7 | c:8 c:8',
   bass:'1:3 1:1 .:2 8:1 1:3 .:2 3:2 8:2 *6 | 1:3 1:1 .:2 8:1 .:1 1:3 1:1 .:2 3:1 8:1 *2',
   kick:'x..x ..xx .... ..x.',
   snap:'.... x... .... x...',
   snare:'.... x..o .o.. x..o *7 | .... x..o x..x x.xx',
   shaker:'oxoX oxoX oxoX oxoX',
   hat:'x.xx x.xx x.xx x.xx',
   open:'.... .... .... ..x.'
  }
 }
}
