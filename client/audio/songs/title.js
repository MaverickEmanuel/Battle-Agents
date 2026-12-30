// Hello, World: the first thing anybody hears. A bell tells the motif, the band believes it, and it wins in major.
import {MOTIF} from './motif.js'
export default {
 key:'D major',bpm:122,room:1.3,
 form:'dawn A A2 B home',
 lines:{
  bell:{play:'bell',layer:'base',v:.3,echo:.34,wet:.5,pan:.15},
  lead:{play:'lead',layer:'base',v:.38,echo:.24,wet:.2},
  second:{play:'flute',layer:'base',v:.24,echo:.15,wet:.3,pan:-.35},
  brass:{play:'brass',layer:'base',v:.12,wet:.3,low:'G3'},
  arp:{play:'pluck',layer:'base',v:.21,echo:.3,wet:.2,pan:.45,low:'B2'},
  pad:{play:'pad',layer:'base',v:.085,wet:.35,low:'G3',duck:.35},
  bass:{play:'bass',layer:'base',v:.4,low:'E1',duck:.3},
  kick:{play:'kick',layer:'base',v:.62},
  snare:{play:'snare',layer:'base',v:.44,wet:.16},
  clap:{play:'clap',layer:'base',v:.36,wet:.25,pan:.1},
  hat:{play:'hat',layer:'base',v:.3,pan:.25},
  open:{play:'open',layer:'base',v:.2,pan:.25},
  crash:{play:'crash',layer:'base',v:.17,pan:-.2,wet:.2}
 },
 parts:{
  dawn:{
   chords:'Dadd9 | Bm7 | Gmaj7 | Asus4 A',
   bell:`${MOTIF}               | .:4 F#5:2 E5:2 A5:8
         G4:3 D5:3 E5:2 D5:2 A4:2 B4:4 | _:4 .:12`,
   lead:'rest *3 | .:8 A4:2 B4:2 C#5:2 E5:2',
   arp:'rest *2 | 1:2 5:2 8:2 10:2 12:2 10:2 8:2 5:2 *2',
   pad:'c:16',
   bass:'rest *2 | 1:12 5:4 | 1:8 1:4 1:2 3:2',
   kick:'rest *2 | x... .... x... .... | x... x... x.x. x.x.',
   snare:'rest *3 | .... .... ..o. oxxX',
   crash:'x... .... .... .... | stop'
  },
  A:{
   chords:'D | D/F# | G | A | Bm | F#m7 | G | A7sus4 A7',
   lead:`${MOTIF}                      | _:4 .:2 D5:2 E5:2 F#5:2 A5:4
         G5:3 F#5:3 D5:2 B4:6 .:2      | C#5:3 D5:1 ~E5:8 .:4
         B4:3 F#5:3 G5:2 F#5:2 C#5:2 D5:4 | C#5:4 .:2 A4:2 C#5:2 E5:2 A5:4
         B5:3 A5:3 G5:2 F#5:4 G5:4     | A5:6 G5:2 E5:4 C#5:2 .:2`,
   arp:'1:2 5:2 8:2 10:2 .:2 10:2 8:2 5:2',
   pad:'c:16',
   bass:'1:6 1:2 1:4 5:2 8:2 | 1:6 1:2 1:4 8:2 1:2 | 1:6 1:2 1:4 5:2 8:2 *5 | 1:6 1:2 1:4 5:2 3:2',
   kick:'x... ..x. x... ..x.',
   snare:'.... x... .... x... *3 | .... x... .... x..o | .... x... .... x... *3 | .... x... ..x. xoxX',
   hat:'x.xx x.xx x.xx x.xx',
   crash:'x... .... .... .... | stop'
  },
  A2:{
   chords:'D | D/F# | G | A7 | Bm | Bm/A | G A | D D7',
   lead:`${MOTIF}                      | _:4 .:2 D5:2 E5:2 F#5:2 A5:4
         B5:3 A5:3 G5:2 D5:6 .:2       | C#5:3 E5:3 G5:2 E5:6 .:2
         B4:3 F#5:3 G5:2 F#5:2 C#5:2 D5:4 | F#5:4 .:2 D5:2 F#5:2 G5:2 A5:4
         B5:3 A5:1 G5:4 E5:2 F#5:2 E5:4 | D5:10 .:6`,
   second:`F#4:6 G4:2 A4:8             | D5:4 C#5:2 B4:2 A4:8
         D5:6 C#5:2 B4:4 G4:4          | C#5:6 D5:2 C#5:4 A4:4
         F#4:8 E4:4 F#4:4              | D5:4 C#5:2 B4:2 D5:4 C#5:4
         D5:8 C#5:8                    | A4:3 F#4:3 A4:2 D5:2 C5:2 A4:4`,
   arp:'1:2 5:2 8:2 10:2 12:2 10:2 8:2 5:2',
   pad:'c:16 *6 | c:8 c:8 *2',
   bass:`1:3 1:3 8:2 1:4 5:2 8:2 | 1:3 1:3 8:2 1:4 8:2 1:2 | 1:3 1:3 8:2 1:4 5:2 8:2 | 1:3 1:3 8:2 1:4 5:2 3:2
         1:3 1:3 8:2 1:4 5:2 8:2 | 1:3 1:3 8:2 1:4 5:2 8:2 | 1:3 1:3 5:2 1:3 1:3 5:2 | 1:3 1:3 5:2 1:4 7:2 5:2`,
   kick:'x..x ..x. x... ..x.',
   snare:'.... x... .... x... | .... x..o .... x... | .... x... .... x... | .... x... .... x.oo | .... x... .... x... | .... x..o .... x... | .... x... .... x... | .... x... ..xo xoXX',
   clap:'.... x... .... x...',
   hat:'x.xx x.xx x.xx x.xx',
   open:'..x. ..x. ..x. ..x.',
   crash:'x... .... .... .... | stop'
  },
  B:{
   chords:'Gmaj7 | A | F#m7 | Bm7 | Em7 | F#7 | Bb | C',
   second:`B4:6 D5:2 F#5:6 ~E5:2 | E5:6 ~D5:2 C#5:4 A4:4
           C#5:6 E5:2 A5:6 ~F#5:2 | F#5:10 .:2 D5:2 E5:2
           G5:6 ~F#5:2 E5:4 ~B5:4 | A#5:6 ~B5:2 C#6:6 .:2
           D6:6 ~C6:2 Bb5:4 F5:4  | E5:6 G5:2 ~C6:7 .:1`,
   bell:'rest | .:4 A5:2 E5:2 .:8 | rest | .:6 B5:2 A5:2 F#5:2 .:4 | rest *2 | .:4 F5:4 D5:4 Bb4:4 | .:4 G5:2 E5:2 G5:4 .:4',
   arp:'1:2 5:2 8:2 10:2 12:4 .:4 *4 | 1:2 5:2 8:2 10:2 12:2 10:2 8:2 5:2 *4',
   pad:'c:16',
   bass:'1:10 5:2 8:4 *4 | 1:6 1:2 5:4 8:4 *2 | 1:4 1:4 1:4 1:4 | 1:4 1:4 1:2 1:2 1:2 1:2',
   kick:'x... .... x... .... *4 | x... ..x. x... ..x. *2 | x... x... x... x... | x... x... x.x. x.x.',
   snare:'rest *4 | .... x... .... x... *3 | x.x. x.x. xxxx XXXX',
   hat:'..x. ..x. ..x. ..x.'
  },
  home:{
   chords:'D | D/F# | G | Gm | D/A | B7 | Em7 A7 | D',
   lead:`${MOTIF}                      | _:4 .:2 D5:2 F#5:2 A5:2 D6:4
         B5:3 A5:3 G5:2 D6:6 .:2       | D6:3 C6:3 ~Bb5:2 G5:6 .:2
         F#5:2 A5:2 E6:4 D6:4 F#5:4     | D#5:3 F#5:3 A5:2 B5:6 .:2
         F#5:2 E5:4 A5:2 B5:3 A5:5     | D5:12 .:4`,
   second:`F#4:6 G4:2 A4:8             | D5:4 C#5:2 B4:2 A4:8
         D5:6 C#5:2 B4:4 G4:4          | Bb4:6 A4:2 Bb4:4 D5:4
         F#5:8 F#5:4 A4:4              | B4:6 C#5:2 D#5:4 F#5:4
         G4:8 C#5:8                    | A4:12 .:4`,
   brass:'c:3 .:13',
   bell:'rest *7 | .:4 F#5:2 E5:2 A5:4 .:4',
   arp:'1:2 5:2 8:2 10:2 12:2 10:2 8:2 5:2',
   pad:'c:16 *6 | c:8 c:8 | c:16',
   bass:'1:3 1:3 8:2 1:4 5:2 8:2 | 1:3 1:3 8:2 1:4 8:2 1:2 | 1:3 1:3 8:2 1:4 5:2 8:2 *3 | 1:3 1:3 8:2 1:4 3:2 5:2 | 1:3 1:3 5:2 1:3 1:3 3:2 | 1:10 .:6',
   kick:'x..x ..x. x... ..x. *6 | x... ..x. x... ..x. | x... .... .... ....',
   snare:'.... x... .... x... | .... x..o .... x... | .... x... .... x... | .... x... .... x.oo | .... x... .... x... | .... x..o .... x... | .... x... ..x. xoxX | rest',
   clap:'.... x... .... x... *7 | rest',
   hat:'x.xx x.xx x.xx x.xx *7 | x... .... .... ....',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | rest *2 | x... .... .... ....'
  }
 }
}
