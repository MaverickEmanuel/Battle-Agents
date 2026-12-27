// Reading the Docs: a lamp, a cup of tea, rain that isn't in a hurry. An old record with an electric piano, brushes and a lot of air.
// The middle drifts from A flat down to B and to A, one step for every page, and comes home before anybody has noticed.
import {drum} from '../instruments.js'
// Dust on the record: a pop now and then, never on the beat. The numbers only have to look like chance.
const DUST=11.7,pops=Array.from({length:70},(_,i)=>m=>m.air((i*i*.6181+i*.327)%1*DUST,.002+i%3*.002,1400+i*977%3600,{v:.25+(i*i*.37)%1*.6,q:.9,a:.0005}))
export default {
 key:'Ab major',bpm:82,soft:5,swing:.26,room:1.3,
 band:{
  tine:{osc:[['sine',0,.8],['sine',12.03,.07],['tri',0,.08]],fm:[1,1.25,.4],amp:[.004,1.5,.2,.28],vib:[.0016,4.3,.1],gate:.97},
  upright:{osc:[['tri',0,.8],['sine',0,.35],['saw',0,.14]],amp:[.006,.5,.3,.09],cut:[170,2.2,800,.004,.12],q:.9,gate:.95},
  kick:drum(.3,m=>{m.thump(0,.28,125,{to:47,drop:26,v:.95});m.air(0,.012,900,{v:.25})}),
  brush:drum(.2,m=>{m.air(0,.19,2300,{to:1500,v:.75,q:.7,a:.004});m.osc(0,.06,205,{to:165,w:'tri',v:.25})}),
  swirl:drum(.66,m=>m.air(0,.65,2500,{to:4200,v:.55,q:.7,a:.26})),
  dust:drum(DUST,...pops)
 },
 form:'A A2 B C',
 lines:{
  lead:{play:'tine',layer:'base',v:.32,echo:.22,wet:.3,pan:.12},
  second:{play:'flute',layer:'base',v:.26,echo:.2,wet:.4,pan:-.25},
  bell:{play:'bell',layer:'base',v:.15,echo:.34,wet:.55,pan:.4},
  keys:{play:'tine',layer:'base',v:.17,low:'E3',wet:.25,pan:-.2},
  pad:{play:'pad',layer:'base',v:.05,low:'E3',wet:.4},
  bass:{play:'upright',layer:'base',v:.5,low:'E1',duck:.1},
  kick:{play:'kick',layer:'base',v:.5},
  brush:{play:'brush',layer:'base',v:.36,wet:.2,pan:.15},
  swirl:{play:'swirl',layer:'base',v:.2,wet:.1,pan:-.3},
  hat:{play:'hat',layer:'base',v:.17,pan:.35,wet:.1},
  dust:{play:'dust',layer:'base',v:.6}
 },
 parts:{
  A:{
   chords:'Cm7/Ab | Bbm/G Edim7/C | Ab/F | Gb/Eb Cm7b5/Ab | Fm7/Db | Dbm6 Dbm6/Gb | Eb/C Adim7/F | Db/Bb Db/Eb',
   lead:`.:2 C5:2 Eb5:2 G5:4 F5:2 Eb5:4     | Db5:6 .:2 E5:2 G5:2 Bb5:4
         Ab5:6 G5:2 F5:2 C5:4 .:2           | .:2 Db5:2 Gb5:2 F5:2 Eb5:4 C5:2 Bb4:2
         Ab4:4 C5:2 F5:6 Eb5:2 Db5:2        | E5:6 .:2 Db5:2 Bb4:2 Ab4:4
         .:2 G4:2 Bb4:2 Eb5:4 Gb5:2 F5:4    | Db5:6 .:2 F5:2 Eb5:2 Bb4:2 .:2`,
   keys:'c:5 .:2 c?:1 c:5 .:3',
   bass:`Ab1:6 .:1 Eb2?:1 Ab1:5 .:1 Ab1:2 | G1:6 .:1 Db2?:1 C2:5 .:1 G1:2
         F1:6 .:1 C2?:1 F2:5 .:1 E2:2     | Eb2:6 .:1 Bb1?:1 Ab1:5 .:1 C2:2
         Db2:6 .:1 Ab1?:1 Db2:5 .:1 Ab1:2 | Db2:6 .:1 Ab1?:1 Gb1:5 .:1 Bb1:2
         C2:6 .:1 G1?:1 F1:5 .:1 A1:2     | Bb1:6 .:1 F1?:1 Eb2:5 .:1 Eb2?:1 Bb1:1`,
   kick:'rest *2 | x... ...o ..x. .... *6',
   brush:'rest *2 | .... x... .... x... *5 | .... x... .... x..o',
   swirl:'x... .... x... ....',
   dust:'x... .... .... .... | rest *3'
  },
  A2:{
   chords:'Cm7/Ab | Bbm/G Edim7/C | Ab/F | Gb/Eb Cm7b5/Ab | Fm7/Db | Dbm6 Dbm6/Gb | Eb/C Adim7/F | Db/Bb Db/Eb',
   lead:`.:2 C5:2 Eb5:2 G5:4 F5:2 Eb5:4     | Db5:4 .:4 E5:2 G5:2 Bb5:3 G5:1
         Ab5:6 G5:2 F5:2 C5:4 .:2           | .:2 Db5:2 Gb5:2 F5:2 Eb5:4 .:4
         .:2 Ab4:2 C5:2 F5:4 Ab5:2 Eb5:4     | E5:4 .:4 Ab5:2 E5:2 Db5:4
         .:2 Eb5:2 G5:2 Bb5:4 A5:2 Gb5:4    | F5:6 .:10`,
   second:`Eb5:8 _:4 .:4 | rest | .:8 Ab4:4 G4:4 | Gb4:6 .:2 Gb4:4 Eb4:4
           F4:8 _:4 .:4 | Ab4:6 .:2 Db4:6 .:2 | Eb4:6 .:10 | .:8 Ab4:2 Bb4:2 Db5:4`,
   keys:'c:5 .:2 c?:1 c:5 .:3',
   bass:`Ab1:6 .:1 Eb2?:1 Ab1:5 .:1 Ab1:2 | G1:6 .:1 Db2?:1 C2:5 .:1 G1:2
         F1:6 .:1 C2?:1 F2:5 .:1 E2:2     | Eb2:6 .:1 Bb1?:1 Ab1:5 .:1 C2:2
         Db2:6 .:1 Ab1?:1 Db2:5 .:1 Ab1:2 | Db2:6 .:1 Ab1?:1 Gb1:5 .:1 Bb1:2
         C2:6 .:1 G1?:1 F1:5 .:1 A1:2     | Bb1:6 .:1 F1?:1 Eb2:5 .:1 Eb2:2`,
   kick:'x... ...o ..x. .... | x... .... ..x. ...o',
   brush:'.... x... .... x... | .... x..o .... x...',
   hat:'..x. ..x. ..x. ..x.',
   swirl:'x... .... x... ....',
   dust:'x... .... .... .... | rest *3'
  },
  B:{
   chords:'Fm7/Db | E/Db Dbm6/Gb | Ebm7/B *2 | D/B Bm6/E | C#m7/A | Db/Bb | Db/Eb Edim7/Eb',
   second:`F5:6 Eb5:2 Ab5:8            | E5:6 Db5:2 Ab4:4 Bb4:4
           Eb5:6 Db5:2 F#5:8           | _:4 .:4 Bb4:2 C#5:2 D#5:4
           D5:6 B4:2 F#4:4 G#4:4       | C#5:6 B4:2 E5:8
           Db5:6 C5:2 F5:8             | _:4 .:4 Bb4:4 E5:2 Eb5:2`,
   lead:`rest *2 | .:10 F#5:2 Bb5:2 C#6:2 | rest *2 | .:10 E5:2 G#5:2 B5:2 | rest *2`,
   keys:'c:7 .:1 c:6 .:2',
   pad:'c:16 | c:8 c:8 | c:16 *2 | c:8 c:8 | c:16 *2 | c:8 c:8',
   bass:`Db2:6 .:1 Ab1?:1 Db2:6 .:2        | Db2:6 .:1 Ab1?:1 Gb1:5 .:1 Bb1:2
         B1:6 .:1 F#1?:1 B1:5 .:1 F#1:2    | B1:6 .:1 F#2?:1 D#2:5 .:1 C#2:2
         B1:6 .:1 F#1?:1 E1:5 .:1 G#1:2    | A1:6 .:1 E2?:1 A1:5 .:1 A1:2
         Bb1:6 .:1 F2?:1 Bb1:5 .:1 D2:2    | Eb2:6 .:1 Bb1?:1 Eb2:5 .:1 Bb1:2`,
   kick:'x... .... ..x. ....',
   brush:'.... .... x... ....',
   hat:'..x. ..x. ..x. ..x.',
   swirl:'x... .... .... ....',
   dust:'x... .... .... .... | rest *3'
  },
  C:{
   chords:'Fm7/Db | Dbm6/Gb | Eb/C Adim7/F | Db/Bb Db/Eb | Ab6 | Cm7/Ab | Abm/E | Db/Eb',
   lead:`.:2 F5:2 Ab5:2 C6:4 Bb5:2 Ab5:4    | Bb5:4 Ab5:2 E5:2 Db5:2 .:2 Bb4:4
         .:2 G4:2 Bb4:2 Eb5:4 Gb5:2 F5:4    | Db5:6 .:2 F5:2 Eb5:2 Db5:3 .:1
         rest                               | .:8 Bb4:2 C5:2 Eb5:4
         .:2 B4:2 Eb5:2 G#5:4 F#5:2 Eb5:4   | Db5:6 .:10`,
   bell:`rest *4 | Ab4:3 Eb5:3 F5:2 Eb5:2 Bb4:2 C5:4 | rest *3`,
   second:`Ab4:8 F4:6 .:2 | E4:8 .:8 | Eb4:8 Eb4:6 .:2 | F4:8 Ab4:6 .:2 | rest *2 | B4:8 G#4:6 .:2 | F4:8 .:8`,
   keys:'c:5 .:2 c?:1 c:5 .:3 *4 | c:12 .:4 *2 | c:5 .:2 c?:1 c:5 .:3 | c:12 .:4',
   pad:'rest *4 | c:16 *4',
   bass:`Db2:6 .:1 Ab1?:1 Db2:5 .:1 Ab1:2  | Gb1:6 .:1 Db2?:1 Gb1:5 .:1 B1:2
         C2:6 .:1 G1?:1 F1:5 .:1 A1:2      | Bb1:6 .:1 F1?:1 Eb2:5 .:1 Eb2?:1 Bb1:1
         Ab1:14 .:2                        | Ab1:6 .:1 Eb2?:1 Ab1:5 .:1 F1:2
         E1:6 .:1 B1?:1 E2:5 .:1 B1:2      | Eb2:10 .:6`,
   kick:'x... ...o ..x. .... *4 | rest | x... .... ..x. .... | x... ...o ..x. .... | x... .... .... ....',
   brush:'.... x... .... x... *4 | rest | .... .... .... x... | .... x... .... x... | .... x... .... ....',
   hat:'..x. ..x. ..x. ..x. *4 | rest *2 | ..x. ..x. ..x. ..x. | rest',
   swirl:'x... .... x... ....',
   dust:'x... .... .... .... | rest *3'
  }
 }
}
