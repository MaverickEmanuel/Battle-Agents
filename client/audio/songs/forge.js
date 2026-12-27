// Force Push: a march for hammers, in twelve small steps to the bar. The guitars growl the motif before anybody sings it.
// The middle slips from E minor to G minor, a floor lower into the mountain. Then the dragon breathes, and everybody holds theirs.
import {drum} from '../instruments.js'
export default {
 key:'E minor',bpm:126,beat:3,bar:12,room:1.5,echo:3,
 band:{
  // A hammer on steel, and the breath of something asleep.
  anvil:drum(1,...[[1,.4,.95],[2.32,.3,.7],[3.17,.22,.5],[4.83,.2,.34],[6.61,.14,.2]].map(([r,v,d])=>m=>m.bell(0,d,623*r,{ratio:1.414,idx:.5,v})),m=>m.air(0,.02,4200,{v:.7})),
  breath:drum(1.7,m=>m.air(0,1.7,210,{to:620,v:.8,q:1.3,a:1.1,hold:.7}))
 },
 form:'riff march deep sleep fire',
 lines:{
  bass:{play:'bass',layer:'base',v:.3,low:'E1',duck:.2},
  grit:{play:'grit',layer:'base',v:.17,low:'E2',wet:.08,duck:.2},
  choir:{play:'choir',layer:'base',v:.13,low:'G3',wet:.5},
  bell:{play:'bell',layer:'base',v:.2,echo:.36,wet:.5,pan:.2},
  kick:{play:'kick',layer:'base',v:.56},
  rim:{play:'rim',layer:'base',v:.36,wet:.3,pan:-.25},
  hat:{play:'hat',layer:'base',v:.42,pan:.3},
  breath:{play:'breath',layer:'base',v:.5,wet:.4},
  lead:{play:'lead',layer:'lead',v:.34,echo:.18,wet:.2},
  brass:{play:'brass',layer:'lead',v:.36,wet:.25},
  snare:{play:'snare',layer:'lead',v:.56,wet:.22},
  crash:{play:'crash',layer:'lead',v:.25,wet:.2},
  anvil:{play:'anvil',layer:'heat',v:.36,wet:.3},
  second:{play:'brass',layer:'heat',v:.24,wet:.3},
  tick:{play:'shaker',layer:'heat',v:1.1},
  high:{play:'high',layer:'heat',v:.36,wet:.15},
  mid:{play:'mid',layer:'heat',v:.42,wet:.15},
  low:{play:'low',layer:'heat',v:.38,wet:.15}
 },
 parts:{
  riff:{
   chords:'Em *3 | B7',
   grit:`E2!:3 B2!:2 C3!:1 B2!:2 F#2!:1 G2!:3 | E2:1 E2:1 E2:1 G2!:2 F2!:1 E2:1 E2:1 E2:1 F2!:2 D#2!:1
         E2!:3 B2!:2 C3!:1 B2!:2 F#2!:1 G2!:3 | C3!:2 B2!:1 A2!:2 G2!:1 F#2!:2 A2!:1 B2!:3`,
   bass:`E1:3 B1:2 C2:1 B1:2 F#1:1 G1:3 | E1:1 E1:1 E1:1 G1:2 F1:1 E1:1 E1:1 E1:1 F1:2 D#1:1
         E1:3 B1:2 C2:1 B1:2 F#1:1 G1:3 | C2:2 B1:1 A1:2 G1:1 F#1:2 A1:1 B1:3`,
   brass:`E4:3 B4:2 C5:1 B4:2 F#4:1 G4:3 | rest
          E4:3 B4:2 C5:1 B4:2 F#4:1 G4:3 | A4:3 G4:3 F#4:3 D#4:3`,
   lead:'rest *2 | E5:3 B5:2 ~C6:1 ~B5:2 F#5:1 G5:3 | A5:3 G5:3 F#5:3 D#5:2 .:1',
   kick:'x.. x.x x.x x.. | xxx x.x xxx x.x',
   rim:'... x.. ... x..',
   hat:'x.x x.x x.x x.x',
   snare:'... x.. ... x.. | ... x.. ... x.o | ... x.. ... x.. | ... x.. X.. xXX',
   crash:'x.. ... ... ... | rest | x.. ... ... ... | rest',
   anvil:'... x.. ... x.x',
   low:'rest | ... ... ... .xx',
   mid:'rest | ... ... ... x..'
  },
  march:{
   chords:'Em | C | G | D/F# | Em | Am | F | B7',
   brass:`E4:3 B4:2 C5:1 B4:2 F#4:1 G4:3 | E4:2 G4:1 C5:5 B4:1 G4:3
          D5:3 B4:2 A4:1 G4:4 .:2        | A4:3 F#4:2 G4:1 A4:4 .:2
          E4:3 B4:2 C5:1 B4:2 F#4:1 G4:3 | A4:2 C5:1 E5:5 D5:1 C5:3
          C5:2 D5:1 F5:5 E5:1 C5:3       | B4:2 C5:1 D#5:3 F#5:4 .:2`,
   lead:`rest *4
         E5:3 B5:2 ~C6:1 ~B5:2 F#5:1 G5:3 | A5:2 G5:1 E5:5 D5:1 C5:3
         C5:2 D5:1 F5:5 E5:1 C5:3         | B4:2 C5:1 D#5:3 F#5:4 .:2`,
   grit:'1:1 1?:1 1?:1 1:2 1?:1 1:1 1?:1 1?:1 5:2 1?:1',
   bass:'1:2 1:1 1:2 1:1 1:2 1:1 8:2 5:1',
   kick:'x.x x.x x.x x.x',
   rim:'... x.. ... x..',
   hat:'x.x x.x x.x x.x',
   snare:'... x.. ... x.. | ... x.. ... x.o | ... x.. ... x.. | ... x.. ..o xox | ... x.. ... x.. | ... x.. ... x.o | ... x.. ... x.. | ... x.. x.x xXX',
   crash:'x.. ... ... ... | rest *3 | x.. ... ... ... | stop',
   anvil:'... x.. ... x.x',
   second:'rest *2 | B3:6 D4:6 | D4:6 F#4:6 | G4:6 E4:6 | E4:6 A4:6 | A4:6 F4:6 | F#4:6 A4:4 .:2',
   tick:'oox oox oox oox',
   low:'rest | ... ... .xx ...',
   high:'rest | ... ... x.. ...'
  },
  deep:{
   chords:'Gm | Eb | Bb | F | Gm | Eb | Cm | B7',
   lead:`D5:5 ~C5:1 Bb4:3 G4:3 | G5:5 ~F5:1 Eb5:3 Bb4:3
         F5:5 ~Eb5:1 D5:3 Bb4:3 | C5:3 A4:2 Bb4:1 ~C5:4 .:2
         G5:5 ~F5:1 D5:3 G5:3  | Bb5:5 ~Ab5:1 G5:3 Eb5:3
         G5:5 ~F5:1 Eb5:3 C5:3 | D#5:3 F#5:3 A5:4 .:2`,
   choir:'c:12',
   second:`Bb3:6 D4:6 | Bb3:6 Eb4:6 | D4:6 F4:6 | A3:6 F4:6
           D4:6 G4:6 | Eb4:6 Bb4:6 | Eb4:6 G4:6 | F#4:6 D#4:4 .:2`,
   grit:'1:6 1:3 1:2 5:1 | 1:6 1:3 5:2 1:1',
   bass:'1:2 1:1 1:3 1:2 1:1 5:3',
   kick:'x.. ..x ... x.x',
   rim:'... ... x.. ...',
   hat:'x.x x.x x.x x.x',
   snare:'... ... X.. ... | ... ... X.. .oo | ... ... X.. ... | ... ... X.. oox | ... ... X.. ... | ... ... X.. .oo | ... ... X.. ... | ... ... X.x xXX',
   crash:'x.. ... ... ... | rest *3 | x.. ... ... ... | stop',
   anvil:'... ... x.. ... | ... ... x.. ..x',
   tick:'oox oox oox oox',
   low:'x.. ... ... .xx | x.. ... ... ...',
   mid:'... ... ... x..',
   high:'rest | ... ... ... .xx'
  },
  sleep:{
   chords:'Em *2 | C | Em | C | B7',
   bass:`E1:6 B1:4 C2:2 | B1:4 F#1:2 G1:6 | C2:12 | E1:12 | C2:6 C2:6 | B1:3 B1:3 B1:3 B1:3`,
   choir:'c:12',
   breath:'x.. ... ... ... | rest | x.. ... ... ... | rest | x.. ... ... ... | rest',
   bell:`rest | .:6 B4:3 G4:3 | rest | .:6 B4:3 E5:3 | .:6 G5:3 E5:3 | rest`,
   kick:'x.. ... ... ... | rest | x.. ... ... ... | rest | x.. ... x.. ... | x.. x.. x.. x..',
   rim:'... ... x.. ... | ... ... x.. x..',
   grit:'rest *5 | B2:1 B2:1 B2:1 B2:1 B2:1 B2:1 A2:1 A2:1 A2:1 F#2:1 F#2:1 F#2:1',
   brass:'rest *4 | .:6 G4:2 B4:1 C5:3 | D#5:3 B4:3 F#4:3 A4:3',
   snare:'rest *5 | ooo xxx xxx XXX',
   crash:'x.. ... ... ... | stop',
   anvil:'... x.. ... ... | rest | ... x.. ... ... | rest | ... x.. ... x.. *2',
   low:'x.. ..x x.. ... | x.. ..x x.x x..',
   mid:'... ... ..x ... | ... ... .x. .x.',
   high:'... ... ... x.. | ... ... ... ..x'
  },
  fire:{
   chords:'Em | C | G | D/F# | Em | Am | F B7 | Em',
   lead:`E5:3 B5:2 ~C6:1 ~B5:2 F#5:1 G5:3 | E5:2 G5:1 ~C6:5 ~B5:1 G5:3
         D6:3 B5:2 A5:1 G5:4 .:2        | A5:3 F#5:2 G5:1 A5:4 .:2
         E5:3 B5:2 ~C6:1 ~B5:2 F#5:1 G5:3 | A5:2 C6:1 ~E6:5 ~D6:1 C6:3
         A5:2 G5:1 F5:3 F#5:2 A5:1 D#5:3 | G5:2 F#5:1 B5:2 C6:1 B5:3 E5:3`,
   brass:`E4:3 B4:2 C5:1 B4:2 F#4:1 G4:3 | E4:2 G4:1 C5:5 B4:1 G4:3
          D5:3 B4:2 A4:1 G4:4 .:2        | A4:3 F#4:2 G4:1 A4:4 .:2
          E4:3 B4:2 C5:1 B4:2 F#4:1 G4:3 | A4:2 C5:1 E5:5 D5:1 C5:3
          C5:2 D5:1 F5:3 D#5:2 F#5:1 B4:3 | G4:2 F#4:1 B4:2 C5:1 B4:3 E4:3`,
   choir:'c:12 *6 | c:6 c:6 | c:12',
   second:'G4:6 E4:6 *2 | B4:6 G4:6 | F#4:6 D4:6 | G4:6 E4:6 | E4:6 A4:6 | A4:6 D#4:6 | E4:6 G4:3 E4:3',
   grit:'1:1 1?:1 1?:1 1:2 1?:1 1:1 1?:1 1?:1 5:2 1?:1',
   bass:'1:2 1:1 1:2 1:1 1:2 1:1 8:2 5:1',
   kick:'x.x x.x xxx x.x',
   rim:'... x.. ... x..',
   hat:'x.x x.x x.x x.x',
   snare:'... x.. ... x.. | ... x.. ... x.o | ... x.. ... x.. | ... x.. ..o xox | ... x.. ... x.. | ... x.. ... x.o | ... x.. ... x.. | ... x.. x.x XXX',
   crash:'x.. ... ... ... | rest *3 | x.. ... ... ... | stop',
   anvil:'... x.. ... x.x',
   tick:'xox xox xox xox',
   low:'... ... ... .x. | ... ... .xx ...',
   mid:'... ... ... x..',
   high:'rest | ... ... x.. ...'
  }
 }
}
