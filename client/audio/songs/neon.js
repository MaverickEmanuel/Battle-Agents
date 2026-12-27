// Night Build: rain on neon, a bee made of light, and a city that never logs off. Fast, cool and a little in love.
// The bass has the motif first. The middle turns to the flat side of town, and E7 brings everybody back.
export default {
 key:'A minor',bpm:150,room:.9,
 form:'hook A B break A2 turn',
 lines:{
  bass:{play:'bass',layer:'base',v:.4,low:'E1',duck:.25},
  keys:{play:'keys',layer:'base',v:.17,low:'F3',echo:.22,wet:.2,pan:-.3},
  pad:{play:'pad',layer:'base',v:.085,low:'F3',wet:.35,duck:.45},
  arp:{play:'pluck',layer:'base',v:.2,low:'F3',echo:.3,wet:.15,pan:.5},
  bell:{play:'bell',layer:'base',v:.26,echo:.36,wet:.45,pan:.1},
  kick:{play:'kick',layer:'base',v:.54},
  rim:{play:'rim',layer:'base',v:.34,wet:.25,pan:-.25},
  hat:{play:'hat',layer:'base',v:.34,pan:.3},
  lead:{play:'lead',layer:'lead',v:.43,echo:.24,wet:.16},
  snare:{play:'snare',layer:'lead',v:.54,wet:.14},
  clap:{play:'clap',layer:'lead',v:.46,wet:.2},
  open:{play:'open',layer:'lead',v:.3},
  crash:{play:'crash',layer:'lead',v:.24,wet:.15},
  second:{play:'flute',layer:'heat',v:.33,echo:.2,wet:.2},
  spark:{play:'pluck',layer:'heat',v:.24,low:'F4',echo:.2},
  shaker:{play:'shaker',layer:'heat',v:.7},
  high:{play:'high',layer:'heat',v:.32,wet:.1},
  mid:{play:'mid',layer:'heat',v:.36,wet:.1},
  low:{play:'low',layer:'heat',v:.42,wet:.1}
 },
 parts:{
  hook:{
   chords:'Am7 *2 | Fmaj7 | E7',
   lead:`A4:3 E5:3 ~F5:2 ~E5:2 B4:2 ~C5:4 | .:4 C5:1 D5:1 ~E5:2 G5:3 E5:1 D5:2 ~E5:2
         A4:3 E5:3 ~F5:2 ~E5:2 B4:2 ~C5:4 | B4:3 E5:3 G#5:2 B5:4 .:4`,
   bass:`A1:3 E2:3 F2:2 E2:2 B1:2 C2:4 | A1:2 .:2 A1:1 A1:1 G1:2 A1:2 .:2 E1:2 G1:2
         F1:3 F1:3 F2:2 F1:2 F1:2 C2:4 | E1:3 E1:3 E2:2 E1:2 .:6`,
   keys:'c:3 c:3 c:2 .:8 | rest | c:3 c:3 c:2 .:8 | c:3 c:3 c:2 c:2 .:6',
   kick:'x..x ..x. x.x. x... | x... x... x... x... | x..x ..x. x.x. x... | x..x ..x. x... ....',
   snare:'.... x... .... x... | .... x..o .... x... | .... x... .... x... | .... x... x.xx xXXX',
   clap:'.... x... .... x...',
   hat:'x.x. x.x. x.x. x.x.',
   crash:'x... .... .... .... | rest | x... .... .... .... | rest',
   low:'rest *3 | .... .... .... ..xx',
   mid:'rest | .... .... .... ..x. | rest | .... .... .... xx..',
   high:'rest | .... .... .... x... | rest | .... .... ..xx ....',
   shaker:'oxoX oxoX oxoX oxoX'
  },
  A:{
   chords:'Fmaj7 | G | Em7 | Am7 | Fmaj7 | G | Dm7 | E7',
   lead:`.:2 C5:2 E5:3 D5:1 C5:2 E5:2 A5:4 | G5:3 D5:3 E5:2 D5:4 B4:4
         .:2 B4:2 D5:3 C5:1 B4:2 D5:2 G5:4 | E5:6 ~D5:1 ~C5:1 A4:4 .:4
         .:2 C5:2 E5:3 D5:1 C5:2 E5:2 C6:4 | B5:3 A5:3 G5:2 D5:4 G5:4
         F5:3 E5:3 D5:2 A5:4 F5:4          | E5:3 F5:3 E5:2 G#5:6 .:2`,
   bass:`1:2 .:1 1:1 8:2 1:2 .:1 1:1 5:2 7:1 .:1 8:2 *3 | A1:2 .:1 A1:1 A2:2 A1:2 .:1 A1:1 C2:2 B1:1 .:1 G1:2
         1:2 .:1 1:1 8:2 1:2 .:1 1:1 5:2 7:1 .:1 8:2 *3 | E1:2 .:1 E1:1 E2:2 E1:2 .:1 E1:1 G#1:2 A1:3 .:1`,
   keys:'c:2 .:1 c:2 .:1 c:2 .:4 c:2 .:2',
   arp:'8:2 12:2 10:2 14:2 8:2 12:2 10:2 14:2',
   kick:'x... x... x... x...',
   rim:'.... x... .... x...',
   hat:'..x. ..x. ..x. ..xo',
   snare:'.... x... .... x... | .... x... .... x..o | .... x... .... x... | .... x... .o.. x.oo | .... x... .... x... | .... x... .... x..o | .... x... .... x... | .... x... x..x x.xX',
   clap:'.... x... .... x...',
   open:'..x. ..x. ..x. ..x.',
   crash:'x... .... .... .... | stop',
   spark:'1:1 3:1 5:1 3:1 1:1 3:1 5:1 7:1 1:1 3:1 5:1 3:1 5:1 7:1 5:1 3:1',
   shaker:'oxoX oxoX oxoX oxoX',
   high:'rest | .... .... ..x. .x..',
   mid:'rest | .... .... .... ..x.'
  },
  B:{
   chords:'Bbadd9 | C | Am7 | Dm7 | Gm7 | C7 | F | E7',
   lead:`F5:6 ~G5:2 A5:4 ~Bb5:4 | G5:6 ~E5:2 C5:6 .:2
         E5:6 ~F5:2 G5:4 ~A5:4  | F5:6 ~D5:2 A4:6 .:2
         D5:6 ~E5:2 F5:4 ~G5:4  | Bb5:6 ~A5:2 G5:4 E5:4
         A5:6 ~G5:2 F5:4 ~C6:4  | B5:6 ~A5:2 G#5:6 .:2`,
   second:`D5:6 E5:2 F5:4 D5:4 | E5:8 .:2 G4:2 A4:2 B4:2
           C5:6 D5:2 E5:4 C5:4 | A4:8 .:2 A4:2 D5:2 E5:2
           Bb4:6 C5:2 D5:4 Bb4:4 | E5:6 F5:2 E5:4 Bb4:4
           C5:6 E5:2 A4:4 F5:4 | E5:6 D5:2 B4:6 .:2`,
   bass:'1:3 1:3 1:4 8:2 5:2 8:2',
   pad:'c:16',
   arp:'8:2 10:2 12:2 10:2 15:2 12:2 10:2 12:2',
   kick:'x..x ..x. .... ..x.',
   rim:'.... x... .... x...',
   hat:'x.x. x.x. x.x. x.x.',
   snare:'.... x... .... x... | .... x..o .o.. x... | .... x... .... x... | .... x..o .o.. x... | .... x... .... x... | .... x..o .o.. x... | .... x... .... x... | .... x..x ..x. xXXX',
   open:'.... .... .... ..x.',
   crash:'x... .... .... .... | stop',
   shaker:'x.ox x.ox x.ox x.ox',
   low:'.... .... x..x .... | .... .... x... ..x.',
   mid:'.... .... ..x. .... | .... .... .... x...',
   high:'rest | .... .... ..x. ....'
  },
  break:{
   chords:'F *2 | Em7 *2 | Dm7 *2 | E7sus4 | E7',
   bell:`A4:6 E5:6 F5:4 | E5:4 B4:4 C5:8
         G4:6 D5:6 E5:4 | D5:4 A4:4 B4:8
         F4:6 C5:6 D5:4 | C5:4 G4:4 A4:8 | rest *2`,
   pad:'c:16',
   bass:'1:14 .:2 | 1:8 5:4 8:4 | 1:14 .:2 | 1:8 5:4 8:4 | 1:14 .:2 | 1:8 5:4 8:4 | 1:4 1:4 1:4 1:4 | 1:2 1:2 1:2 1:2 1:2 1:2 1:2 8:2',
   arp:'rest *4 | 1:2 5:2 8:2 10:2 12:2 10:2 8:2 5:2 *2 | 8:2 10:2 12:2 14:2 8:2 10:2 12:2 14:2 *2',
   kick:'x... .... .... .... | rest | x... .... .... .... | rest | x... .... x... .... *2 | x... x... x... x... | x.x. x.x. x.x. x...',
   rim:'.... .... x... .... | .... .... x... ..x.',
   lead:'rest *6 | E5:2 A5:2 B5:2 E5:2 A5:2 B5:2 E5:2 A5:2 | G#5:2 B5:2 E5:2 G#5:2 B5:4 .:4',
   snare:'rest *6 | x... x... x... x... | x.x. x.x. xxxx rXXX',
   crash:'x... .... .... .... | stop',
   second:'rest | .:8 E5:2 C5:2 A4:4 | rest | .:8 D5:2 B4:2 G4:4 | rest | .:8 C5:2 A4:2 F4:4 | rest *2',
   shaker:'oxoX oxoX oxoX oxoX',
   low:'x... ..x. .... .... | x... ..x. .... x...',
   mid:'.... .... x... .... | .... .... x..x ....',
   high:'.... .... ...x ..x. | .... .... .... ..xx'
  },
  A2:{
   chords:'Fmaj7 | G | G#dim7 | Am7 | Fmaj7 | G | Dm7 E7 | Am7',
   lead:`.:2 C5:2 E5:3 D5:1 C5:2 E5:2 A5:4 | G5:3 D5:3 E5:2 D5:1 E5:1 D5:2 B4:4
         .:2 B4:2 D5:3 C5:1 B4:2 D5:2 G#5:4 | A5:6 ~G5:1 ~E5:1 A5:4 .:4
         .:2 C5:2 E5:3 D5:1 C5:2 E5:2 C6:4 | D6:3 B5:3 G5:2 D5:4 G5:4
         F5:3 E5:1 D5:4 G#5:4 B5:4         | C5:3 B4:1 E5:2 F5:2 E5:4 A4:4`,
   second:`.:2 A4:2 C5:3 B4:1 A4:2 C5:2 E5:4 | D5:3 B4:3 C5:2 B4:4 G4:4
           .:2 G#4:2 B4:3 A4:1 G#4:2 B4:2 D5:4 | C5:6 B4:1 C5:1 E5:4 .:4
           .:2 A4:2 C5:3 B4:1 A4:2 C5:2 E5:4 | G5:3 D5:3 B4:2 B4:4 D5:4
           A4:4 F4:4 E5:4 G#5:4 | A4:4 C5:4 C5:4 .:4`,
   bass:`1:2 .:1 1:1 8:2 1:2 .:1 1:1 5:2 7:1 .:1 8:2 *3 | A1:2 .:1 A1:1 A2:2 A1:2 .:1 A1:1 C2:2 B1:1 .:1 G1:2
         1:2 .:1 1:1 8:2 1:2 .:1 1:1 5:2 7:1 .:1 8:2 *3 | A1:2 .:1 A1:1 A2:2 G2:2 E2:2 D2:2 C2:2 G1:2`,
   keys:'c:2 .:1 c:2 .:1 c:2 .:4 c:2 .:2',
   pad:'c:16 *6 | c:8 c:8 | c:16',
   arp:'8:2 12:2 10:2 14:2 8:2 12:2 10:2 14:2',
   kick:'x... x... x... x..x',
   rim:'.... x... .... x...',
   hat:'x.xx x.xx x.xx x.xx',
   snare:'.... x... .... x... | .... x..o .o.. x... | .... x... .... x... | .... x..o .o.. x.oo | .... x... .... x... | .... x..o .o.. x... | .... x... .... x... | .... x... x... x.xX',
   clap:'.... x... .... x...',
   open:'..x. ..x. ..x. ..x.',
   crash:'x... .... .... .... | rest *3 | x... .... .... .... | stop',
   shaker:'oxoX oxoX oxoX oxoX',
   low:'.... .... .... ..x. | .... .... x... .x..',
   high:'.... ..x. .... .... | .... ..x. ..x. ....'
  },
  turn:{
   chords:'Am7 | D9 | Fmaj7 | E7sus4 E7',
   bass:`A1:3 E2:3 F2:2 E2:2 B1:2 C2:4 | D2:2 .:1 D2:1 D2:2 C2:2 .:1 A1:1 C2:2 D2:4
         F1:3 C2:3 D2:2 C2:2 G1:2 A1:4 | E1:2 E1:2 E1:2 E1:2 E1:2 E1:2 G#1:2 B1:2`,
   lead:`.:8 E5:2 G5:2 ~A5:4 | F#5:6 ~E5:2 F#5:4 A5:4
         E5:6 C5:2 A4:4 C5:4 | B4:2 E5:2 A5:2 E5:2 G#5:2 E5:2 B5:2 .:2`,
   second:'.:8 C5:2 E5:2 E5:4 | C5:6 .:2 C5:4 E5:4 | C5:8 .:8 | rest',
   keys:'c:2 .:1 c:2 .:1 c:2 .:4 c:2 .:2',
   arp:'8:2 12:2 10:2 14:2 8:2 12:2 10:2 14:2',
   kick:'x..x ..x. x.x. x...',
   hat:'x.x. x.x. x.x. x.x.',
   rim:'.... x... .... x...',
   snare:'.... x... .... x... | .... x..o .o.. x... | .... x... .... x... | x.x. x.x. xxxx xXXX',
   clap:'.... x... .... x...',
   open:'.... .... .... ..x.',
   crash:'x... .... .... .... | stop',
   shaker:'oxoX oxoX oxoX oxoX',
   low:'.... .... .... ..x. | .... .... x... .x..',
   high:'.... ..x. .... .... | .... ..x. ..x. ....'
  }
 }
}
