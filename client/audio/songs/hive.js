// Busy Loop: carnival in the great hive, with drums in every street and a lead that beats its wings nineteen times a second.
// In the middle the queen wakes up and gets the motif as her fanfare. Then the loop gets stuck, shorter and shorter, until somebody pulls the plug.
import {drum} from '../instruments.js'
const cow=f=>drum(.2,m=>m.osc(0,.17,f,{w:'pulse',v:.34}),m=>m.osc(0,.13,f*1.482,{w:'pulse',v:.26}),m=>m.air(0,.01,3000,{v:.4}))
const surdo=(from,to)=>drum(.6,m=>{m.thump(0,.58,from,{to,drop:15,v:1});m.air(0,.04,420,{v:.5,q:.7})})
export default {
 key:'Bb mixolydian',bpm:130,swing:.1,room:.9,
 band:{
  buzz:{osc:[['saw',0,.45],['pulse',.09,.35,.22,.08],['tri',-12,.3]],amp:[.005,.3,.75,.05],cut:[600,3.4,2600,.004,.3],q:.85,vib:[.013,19,-.02],gate:.88},
  // A street full of people who all sing eh.
  crowd:{osc:[['saw',-.16,.45],['saw',.13,.45],['pulse',0,.2,.4]],amp:[.035,.6,.85,.1],mouth:[[520,1.8,.55],[1720,3,.3],[2500,5,.12]],vib:[.009,5.2,.08],gate:.93},
  strum:{osc:[['pulse',0,.5,.18],['saw',.05,.35]],amp:[.002,.12,0,.04],cut:[700,2,4200,.002,.06],q:.9,gate:1},
  surdo:surdo(135,62),answer:surdo(190,87),
  cow:cow(540),cow2:cow(405),
  tam:drum(.07,m=>{m.osc(0,.06,830,{to:690,w:'tri',v:.7});m.air(0,.012,3400,{v:.6})}),
  whistle:drum(.24,m=>{m.osc(0,.23,1870,{to:1950,w:'tri',v:.5,trem:.75,rate:34,hold:.7,curve:.3});m.air(0,.2,2100,{v:.12,q:3})})
 },
 form:'swarm parade queen loop crown',
 lines:{
  bass:{play:'bass',layer:'base',v:.38,low:'F1',duck:.2},
  strum:{play:'strum',layer:'base',v:.31,low:'Bb3',wet:.1,pan:.35},
  choir:{play:'choir',layer:'base',v:.15,low:'F3',wet:.45},
  arp:{play:'pluck',layer:'base',v:.32,low:'F3',echo:.18,wet:.15,pan:-.4},
  kick:{play:'kick',layer:'base',v:.46},
  surdo:{play:'surdo',layer:'base',v:.3,pan:-.1},
  hat:{play:'hat',layer:'base',v:.38,pan:.25},
  cow:{play:'cow',layer:'base',v:.19,wet:.15,pan:-.3},
  lead:{play:'buzz',layer:'lead',v:.46,echo:.16,wet:.14},
  crowd:{play:'crowd',layer:'lead',v:.44,wet:.3},
  horns:{play:'brass',layer:'lead',v:.34,wet:.25},
  court:{play:'brass',layer:'lead',v:.24,wet:.3},
  snare:{play:'snare',layer:'lead',v:.42,wet:.12},
  answer:{play:'answer',layer:'lead',v:.3},
  crash:{play:'crash',layer:'lead',v:.24,wet:.15},
  whistle:{play:'whistle',layer:'lead',v:.26,wet:.25},
  second:{play:'buzz',layer:'heat',v:.3,wet:.2},
  tam:{play:'tam',layer:'heat',v:.4,wet:.1},
  cow2:{play:'cow2',layer:'heat',v:.26,wet:.1},
  shaker:{play:'shaker',layer:'heat',v:.8},
  high:{play:'high',layer:'heat',v:.32,wet:.1},
  low:{play:'low',layer:'heat',v:.32,wet:.1}
 },
 parts:{
  swarm:{
   chords:'Bb7 | Ab | Eb/G | Bb | Bb7 | Ab | Gb Ab | Bb',
   lead:`F5:1 F5:1 D5:1 F5:2 G5:1 Ab5:3 G5:1 F5:2 D5:2 Bb4:2 | Eb5:1 Eb5:1 C5:1 Eb5:2 F5:1 G5:3 F5:1 Eb5:6
         G5:1 G5:1 Eb5:1 G5:2 Ab5:1 Bb5:3 Ab5:1 G5:2 Eb5:2 Bb4:2 | D5:1 Eb5:1 F5:2 D5:2 Bb4:4 .:6
         F5:1 F5:1 D5:1 F5:2 G5:1 Ab5:3 G5:1 F5:2 D5:2 Bb4:2 | Eb5:1 Eb5:1 C5:1 Eb5:2 F5:1 G5:3 F5:1 Eb5:2 C5:2 Ab4:2
         Bb5:1 Bb5:1 Gb5:1 Bb5:2 Ab5:1 Gb5:2 C6:1 C6:1 Ab5:1 C6:2 Bb5:1 Ab5:2 | Bb5:3 F5:3 D5:2 Bb4:4 .:4`,
   horns:`rest *3 | .:8 F4:4/3 F4:4/3 F4:4/3 Bb4:4 | rest *2 | Bb4:3 Gb4:3 Db4:2 C5:3 Ab4:3 Eb4:2 | D5:3 Bb4:3 F4:2 D4:4 .:4`,
   crowd:'rest *7 | .:12 F4:1 .:1 F4:1 .:1',
   second:`D5:1 D5:1 Bb4:1 D5:2 Eb5:1 F5:3 Eb5:1 D5:2 Bb4:2 F4:2 | C5:1 C5:1 Ab4:1 C5:2 Db5:1 Eb5:3 Db5:1 C5:6
           Eb5:1 Eb5:1 Bb4:1 Eb5:2 F5:1 G5:3 F5:1 Eb5:2 Bb4:2 G4:2 | Bb4:1 C5:1 D5:2 Bb4:2 F4:4 .:6
           D5:1 D5:1 Bb4:1 D5:2 Eb5:1 F5:3 Eb5:1 D5:2 Bb4:2 F4:2 | C5:1 C5:1 Ab4:1 C5:2 Db5:1 Eb5:3 Db5:1 C5:2 Ab4:2 Eb4:2
           Gb5:1 Gb5:1 Db5:1 Gb5:2 F5:1 Db5:2 Ab5:1 Ab5:1 Eb5:1 Ab5:2 G5:1 Eb5:2 | F5:3 D5:3 Bb4:2 F4:4 .:4`,
   strum:'c:1 .:1 c:1 c:1 .:1 c:1 .:1 c:1 .:1 c:1 c:1 .:1 c:1 .:1 c:1 c:1',
   bass:'1:3 5:1 5:3 1:1 1:3 5:1 5:2 8:1 5:1 *6 | 1:3 5:1 5:3 1:1 1:3 5:1 5:3 1:1 | 1:3 5:1 5:3 1:1 1:3 .:1 F1:2 A1:2',
   kick:'x..x x..x x..x x..x',
   surdo:'.... x... .... x.o.',
   hat:'xoox xoox xoox xoox',
   cow:'x.x. .xx. x.x. .x.x',
   snare:'xooX ooXo ooXo oXoo *3 | xooX ooXo Xoxx xxXX | xooX ooXo ooXo oXoo *3 | xooX ooX. XrX. XxXX',
   answer:'.... .... .... .... | .... .... .x.. x.xx',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | stop',
   tam:'x.x. xx.x .x.x .xx.',
   cow2:'.... ..x. .... ..x.',
   shaker:'xoxo xoxo xoxo xoxo',
   whistle:'rest *7 | .... .... x.x. x...',
   high:'rest | .... .... ...x .xx.',
   low:'rest | .... .... .... x..x'
  },
  parade:{
   chords:'Eb | Bb/D | Cm7 | Bb | Gb | Db | Ab | F7',
   crowd:`G4:3 F4:3 G4:4 Bb4:3 G4:3 | F4:3 D4:3 F4:6 .:4
          Eb4:3 D4:3 Eb4:4 G4:3 Eb4:3 | D4:3 C4:3 D4:6 .:4
          Bb4:3 Ab4:3 Bb4:4 Db5:3 Bb4:3 | Ab4:3 F4:3 Ab4:6 .:4
          C5:3 Bb4:3 C5:4 Eb5:3 C5:3 | A4:3 C5:3 Eb5:4 .:6`,
   horns:`rest | .:8 F4:4/3 F4:4/3 F4:4/3 Bb4:4 | rest | .:8 F4:4/3 F4:4/3 F4:4/3 D5:4
          rest | .:8 Ab4:4/3 Ab4:4/3 Ab4:4/3 Db5:4 | rest | .:8 A4:4/3 A4:4/3 A4:4/3 C5:4/3 C5:4/3 C5:4/3`,
   lead:`rest | .:12 D5:1 Eb5:1 F5:1 G5:1 | rest | .:12 F5:1 G5:1 Ab5:1 Bb5:1
         rest | .:12 F5:1 Gb5:1 Ab5:1 Bb5:1 | rest | .:10 F5:1 G5:1 A5:1 Bb5:1 C6:1 .:1`,
   second:`Bb5:1 .:2 Bb5:1 .:2 Bb5:1 .:3 Bb5:1 .:2 Bb5:1 .:2 | Bb5:3 F5:3 D5:6 .:4
           G5:1 .:2 G5:1 .:2 G5:1 .:3 G5:1 .:2 G5:1 .:2 | F5:3 D5:3 Bb4:6 .:4
           Db6:1 .:2 Db6:1 .:2 Db6:1 .:3 Db6:1 .:2 Db6:1 .:2 | F5:3 Db5:3 F5:6 .:4
           Eb6:1 .:2 Eb6:1 .:2 Eb6:1 .:3 Eb6:1 .:2 Eb6:1 .:2 | C6:3 A5:3 F5:4 .:6`,
   arp:'8:1 10:1 12:1 10:1 8:1 12:1 10:1 8:1 .:1 10:1 12:1 10:1 8:1 .:1 10:1 12:1',
   strum:'c:1 .:2 c:1 .:2 c:1 .:3 c:1 .:2 c:1 .:2',
   bass:'1:2 .:1 1:1 5:2 1:4 .:1 1:1 5:2 8:1 5:1',
   kick:'x..x .... x..x ..x.',
   surdo:'.... x... .... x..x',
   hat:'..x. ..x. ..x. ..x.',
   cow:'x..x ..x. ..x. .x..',
   snare:'XooX ooXo ooXo oXoo *7 | XooX ooXo XxXx XXXX',
   answer:'x..x ..x. ..x. .x.. | .... .... .... x.xx',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | stop',
   tam:'x.x. xx.x .x.x .xx.',
   cow2:'.... x... .... x...',
   shaker:'xoxo xoxo xoxo xoxo',
   whistle:'rest *3 | .... .... .... x.x. | rest *3 | .... .... .... x...',
   high:'.... .x.. .... .x.x',
   low:'.... .... x... ..x.'
  },
  queen:{
   chords:'Bb | Bb7/Ab | Eb/G | Ebm/Gb | Bb/F | F7',
   horns:`Bb4!:6 F5!:6 G5!:4 | F5!:4 C5!:4 D5!:8 | Eb5!:6 G5!:6 Bb5!:4 | Bb5!:4 Gb5!:4 Eb5!:8 | D5!:4 F5!:4 Bb5!:6 ~A5:1 ~Bb5:1 | C6!:4 A5!:4 Eb6!:6 .:2`,
   court:`D4:6 F4:6 D4:4 | D4:4 Ab3:4 Bb3:8 | G4:6 Bb4:6 Eb5:4 | Eb5:4 Bb4:4 Gb4:8 | Bb4:4 D5:4 F5:8 | A4:4 F4:4 A4:6 .:2`,
   choir:'c:16',
   arp:'8:1 .:1 8:1 .:1 10:1 .:1 10:1 .:1 12:1 .:1 12:1 .:1 10:1 .:1 10:1 .:1',
   crowd:'rest | .:8 F4:4 Ab4:4 | rest | .:8 Gb4:4 Bb4:4 | F4:8 D4:8 | F4:4 A4:4 C5:6 .:2',
   bass:'1:6 1:2 5:4 8:4 *5 | F1:4 F1:4 F1:2 F1:2 F1:2 F1:2',
   kick:'x... .... .... ..x. *5 | x... x... x.x. x.x.',
   surdo:'x... .... x... ....',
   hat:'x... x... x... x...',
   snare:'.... .... X... .... | .... .... X... ..oo | .... .... X... .... | .... .... X... .oxx | .... .... X... .... | xoxo xoxo xxxx XXXX',
   crash:'x... .... .... .... | rest | x... .... .... .... | rest | x... .... .... .... | rest',
   second:`F5:1 G5:1 F5:1 G5:1 F5:1 G5:1 F5:1 G5:1 F5:1 G5:1 F5:1 G5:1 F5:1 G5:1 F5:1 G5:1 | F5:1 Eb5:1 F5:1 Eb5:1 F5:1 Eb5:1 F5:1 Eb5:1 F5:1 G5:1 F5:1 G5:1 Ab5:1 G5:1 F5:1 Eb5:1
           Eb5:1 F5:1 Eb5:1 F5:1 Eb5:1 F5:1 Eb5:1 F5:1 G5:1 F5:1 G5:1 F5:1 G5:1 F5:1 G5:1 F5:1 | Gb5:1 F5:1 Gb5:1 F5:1 Gb5:1 F5:1 Gb5:1 F5:1 Eb5:1 F5:1 Eb5:1 F5:1 Gb5:1 F5:1 Eb5:1 Db5:1
           D5:1 Eb5:1 D5:1 Eb5:1 D5:1 Eb5:1 F5:1 G5:1 F5:1 G5:1 F5:1 G5:1 F5:1 G5:1 F5:1 G5:1 | A5:1 G5:1 A5:1 G5:1 A5:1 G5:1 A5:1 Bb5:1 C6:1 Bb5:1 C6:1 Bb5:1 C6:1 Bb5:1 A5:1 G5:1`,
   low:'X... ..xx X... .... | X... ..xx X... x.xx | X... ..xx X... .... | X... ..xx X... x.xx | X... ..xx X... .... | x.x. x.x. xxxx xxxx',
   high:'rest | .... .... .... .xx.',
   shaker:'x.oo x.oo x.oo x.oo'
  },
  loop:{
   chords:'Bb7 *4',
   arp:`rest *2 | F4:1 F4:1 D4:1 F4:2 G4:1 Ab4:2 F4:1 F4:1 D4:1 F4:2 G4:1 Ab4:2 | F4:1 F4:1 D4:1 F4:1 F4:1 F4:1 D4:1 F4:1 F4:1/2 F4:1/2 F4:1/2 F4:1/2 .:6`,
   lead:`rest *2 | F5:1 F5:1 D5:1 F5:2 G5:1 Ab5:2 F5:1 F5:1 D5:1 F5:2 G5:1 Ab5:2 | F5:1 F5:1 D5:1 F5:1 F5:1 F5:1 D5:1 F5:1 F5:1/2 F5:1/2 F5:1/2 F5:1/2 .:6`,
   second:`rest *2 | D5:1 D5:1 Bb4:1 D5:2 Eb5:1 F5:2 D5:1 D5:1 Bb4:1 D5:2 Eb5:1 F5:2 | D5:1 D5:1 Bb4:1 D5:1 D5:1 D5:1 Bb4:1 D5:1 D5:1/2 D5:1/2 D5:1/2 D5:1/2 .:6`,
   crowd:'.:14 F4:1 .:1 | .:12 F4:1 .:1 F4:1 .:1 | rest *2',
   bass:`Bb1:1 .:15 | Bb1:1 .:15 | Bb1:1 Bb1:1 .:1 Bb1:2 .:1 Ab1:2 Bb1:1 Bb1:1 .:1 Bb1:2 .:1 Ab1:2 | Bb1:1 Bb1:1 .:1 Bb1:1 Bb1:1 Bb1:1 .:1 Bb1:1 Bb1:1/2 Bb1:1/2 Bb1:1/2 Bb1:1/2 .:6`,
   strum:'rest *2 | c:1 .:4 c:1 .:2 c:1 .:4 c:1 .:2 | c:1 .:3 c:1 .:3 c:1/2 c:1/2 c:1/2 c:1/2 .:6',
   kick:'x... .... x..x x.x. | x... .... x.xx .x.x | x..x .x.. x..x .x.. | x..x x..x rr.. ....',
   surdo:'x... .... .x.x .x.. | x... .... x.x. x... | x... ..x. x... ..x. | x... x... rr.. ....',
   hat:'.... .... xxxx xxxx | .... .... xxxx xxxx | xx.x .xx. xx.x .xx. | xx.x xx.x rr.. ....',
   cow:'X.X. XX.X .... .... | X.X. XX.X .... .... | x..x .... x..x .... | x... x... rr.. ....',
   snare:'.... .... X.XX .XXX | .... .... XrX. XXrX | X..X .xx. X..X .xx. | X..X X..X rr.. ....',
   answer:'.... .... x..x ..x. | .... .... x.x. x.x. | .... .xx. .... .xx. | rest',
   crash:'x... .... .... .... | rest | x... .... .... .... | rest',
   whistle:'x..x ..x. .... .... | xx.x ..x. .... .... | rest *2',
   tam:'.... .... x.xx .x.x | .... .... xx.x x.xx | xx.x .xx. xx.x .xx. | xx.x xx.x rr.. ....',
   cow2:'.x.x ..x. .... .... | .x.x ..x. .... .... | rest *2',
   high:'.... .... .xx. x..x | .... .... x.xx .xx. | .... .xx. .... .xx. | rest',
   low:'.... .... x..x .xx. | .... .... .x.. x..x | x... .... x... .... | x... x... rr.. ....'
  },
  crown:{
   chords:'Bb7 | Ab | Eb/G | Ebm/Gb | Bb/F | Eb F7 | Gb Ab | Bb',
   lead:`F5:1 F5:1 D5:1 F5:2 G5:1 Ab5:3 G5:1 F5:2 D5:2 Bb4:2 | Eb5:1 Eb5:1 C5:1 Eb5:2 F5:1 G5:3 F5:1 Eb5:2 C5:2 Ab4:2
         G5:1 G5:1 Eb5:1 G5:2 Ab5:1 Bb5:3 Ab5:1 G5:2 Eb5:2 Bb4:2 | Gb5:1 Gb5:1 Eb5:1 Gb5:2 Ab5:1 Bb5:3 Ab5:1 Gb5:2 Eb5:2 Bb4:2
         F5:1 F5:1 D5:1 F5:2 G5:1 Bb5:3 C6:1 D6:6 | Bb5:1 Bb5:1 G5:1 Bb5:2 G5:1 Eb5:2 C6:1 C6:1 A5:1 C6:2 A5:1 F5:2
         Bb5:1 Bb5:1 Gb5:1 Bb5:2 Ab5:1 Gb5:2 C6:1 C6:1 Ab5:1 C6:2 Bb5:1 Ab5:2 | Bb5:3 F5:3 D5:2 Bb4:4 .:4`,
   crowd:`F4:3 D4:3 F4:10 | Eb4:3 C4:3 Eb4:10 | G4:3 Eb4:3 G4:10 | Gb4:3 Eb4:3 Gb4:10
          F4:3 D4:3 F4:4 Bb4:3 F4:3 | G4:3 Bb4:3 G4:2 A4:3 C5:3 A4:2 | Db5:3 Bb4:3 Gb4:2 Eb5:3 C5:3 Ab4:2 | D5:3 Bb4:3 F4:2 .:4 F4:1 .:1 F4:1 .:1`,
   horns:`.:8 Bb4:4/3 Bb4:4/3 Bb4:4/3 F5:4 | .:8 Ab4:4/3 Ab4:4/3 Ab4:4/3 Eb5:4 | .:8 Bb4:4/3 Bb4:4/3 Bb4:4/3 G5:4 | .:8 Bb4:4/3 Bb4:4/3 Bb4:4/3 Gb5:4
          .:8 F4:4/3 F4:4/3 F4:4/3 D5:4 | Eb4:3 G4:3 Bb4:2 F4:3 A4:3 C5:2 | Gb4:3 Bb4:3 Db5:2 Ab4:3 C5:3 Eb5:2 | F5:3 D5:3 Bb4:2 F4:4 .:4`,
   second:`D5:1 D5:1 Bb4:1 D5:2 Eb5:1 F5:3 Eb5:1 D5:2 Bb4:2 F4:2 | C5:1 C5:1 Ab4:1 C5:2 Db5:1 Eb5:3 Db5:1 C5:2 Ab4:2 Eb4:2
           Eb5:1 Eb5:1 Bb4:1 Eb5:2 F5:1 G5:3 F5:1 Eb5:2 Bb4:2 G4:2 | Eb5:1 Eb5:1 Bb4:1 Eb5:2 F5:1 Gb5:3 F5:1 Eb5:2 Bb4:2 Gb4:2
           D5:1 D5:1 Bb4:1 D5:2 Eb5:1 F5:3 F5:1 F5:6 | G5:1 G5:1 Eb5:1 G5:2 Eb5:1 Bb4:2 A5:1 A5:1 F5:1 A5:2 F5:1 C5:2
           Gb5:1 Gb5:1 Db5:1 Gb5:2 F5:1 Db5:2 Ab5:1 Ab5:1 Eb5:1 Ab5:2 G5:1 Eb5:2 | F5:3 D5:3 Bb4:2 F4:4 .:4`,
   strum:'c:1 .:1 c:1 c:1 .:1 c:1 .:1 c:1 .:1 c:1 c:1 .:1 c:1 .:1 c:1 c:1',
   bass:'1:3 5:1 5:3 1:1 1:3 5:1 5:2 8:1 5:1 *5 | 1:3 5:1 5:3 1:1 1:3 5:1 5:3 1:1 *2 | 1:3 5:1 5:3 1:1 1:3 .:1 F1:2 A1:2',
   kick:'x..x x..x x..x x..x',
   surdo:'.... x... .... x.xo',
   hat:'xoox xoox xoox xoox',
   cow:'x.x. .xx. x.x. .x.x',
   snare:'XooX ooXo ooXo oXoo *3 | XooX ooXo Xoxx xXxX | XooX ooXo ooXo oXoo *3 | XooX ooX. XrX. XXXX',
   answer:'.... x... .... x.x. | .... x... .x.. x.xx',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | rest *2 | x... .... .... ....',
   tam:'x.x. xx.x .x.x .xx.',
   cow2:'.... ..x. .... ..x.',
   shaker:'xoxo xoxo xoxo xoxo',
   whistle:'rest *7 | .... .... x.x. x...',
   high:'.... .x.. .... .x.x | .... .x.. ...x .xx.',
   low:'x... .... x... .... | x... .... .... x..x'
  }
 }
}
