// Graceful Shutdown: the roof is down, the road is empty and the sun takes its time. Nobody has to crash today.
// D minor steals into the refrain when the sun touches the hills. After the solo a wrong turn into G lifts the whole road from A up to C.
import {drum} from '../instruments.js'
// A tom in a big room, and somebody shuts the door on it.
const tom=(from,to)=>drum(.4,m=>{m.thump(0,.38,from,{to,drop:9,v:1});m.osc(0,.03,from*1.6,{to:from,w:'tri',v:.3});m.air(0,.27,from*5,{v:.3,q:.5,hold:.86})})
export default {
 key:'F# minor and A major',bpm:104,room:1.4,
 band:{
  engine:{osc:[['saw',-.07,.45],['saw',.07,.45],['tri',0,.35]],amp:[.002,.2,.66,.03],cut:[230,1.8,1900,.002,.11],q:1.6,drive:1.9,gate:.82},
  poly:{osc:[['saw',-.08,.5],['saw',.09,.5]],amp:[.004,.5,.4,.14],cut:[420,1.8,2500,.004,.3],q:.9,gate:.84,wide:.6},
  sky:{osc:[['saw',-.1,.45],['saw',.1,.45]],amp:[.2,1.2,.85,.3],cut:[420,1.5,1100,.6,2.2],q:.7,gate:1,wide:.8},
  // A keyboard that hangs from somebody's neck. It bends into its notes and holds them until they shake.
  neck:{osc:[['saw',0,.5],['saw',.1,.35],['pulse',-.06,.3,.32,.1]],amp:[.006,.5,.84,.1],cut:[520,2.8,2200,.008,.55],q:.85,vib:[.011,5.3,.3],drive:1.3,gate:.96},
  gated:drum(.36,m=>{m.osc(0,.15,228,{to:158,w:'tri',v:.8});m.osc(0,.07,360,{to:280,w:'sine',v:.3});m.air(0,.012,3500,{v:.5})},m=>m.air(0,.34,1400,{v:.8,q:.45,hold:.88}),m=>m.air(0,.34,5600,{v:.17,type:'hp',q:.7,hold:.88})),
  tom1:tom(330,150),tom2:tom(245,108),tom3:tom(180,74),
  wind:drum(2.3,m=>m.air(0,2.3,380,{to:4200,v:.6,q:.8,a:2.1,hold:.9}))
 },
 form:'drive refrain solo higher',
 lines:{
  bass:{play:'engine',layer:'base',v:.44,low:'E1',duck:.5},
  sky:{play:'sky',layer:'base',v:.15,low:'F#3',wet:.35,duck:.5},
  poly:{play:'poly',layer:'base',v:.15,low:'B3',wet:.25,echo:.18},
  arp:{play:'pluck',layer:'base',v:.27,low:'F#3',echo:.28,wet:.2,pan:.4},
  bell:{play:'bell',layer:'base',v:.2,echo:.34,wet:.45,pan:-.35},
  kick:{play:'kick',layer:'base',v:.56},
  rim:{play:'rim',layer:'base',v:.34,wet:.35,pan:-.2},
  hat:{play:'hat',layer:'base',v:.36,pan:.25},
  wind:{play:'wind',layer:'base',v:.22,pan:-.3},
  lead:{play:'neck',layer:'lead',v:.4,echo:.24,wet:.2},
  snare:{play:'gated',layer:'lead',v:.47,wet:.1},
  tom1:{play:'tom1',layer:'lead',v:.38},
  tom2:{play:'tom2',layer:'lead',v:.4},
  tom3:{play:'tom3',layer:'lead',v:.42},
  crash:{play:'crash',layer:'lead',v:.26,wet:.2},
  second:{play:'lead',layer:'heat',v:.28,wet:.25},
  spark:{play:'pluck',layer:'heat',v:.21,low:'F#4',echo:.2},
  clap:{play:'clap',layer:'heat',v:.5,wet:.2},
  open:{play:'open',layer:'heat',v:.28},
  shaker:{play:'shaker',layer:'heat',v:.7},
  low:{play:'low',layer:'heat',v:.34,wet:.1}
 },
 // A chord over its bass: F#m/D is D major 7 without the D on top, which would grind against the C# next to it.
 parts:{
  drive:{
   chords:'F#m | D/F# | E/F# | Bm7 C#7',
   lead:`C#5:2 F#5:3 ~G#5:1 A5:4 G#5:2 F#5:2 .:2 | .:2 F#5:2 E5:2 D5:4 A4:4 .:2
         B4:2 E5:3 ~F#5:1 G#5:4 F#5:2 E5:2 .:2 | D5:2 F#5:2 A5:4 G#5:6 .:2`,
   second:`A4:2 C#5:4 F#5:4 E5:2 C#5:2 .:2 | .:2 A4:2 A4:2 F#4:4 D4:4 .:2
           G#4:2 B4:4 E5:4 D5:2 B4:2 .:2 | B4:2 D5:2 F#5:4 F5:6 .:2`,
   sky:'c:16 *3 | c:8 c:8',
   poly:'c:3 .:3 c:4 .:2 c:3 .:1',
   bass:'F#1:1 F#1?:1 F#1?:1 F#2:1 F#1?:1 F#1?:1 F#2:1 F#1?:1 F#1:1 F#1?:1 F#1?:1 F#2:1 F#1?:1 F#1?:1 F#2:1 E2:1 *3 | B1:1 B1?:1 B1?:1 B2:1 B1?:1 B1?:1 B2:1 B1?:1 C#2:1 C#2?:1 C#2?:1 C#3:1 C#2?:1 C#2?:1 C#2:1 C#2:1',
   arp:'rest *2 | 8:1 10:1 12:1 10:1 8:1 10:1 12:1 10:1 8:1 10:1 12:1 10:1 8:1 10:1 12:1 10:1 *2',
   kick:'x... ..x. x.x. ....',
   rim:'.... x... .... x...',
   hat:'x.xo x.xo x.xo x.xo',
   wind:'rest *3 | x... .... .... ....',
   snare:'.... X... .... X... *3 | .... X... .... ....',
   tom1:'rest *3 | .... .... xx.. ....',
   tom2:'rest *3 | .... .... ..xx .x..',
   tom3:'rest *3 | .... .... .... x.Xx',
   crash:'x... .... .... .... | stop',
   spark:'1:1 5:1 8:1 5:1 1:1 5:1 8:1 5:1 1:1 5:1 8:1 5:1 1:1 5:1 8:1 5:1',
   clap:'.... x... .... x...',
   open:'..x. ..x. ..x. ..x.',
   shaker:'xoxo xoxo xoxo xoxo',
   low:'x... .... ..x. ....'
  },
  refrain:{
   chords:'F#m/D | E | A/F# | A/C# | F#m/D | Dm6 | A | E',
   lead:`C#5:3 E5:3 A5:10 | .:2 G#5:2 F#5:2 E5:2 B4:8
         C#5:3 E5:3 G#5:10 | .:2 A5:2 F#5:2 E5:2 C#5:8
         D5:3 F#5:3 A5:6 ~B5:4 | .:2 B5:2 A5:2 F5:2 D5:8
         A4:3 E5:3 F#5:2 E5:2 B4:2 C#5:4 | B4:4 .:2 E5:2 F#5:2 G#5:2 B5:4`,
   second:`A4:3 C#5:3 F#5:10 | .:2 E5:2 D5:2 B4:2 G#4:8
           A4:3 C#5:3 E5:10 | .:2 E5:2 D5:2 C#5:2 A4:8
           A4:3 D5:3 F#5:10 | .:2 F5:2 F5:2 D5:2 A4:8
           C#4:3 C#5:3 D5:2 C#5:2 G#4:2 A4:4 | G#4:4 .:2 B4:2 D5:2 E5:2 G#5:4`,
   sky:'c:16',
   poly:'c:3 .:3 c:2 .:8',
   arp:'8:1 10:1 12:1 14:1 12:1 10:1 8:1 5:1 8:1 10:1 12:1 14:1 12:1 10:1 8:1 5:1',
   bell:'rest | .:8 E5:2 G#5:2 B5:4 | rest | .:8 E5:2 A5:2 C#6:4 | rest | .:8 D5:2 F5:2 A5:4 | rest *2',
   bass:'1:2 1:2 8:2 1:1 1:1 1:2 1:2 8:2 5:2',
   kick:'x... ..x. x.x. ..x.',
   rim:'.... x... .... x...',
   hat:'x.xx x.xx x.xx x.xx',
   wind:'rest *7 | x... .... .... ....',
   snare:'.... X... .... X... *3 | .... X... .... X..x | .... X... .... X... *3 | .... X... .... ....',
   tom1:'rest *3 | .... .... .... ..x. | rest *3 | .... .... xxx. ....',
   tom2:'rest *7 | .... .... ...x xx..',
   tom3:'rest *3 | .... .... .... ...x | rest *3 | .... .... .... ..XX',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | stop',
   spark:'1:1 3:1 5:1 8:1 5:1 3:1 1:1 3:1 5:1 8:1 5:1 3:1 1:1 3:1 5:1 8:1',
   clap:'.... x... .... x...',
   open:'..x. ..x. ..x. ..x.',
   shaker:'xoxo xoxo xoxo xoxo',
   low:'x... .... ..x. ....'
  },
  solo:{
   chords:'A/F# | F#m/D | D/B | E/C# | A/F# | F#m/D | D/B | G7sus4 G7',
   lead:`.:4 C#5:2 E5:1 ~F#5:5 E5:2 F#5:2 | A5:5 ~G#5:1 F#5:4 E5:2 C#5:4
         .:2 D5:2 E5:1 ~F#5:3 A5:2 B5:4 A5:2 | G#5:7 ~F#5:1 E5:2 C#5:2 E5:2 G#5:2
         A5:1 G#5:1 F#5:1 E5:1 F#5:1 E5:1 C#5:1 B4:1 A4:1 C#5:1 E5:1 F#5:1 A5:1 B5:1 C#6:2
         C#6:1 ~D6:5 C#6:1 B5:1 A5:2 F#5:2 A5:2 C#6:2
         B5:3 F#5:3 D6:2 C#6:1 B5:1 A5:1 F#5:1 B5:4
         C6:4 D6:1 ~F6:3 D6:2 B5:2 G5:2 F5:2`,
   second:`A4:12 .:4 | C#5:12 .:4 | F#4:6 B4:8 .:2 | B4:12 .:4
           F#5:1 E5:1 C#5:1 B4:1 C#5:1 B4:1 A4:1 F#4:1 F#4:1 A4:1 C#5:1 C#5:1 F#5:1 G#5:1 A5:2
           A5:1 ~B5:5 A5:1 G#5:1 F#5:2 D5:2 F#5:2 A5:2 | F#5:3 D5:3 B5:2 A5:1 F#5:1 F#5:1 D5:1 F#5:4 | G5:4 G5:1 ~D6:3 .:8`,
   sky:'c?:16 *4 | rest *3 | .:8 c?:8',
   poly:'rest *4 | c:3 .:3 c:4 .:2 c:3 .:1 *3 | c:8 .:8',
   arp:'8:2 12:2 10:2 14:2 12:2 10:2 8:2 5:2 *4 | 8:1 10:1 12:1 14:1 12:1 10:1 8:1 5:1 8:1 10:1 12:1 14:1 12:1 10:1 8:1 5:1 *3 | 8:1 10:1 12:1 14:1 12:1 10:1 8:1 5:1 .:8',
   bass:'1:6 1:2 8:4 5:4 *3 | 1:6 1:2 8:2 5:2 3:2 1:2 | 1:1 1?:1 1?:1 8:1 1?:1 1?:1 8:1 1?:1 1:1 1?:1 1?:1 8:1 1?:1 1?:1 8:1 5:1 *3 | G1:1 G1?:1 G1?:1 G2:1 G1?:1 G1?:1 G2:1 G1:1 .:8',
   kick:'x... .... .... ..x. | x... .... .... .... | x... .... .... ..x. | x... .... x... x.x. | x... ..x. x.x. .... *3 | x... ..x. .... ....',
   rim:'.... .... x... .... *4 | .... x... .... x... *3 | .... x... .... ....',
   hat:'x... x... x... x... *4 | x.xo x.xo x.xo x.xo *3 | x.xo x.xo .... ....',
   wind:'rest *3 | x... .... .... .... | rest *4',
   snare:'.... .... X... .... *3 | .... .... X... .... | .... X... .... X... *3 | .... X... .... ....',
   tom1:'rest *3 | .... .... ..xx x... | rest | .... .... .... ..xx | rest | .... .... .... ....',
   tom2:'rest *3 | .... .... .... .xx. | rest *3 | .... .... .... ..x.',
   tom3:'.... .... .... ..x. | rest | .... .... .... ..x. | .... .... .... ...X | rest *3 | .... .... .... ...X',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | stop',
   spark:'rest *4 | 1:1 5:1 8:1 5:1 1:1 5:1 8:1 5:1 1:1 5:1 8:1 5:1 1:1 5:1 8:1 5:1 *3 | 1:1 5:1 8:1 5:1 1:1 5:1 8:1 5:1 .:8',
   clap:'.... .... x... .... *4 | .... x... .... x... *3 | .... x... .... ....',
   open:'rest *4 | ..x. ..x. ..x. ..x. *3 | ..x. ..x. .... ....',
   shaker:'xoxo xoxo xoxo xoxo *7 | xoxo xoxo .... ....',
   low:'x..x ..x. .... .x.x *4 | x... .... ..x. .... *3 | rest'
  },
  higher:{
   chords:'Am/F | G | C/A | C/E | Am/F | Fm6 | C | C#7',
   lead:`E5:3 G5:3 C6:10 | .:2 B5:2 A5:2 G5:2 D5:8
         E5:3 G5:3 B5:10 | .:2 C6:2 A5:2 G5:2 E5:8
         F5:3 A5:3 C6:6 ~D6:4 | .:2 D6:2 C6:2 G#5:2 F5:8
         C5:3 G5:3 A5:2 G5:2 D5:2 E5:4 | ~F5:8 .:2 G#5:2 B5:2 G#5:2`,
   second:`C5:3 E5:3 A5:10 | .:2 G5:2 F5:2 D5:2 B4:8
           C5:3 E5:3 G5:10 | .:2 G5:2 F5:2 E5:2 C5:8
           C5:3 F5:3 A5:10 | .:2 G#5:2 G#5:2 F5:2 C5:8
           E4:3 E5:3 F5:2 E5:2 B4:2 C5:4 | C#5:8 .:2 F5:2 G#5:2 F5:2`,
   sky:'c:16',
   poly:'c:3 .:3 c:2 .:4 c:3 .:1',
   arp:'8:1 10:1 12:1 14:1 12:1 10:1 8:1 5:1 8:1 10:1 12:1 14:1 12:1 10:1 8:1 5:1',
   bell:'rest | .:8 G5:2 B5:2 D6:4 | rest | .:8 G5:2 C6:2 E6:4 | rest | .:8 F5:2 G#5:2 C6:4 | rest *2',
   bass:'1:2 1:1 1:1 8:2 1:1 1:1 1:2 1:1 1:1 8:2 5:1 8:1 *7 | C#2:1 C#2?:1 C#2?:1 C#3:1 C#2?:1 C#2?:1 C#3:1 C#2?:1 C#2:1 C#2?:1 C#2?:1 C#3:1 C#2?:1 C#2?:1 C#2:1 F1:1',
   kick:'x... x... x... x.x.',
   rim:'.... x... .... x...',
   hat:'x.xx x.xx x.xx x.xx',
   snare:'.... X... .... X... *3 | .... X... .... X.xx | .... X... .... X... *3 | .... X... .... ....',
   tom1:'rest | .... .... .... ..x. | rest *3 | .... .... .... ..x. | rest | .... .... xx.. x...',
   tom2:'rest | .... .... .... ...x | rest *3 | .... .... .... ...x | rest | .... .... ..xx .x..',
   tom3:'rest *7 | .... .... .... ..XX',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | rest | x... .... .... .... | rest',
   wind:'rest *7 | x... .... .... ....',
   spark:'1:1 3:1 5:1 8:1 5:1 3:1 1:1 3:1 5:1 8:1 5:1 3:1 1:1 3:1 5:1 8:1',
   clap:'.... x... .... x...',
   open:'..x. ..x. ..x. ..x.',
   shaker:'xoxo xoxo xoxo xoxo',
   low:'x... ..x. x... ..x.'
  }
 }
}
