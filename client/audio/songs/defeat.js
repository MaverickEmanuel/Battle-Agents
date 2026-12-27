// Try, Catch, Try Again: a music box plays the motif in minor and stops before its last note. Somebody winds it up again.
// A cello catches the tune, over a bass that keeps sinking. Then the same tune stands up in major, and ends higher than it began.
import {drum} from '../instruments.js'
export default {
 key:'C minor to Eb major',bpm:77,soft:2,room:1.9,
 band:{
  box:{osc:[['sine',0,.75],['sine',24.1,.07],['tri',0,.08]],fm:[6.3,.55,.05],amp:[.001,.95,0,.5],gate:1},
  cello:{osc:[['saw',-.04,.5],['saw',.05,.4],['tri',0,.3]],amp:[.075,.5,.85,.17],cut:[280,2.3,1100,.09,.9],q:.7,vib:[.006,5.2,.28],gate:.97},
  felt:{osc:[['tri',0,.75],['sine',12,.12]],amp:[.005,.8,.1,.22],cut:[380,2.4,900,.003,.25],q:.7,gate:1},
  // Three teeth of the key in the back of the box.
  key:drum(.3,...[0,.09,.18].map(t=>m=>{m.osc(t,.02,2100,{to:1500,w:'tri',v:.5});m.air(t,.03,3100,{v:.5,q:1.4})}))
 },
 form:'try catch again',
 lines:{
  box:{play:'box',layer:'base',v:.4,echo:.2,wet:.45,pan:.1},
  lead:{play:'flute',layer:'base',v:.36,echo:.16,wet:.3,pan:-.05},
  cello:{play:'cello',layer:'base',v:.38,wet:.3,pan:-.2},
  second:{play:'cello',layer:'base',v:.17,wet:.35,pan:.35},
  arp:{play:'felt',layer:'base',v:.3,low:'C3',echo:.14,wet:.25,pan:.3},
  pad:{play:'pad',layer:'base',v:.07,low:'G3',wet:.4},
  bass:{play:'bass',layer:'base',v:.3,low:'E1',duck:.15},
  kick:{play:'kick',layer:'base',v:.44},
  snare:{play:'snare',layer:'base',v:.3,wet:.35},
  hat:{play:'hat',layer:'base',v:.24,pan:.3},
  low:{play:'low',layer:'base',v:.34,wet:.3},
  crash:{play:'crash',layer:'base',v:.13,wet:.3,pan:-.2},
  key:{play:'key',layer:'base',v:.8,wet:.3,pan:.15}
 },
 parts:{
  try:{
   chords:'Cm *2 | Cm/Ab | G7',
   box:`C5:3 G5:3 Ab5:2 G5:3 D5:5              | .:10 G4:2 C5:2 D5:2
        C5:3 G5:3 Ab5:2 G5:2 D5:2 Eb5:4        | D5:4 F5:2 Eb5:2 D5:2 B4:6`,
   key:'rest | ..x. ..x. .... .... | rest *2',
   pad:'rest | .:8 c:8 | c:16 *2',
   bass:'rest *2 | Ab1:14 .:2 | G1:14 .:2'
  },
  catch:{
   chords:'Cm | Cm/Bb | Cm/A | Cm/Ab',
   cello:`G3:4 C4:2 D4:2 Eb4:6 D4:2 | D4:4 ~C4:4 G3:6 .:2
          A3:4 C4:2 D4:2 Eb4:4 G4:4 | G4:4 ~F4:2 Eb4:2 C4:6 .:2`,
   box:'rest | .:10 Eb5:2 D5:2 G4:2 | rest | .:10 G5:2 Eb5:2 C5:2',
   arp:'1:4 8:2 10:2 12:4 10:2 8:2',
   pad:'c:16',
   bass:'1:14 .:2 *3 | 1:8 1:6 .:2',
   kick:'x.o. .... x.o. ....',
   hat:'rest *2 | ..o. ..o. ..o. ..o. *2',
   low:'rest *3 | .... .... .... x.x.'
  },
  again:{
   chords:'Eb/G | Ab | Fm7 | Bb7sus4 Bb7 | Eb | G7/B Cm | Ab Bb | Eb',
   lead:`Bb4:4 Eb5:2 F5:2 G5:6 F5:2 | F5:4 ~Eb5:4 C5:6 .:2
         C5:4 Eb5:2 F5:2 Ab5:4 C6:4 | Bb5:6 Ab5:2 F5:6 .:2
         Eb5:3 Bb5:3 C6:2 Bb5:2 F5:2 G5:4 | .:2 G5:2 B5:2 D6:2 C6:6 .:2
         C6:3 Bb5:1 Ab5:4 Bb5:2 C6:2 D6:4 | Eb6:12 .:4`,
   cello:`Bb3:4 Eb4:2 F4:2 G4:6 F4:2 | F4:4 ~Eb4:4 C4:6 .:2
          Ab3:8 C4:4 Eb4:4 | F4:6 Eb4:2 D4:6 .:2
          G3:8 Bb3:4 Eb4:4 | D4:6 F4:2 Eb4:6 .:2
          Eb4:6 C4:2 D4:4 F4:4 | G4:12 .:4`,
   second:`rest *4 | Bb4:6 Ab4:2 Bb4:4 Bb4:4 | G4:8 G4:6 .:2 | Ab4:6 Eb4:2 F4:4 Bb4:4 | Bb4:12 .:4`,
   box:'rest *3 | .:12 D5:2 F5:2 | Eb5:3 Bb5:3 C6:2 Bb5:2 F5:2 G5:4 | rest *2 | .:4 G5:2 Bb5:2 F5:2 G5:6',
   arp:'1:2 8:2 10:2 12:2 8:2 12:2 10:2 8:2 *7 | 1:2 8:2 10:2 12:10',
   pad:'c:16 *3 | c:8 c:8 | c:16 | c:8 c:8 *2 | c:16',
   bass:`1:6 1:2 1:4 8:4 *2 | 1:6 1:2 1:4 C2:2 A1:2 | 1:6 1:2 1:4 1:2 D2:2
         Eb2:6 Eb2:2 Bb1:4 Eb2:4 | B1:6 B1:2 C2:4 C2:2 Bb1:2 | Ab1:6 Ab1:2 Bb1:4 Bb1:2 D2:2 | Eb2:12 .:4`,
   kick:'x... ..x. x... .... *7 | x... .... .... ....',
   snare:'.... x... .... x... *3 | .... x... x.x. xxXX | .... x... .... x... *2 | .... x... x.xo xxXX | rest',
   hat:'x.o. x.o. x.o. x.o. *3 | x.o. x.o. .... .... | x.xo x.xo x.xo x.xo *2 | x.o. x.o. .... .... | rest',
   low:'rest *3 | .... .... .... x.x. | rest *2 | .... .... x... x.x. | x... .... .... ....',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | rest *2 | x... .... .... ....'
  }
 }
}
