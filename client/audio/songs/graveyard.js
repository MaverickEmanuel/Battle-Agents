// Zombie Process: it was killed long ago and it still comes to the ball. The tune is always one beat late, because it limps.
// First a waltz with polite skeletons. Then the clock strikes the motif, and the guitars put their foot down in the empty beat.
import {drum} from '../instruments.js'
import {midi,noteName} from '../score.js'
// The same notes in another key.
const up=(text,by)=>text.replace(/[A-G][#b]?\d/g,note=>noteName(midi(note)+by))
// A theremin has no frets: it passes everything between two notes. Three half tones to a step are quick enough to blur.
const glide=(from,to,steps)=>{
 const a=midi(from),far=midi(to)-a,n=Math.abs(far)
 return Array.from({length:n},(_,i)=>`~${noteName(a+Math.sign(far)*(i+1))}:${steps}/${n}`).join(' ')
}
const STEPS='.:4 F#5:2 G5:2 F#5:4 | D5:4 B4:8 | .:4 F#5:2 G5:2 F#5:4 | E5:4 A#4:8 | .:4 G5:2 A5:2 B5:4 | '
const LIMP=STEPS+'C6:4 G5:8 | .:4 F#5:2 E5:2 C#5:4 | D5:4 B4:8'
// At the ball it falls upstairs.
const LEAP=STEPS+'C6:4 E6:8 | .:4 C#6:2 A#5:2 F#5:4 | B5:6 .:6'
const BESIDE=`.:4 D5:2 E5:2 D5:4 | B4:4 F#4:8 | .:4 C#5:2 E5:2 C#5:4 | C#5:4 E4:8
              .:4 D5:2 F#5:2 G5:4 | E5:4 G5:8 | .:4 A#4:2 C#5:2 C#5:4 | D5:6 .:6`
// Down the stairs, then two feet and a clap.
const STAIRS=`B2!:4 D3:2 C#3:2 C3:2 A#2:2 | B2!:3 .:1 B2!:3 .:1 .:4 | F#2!:4 A#2:2 A2:2 G2:2 F2:2 | F#2!:3 .:1 F#2!:3 .:1 .:4
              G2!:4 B2:2 A2:2 G#2:2 F#2:2 | C3!:3 .:1 C3!:3 .:1 .:4 | F#2!:4 A#2:2 B2:2 C#3:2 A#2:2 | B2!:3 .:1 B2!:3 .:1 .:2 F#2:1 A#2:1`
const FALL='Bm *2 | F#7/A# | F#7 | G | C | F#7 | Bm'
export default {
 key:'B minor',bpm:176,bar:12,swing:.25,room:1.4,echo:4,
 band:{
  // Somebody's ribs, played with somebody else's fingers.
  bones:{osc:[['sine',0,.8],['sine',19.02,.2],['tri',0,.2]],fm:[4,1.3,.03],amp:[.001,.22,0,.06],gate:1},
  organ:{osc:[['sine',0,.5],['sine',12,.34],['sine',19.02,.2],['tri',24,.1]],amp:[.008,.2,.9,.07],vib:[.004,6.6,.05],gate:.85},
  ghost:{osc:[['sine',0,.8],['tri',0,.22],['sine',12,.07]],amp:[.08,.5,.95,.16],vib:[.018,6.3,.1],gate:1},
  // Uuuh.
  horde:{osc:[['saw',-.2,.4],['saw',.04,.4],['saw',.24,.4]],amp:[.06,.4,.7,.2],mouth:[[380,1.8,.6],[820,2.6,.45],[2300,7,.1]],vib:[.012,3.1,0],gate:.9},
  knock:drum(.12,m=>m.osc(0,.1,330,{to:240,w:'tri',v:.8}),m=>m.osc(0,.05,890,{to:760,w:'tri',v:.35}),m=>m.air(0,.006,2600,{v:.6})),
  rattle:drum(.3,...Array.from({length:9},(_,i)=>m=>m.osc(i*.026+(i%3)*.005,.03,1500+(i*7%5)*210,{w:'tri',v:.5-.03*i})))
 },
 form:'stairs waltz sink moan clock stomp carousel ball answer',
 lines:{
  bass:{play:'bass',layer:'base',v:.37,low:'F#1',duck:.15},
  grit:{play:'grit',layer:'base',v:.26,low:'F#2',wet:.08},
  organ:{play:'organ',layer:'base',v:.23,low:'F#3',wet:.25,pan:-.3},
  bones:{play:'bones',layer:'base',v:.44,low:'B3',echo:.2,wet:.25,pan:.35},
  choir:{play:'choir',layer:'base',v:.13,low:'F#3',wet:.5},
  bell:{play:'bell',layer:'base',v:.4,echo:.2,wet:.6},
  kick:{play:'kick',layer:'base',v:.58},
  knock:{play:'knock',layer:'base',v:.65,wet:.3,pan:-.15},
  hat:{play:'hat',layer:'base',v:.42,pan:.25},
  lead:{play:'lead',layer:'lead',v:.35,echo:.14,wet:.2},
  ribs:{play:'bones',layer:'lead',v:.46,wet:.2},
  ghost:{play:'ghost',layer:'lead',v:.28,echo:.2,wet:.4},
  brass:{play:'brass',layer:'lead',v:.4,wet:.25},
  snare:{play:'snare',layer:'lead',v:.6,wet:.22},
  clap:{play:'clap',layer:'lead',v:.7,wet:.3},
  crash:{play:'crash',layer:'lead',v:.24,wet:.2},
  horde:{play:'horde',layer:'heat',v:.62,wet:.3},
  second:{play:'brass',layer:'heat',v:.36,wet:.25},
  rattle:{play:'rattle',layer:'heat',v:.7,wet:.2},
  high:{play:'high',layer:'heat',v:.38,wet:.15},
  mid:{play:'mid',layer:'heat',v:.44,wet:.15},
  low:{play:'low',layer:'heat',v:.46,wet:.15}
 },
 parts:{
  stairs:{
   chords:'Bm *2 | F#7 *2',
   grit:'B2!:4 D3:2 C#3:2 C3:2 A#2:2 | B2!:3 .:1 B2!:3 .:1 .:4 | F#2!:4 A#2:2 A2:2 G2:2 F2:2 | F#2!:3 .:1 F#2!:3 .:1 .:4',
   bass:'B1:4 D2:2 C#2:2 C2:2 A#1:2 | B1:3 .:1 B1:3 .:1 .:4 | F#1:4 A#1:2 A1:2 G1:2 F1:2 | F#1:3 .:1 F#1:3 .:1 .:4',
   ghost:`B4:2 ${glide('B4','B5',4)} _:6 | _:6 ${glide('B5','F#5',2)} .:4 | F#5:2 ${glide('F#5','C#6',2)} _:8 | _:6 ${glide('C#6','F#5',2)} .:4`,
   bones:'rest | .:8 F#4:1 B4:1 D5:1 F#5:1 | rest | .:8 F#5:1 E5:1 C#5:1 A#4:1',
   organ:'c:3 .:9 | rest | c:3 .:9 | rest',
   kick:'x... .... ..x. | x... x... ....',
   knock:'rest | .... .... x...',
   hat:'x.x. x.x. x.x. | x... x... x...',
   snare:'.... .... ..o. | .... .... X... | .... .... ..o. | .... .... X.xX',
   clap:'rest | .... .... x...',
   crash:'x... .... .... | rest',
   brass:'B3:4 D4:2 C#4:2 C4:2 A#3:2 | B3:3 .:1 B3:3 .:1 .:4 | F#3:4 A#3:2 A3:2 G3:2 F3:2 | F#3:3 .:1 F#3:3 .:1 .:4',
   second:'D4:4 F4:2 E4:2 Eb4:2 C#4:2 | D4:3 .:1 D4:3 .:1 .:4 | A#3:4 C#4:2 C4:2 Bb3:2 G#3:2 | A#3:3 .:1 A#3:3 .:1 .:4',
   horde:'rest | .:8 B3:1 ~A#3:1 ~A3:2 | rest | .:8 F#4:1 ~F4:1 ~E4:2',
   rattle:'x... .... .... | .... .... x...',
   low:'x... .... .... | x... x... ....'
  },
  waltz:{
   chords:FALL,
   ribs:LIMP,lead:LIMP,
   bones:'rest | .:8 F#4:1 B4:1 D5:1 F#5:1 | rest | .:8 A#4:1 C#5:1 E5:1 F#5:1 | rest | .:8 G4:1 C5:1 E5:1 G5:1 | rest | .:4 F#5:2 D5:2 B4:4',
   organ:'.:4 c!:3 .:1 c!:3 .:1',
   bass:'B1:4 .:2 F#2:2 .:2 F#2:2 | F#1:4 .:2 F#2:2 .:2 A#1:2 | A#1:4 .:2 F#2:2 .:2 F#2:2 | F#1:4 .:2 F#2:2 .:2 F#1:2 | G1:4 .:2 D2:2 .:2 D2:2 | C2:4 .:2 G2:2 .:2 C2:2 | F#1:4 .:2 C#2:2 .:2 C#2:2 | B1:4 .:2 B1:2 A#1:2 A1:2',
   kick:'x... .... ..o. | x... .... ..x.',
   knock:'.... X... o... | .... o... X.o.',
   hat:'x.x. x.x. x.x.',
   snare:'.... x... ..o. | .... .... x..o | .... x... ..o. | .... .... x..o | .... x... ..o. | .... .... x..o | .... x... ..o. | .... .... x.xx',
   crash:'x... .... .... | stop',
   second:'rest *4 | .:4 D5:2 F#5:2 G5:4 | E5:4 C5:8 | .:4 C#5:2 C#5:2 A#4:4 | B4:4 F#4:8',
   rattle:'.... x... .... | .... .... x...',
   low:'x... .... .... | x... .... ..x.',
   high:'rest *3 | .... .... ..xx | rest *3 | .... .... xx.x'
  },
  // The skeletons play the same again, but the floor sinks.
  sink:{
   chords:'Bm | Bm/A | G#m7b5 | G | Em | C | F#7 | B7',
   lead:`.:4 F#5:2 G5:2 F#5:4 | D5:4 B4:8 | .:4 F#5:2 G#5:2 F#5:4 | D5:4 B4:8
         .:4 E5:2 F#5:2 G5:4 | C6:4 E5:8 | .:4 A#5:2 G5:2 E5:4 | D#5:4 B4:8`,
   ghost:`rest | .:4 F#5:2 ${glide('F#5','D6',3)} _:3 | rest | .:4 D5:2 ${glide('D5','B5',3)} _:3 | rest | .:4 C5:2 ${glide('C5','G5',2)} _:4 | rest | .:4 B4:2 ${glide('B4','F#5',2)} _:4`,
   ribs:`.:4 F#5:2 G5:2 F#5:4 | D5:4 B4:8 | .:4 F#5:2 G#5:2 F#5:4 | D5:4 B4:8
         .:4 E5:2 F#5:2 G5:4 | C6:4 E5:8 | .:4 A#5:2 G5:2 E5:4 | D#5:4 B4:8`,
   bones:'1:2 5:2 8:2 10:2 8:2 5:2',
   organ:'.:4 c:3 .:1 c:3 .:1',
   bass:'1:6 .:4 1:2 | 1:6 1:4 5:2',
   kick:'x... .... ..x. | x... x... ..x.',
   knock:'.... X... o... | .... o... X.o.',
   hat:'x.x. x.x. x.x.',
   snare:'.... x... ..o. | .... .... x..o | .... x... ..o. | .... .... x..o | .... x... ..o. | .... .... x..o | .... x... ..o. | .... x... x.xx',
   crash:'x... .... .... | stop',
   second:'.:4 D5:2 E5:2 D5:4 | B4:4 F#4:8 | .:4 D5:2 D5:2 D5:4 | B4:4 G4:8 | .:4 B4:2 D5:2 E5:4 | E5:4 C5:8 | .:4 E5:2 C#5:2 A#4:4 | A4:4 F#4:8',
   rattle:'.... x... .... | .... .... x...',
   low:'x... .... ..x. | x... x... ....',
   mid:'rest | .... .... ..x.'
  },
  moan:{
   chords:'G | Gm | D | B7 | Em | C | C#dim7 | F#7',
   ghost:`D5:2 ${glide('D5','B5',3)} _:7 | Bb5:8 ~A5:2 ~G5:2 | A5:8 ~G5:2 ~F#5:2 | B5:8 ~A#5:1 ~A5:3
          G5:10 .:2 | E5:2 ${glide('E5','C6',3)} _:7 | Bb5:6 ~A5:2 ~G5:4 | F#5:4 ${glide('F#5','F#4',4)} .:4`,
   choir:'c:12',
   bones:'1:2 5:2 8:2 10:2 8:2 5:2',
   organ:'.:4 c:3 .:1 c:3 .:1',
   bass:'1:8 .:4 | 1:6 .:4 5:2',
   kick:'x... .... .... | x... .... ..x.',
   knock:'.... x... x...',
   hat:'..x. ..x. ..x.',
   snare:'.... o... x... *7 | .... x... x.xx',
   crash:'x... .... .... | stop',
   lead:'rest *3 | .:8 D#5:2 F#5:2 | B4:4 .:8 | rest *2 | .:4 C#5:2 E5:2 A#4:4',
   second:'D5:12 | D5:8 Bb4:4 | F#5:12 | D#5:8 F#5:4 | E5:12 | G4:4 E5:8 | E5:8 C#5:4 | C#5:4 A#4:8',
   rattle:'.... x... x...',
   low:'x... .... .... | x... .... ..x.',
   high:'rest *3 | .... .... ..xx'
  },
  clock:{
   chords:'Bm *2 | Bm/F# | F#7',
   bell:'B4:8 F#5:4 | _:4 G5:4 F#5:4 | C#5:4 D5:8 | rest',
   bass:'B1:12 | B1:12 | F#1:12 | rest',
   knock:'x... o... o... | x... o... o... | x... o... o... | X... X... ....',
   choir:'rest *2 | c:12 | rest',
   kick:'x... .... .... *3 | rest',
   ghost:`rest *2 | .:4 F#5:4 ${glide('F#5','B4',2)} _:2 | rest`,
   horde:`B3:8 ${glide('B3','F#3',2)} _:2 | rest | F#3:6 ${glide('F#3','B3',2)} _:4 | rest`,
   rattle:'rest | .... x... x... | rest *2',
   snare:'oooo oooo oooo | rest | oooo oooo oooo | rest',
   low:'x.x. .... .... *3 | rest'
  },
  stomp:{
   chords:FALL,
   grit:STAIRS,bass:up(STAIRS,-12),
   brass:up(LIMP,-12),
   ribs:LIMP,choir:'c:12',
   lead:'rest *4 | .:4 G5:2 A5:2 B5:4 | C6:4 G5:8 | .:4 F#5:2 E5:2 C#5:4 | D5:4 B4:8',
   ghost:`rest | .:8 F#5:2 ${glide('F#5','B5',2)} | rest | .:8 E5:2 ${glide('E5','A#5',2)} | rest *4`,
   organ:'c:3 .:9 | c:3 .:1 c:3 .:5',
   bones:'rest | .:8 F#5:1 D5:1 B4:1 F#4:1 | rest | .:8 F#5:1 E5:1 C#5:1 A#4:1 | rest | .:8 G5:1 E5:1 C5:1 G4:1 | rest | .:8 F#5:1 D5:1 B4:1 F#4:1',
   kick:'x... ..x. ..xx | x... x... ..x.',
   knock:'.... x... x... | .... .... x...',
   hat:'x.x. x.x. x.x. | x... x... x...',
   snare:'.... x... ..o. | .... .... X..o | .... x... ..o. | .... .... X.oo | .... x... ..o. | .... .... X..o | .... x... ..o. | .... .... X.xX',
   clap:'rest | .... .... x...',
   crash:'x... .... .... | rest *3 | x... .... .... | rest *3',
   horde:'rest | .:4 B3:4 ~A#3:1 ~A3:3 | rest | .:4 F#4:4 ~F4:1 ~E4:3 | rest | .:4 G3:4 ~F#3:1 ~F3:3 | rest | .:4 B3:4 ~A#3:1 ~A3:3',
   second:'.:4 D4:2 E4:2 D4:4 | B3:4 F#4:8 | .:4 C#4:2 E4:2 C#4:4 | C#4:4 E4:8 | .:4 D5:2 F#5:2 G5:4 | E5:4 C5:8 | .:4 C#5:2 C#5:2 A#4:4 | B4:4 F#4:8',
   rattle:'.... .... x... | .... .... x...',
   low:'x... x... x... | x... x... ....',
   mid:'.... .... ..x. | rest',
   high:'rest *3 | .... .... ..xx | rest *3 | .... .... ..xx'
  },
  // Round and round: every time a minor third higher.
  carousel:{
   chords:'Bm *2 | Dm *2 | Fm *2 | F#7 *2',
   lead:`.:4 F#5:2 G5:2 F#5:4 | D5:4 B4:8 | .:4 A5:2 Bb5:2 A5:4 | F5:4 D5:8 | .:4 C6:2 Db6:2 C6:4 | Ab5:4 F5:8 | E6:2 C#6:2 A#5:2 G5:2 E5:2 C#5?:2 | A#4:3 .:9`,
   ribs:'rest *6 | E6?:2 C#6?:2 A#5?:2 G5?:2 E5?:2 C#5?:2 | rest',
   brass:`B3:12 | D4:8 F#4:4 | D4:12 | F4:8 A4:4 | F4:12 | Ab4:8 C5:4 | A#4:6 F#4:6 | F#4:3 .:9`,
   bones:'8:2 10:2 12:2 10:2 12:2 10:2 *6 | 1:2 3:2 5:2 7:2 8:2 10:2 | rest',
   organ:'c:2 .:2 c:2 .:2 c:2 .:2 *6 | c?:2 c?:2 c?:2 c?:2 c?:2 c?:2 | c:3 .:9',
   grit:'B2?:12 | B2?:12 | D3?:12 | D3?:12 | F3?:12 | F3?:12 | F#3?:2 E3?:2 C#3?:2 A#2?:2 G2?:2 F2?:2 | F#2:3 .:9',
   bass:'1:2 1:2 5:2 1:2 8:2 5:2 *6 | F#2:2 E2:2 C#2:2 A#1:2 G1:2 F1:2 | F#1:3 .:9',
   kick:'x... .... .... | x... .... ..x. | x... .... .... | x... .... x.x. | x... x... .... | x... x... x.x. | x.x. x.x. x.x. | x... .... ....',
   knock:'.... x... x... *6 | rest | .... x... x...',
   hat:'x.x. x.x. x.x. *7 | rest',
   snare:'.... x... x... *2 | .... x... x.o. *2 | .... x.o. x.o. | .... x.x. x.xx | oooo ooxx xxxX | X... .... ....',
   crash:'x... .... .... | rest | x... .... .... | rest | x... .... .... | rest | rest | x... .... ....',
   second:'.:4 D5:2 E5:2 D5:4 | B4:4 F#4:8 | .:4 F5:2 G5:2 F5:4 | D5:4 A4:8 | .:4 Ab5:2 Bb5:2 Ab5:4 | F5:4 C5:8 | C#6?:2 A#5?:2 G5?:2 E5?:2 C#5?:2 A#4?:2 | C#4:3 .:9',
   rattle:'.... x... x... *6 | rest *2',
   low:'x... .... .... *6 | x... x... x... | x... .... ....',
   mid:'.... x... .... *6 | .x.x .x.x .x.x | rest',
   high:'.... .... x... *6 | rest *2'
  },
  ball:{
   chords:FALL,
   lead:LEAP,ribs:LEAP,brass:up(LEAP,-12),second:BESIDE,
   grit:STAIRS,bass:up(STAIRS,-12),
   choir:'c:12',
   organ:'c:3 .:1 c:3 .:1 c:3 .:1',
   bones:'.:8 F#5:1 D5:1 B4:1 F#4:1 | .:8 B4:1 D5:1 F#5:1 B5:1 | .:8 E5:1 C#5:1 A#4:1 F#4:1 | .:8 A#4:1 C#5:1 E5:1 F#5:1 | .:8 G5:1 D5:1 B4:1 G4:1 | .:8 C5:1 E5:1 G5:1 C6:1 | .:8 E5:1 C#5:1 A#4:1 F#4:1 | .:8 B4:1 D5:1 F#5:1 B5:1',
   kick:'x... ..x. ..x. | x... x... ..x.',
   knock:'.... x... x...',
   hat:'x.x. x.x. x.x.',
   snare:'.... x... x.o. | .... .... X..o | .... x... x.o. | .... .... X.xx | .... x... x.o. | .... .... X..o | .... x... x.o. | .... .... X.xX',
   clap:'rest | .... .... x...',
   crash:'x... .... .... | rest *3 | x... .... .... | rest *3',
   horde:'rest | .:4 B3:4 ~A#3:1 ~A3:3 | rest | .:4 F#4:4 ~F4:1 ~E4:3 | rest | .:4 G3:4 ~F#3:1 ~F3:3 | rest | .:4 B3:4 ~A#3:1 ~A3:3',
   rattle:'.... x... x...',
   low:'x... .... .... | x... o... ....',
   mid:'.... ..x. .x.. | rest',
   high:'rest *3 | .... .... ..xx | rest *3 | .... .... ..xx'
  },
  // Knock, knock. Everybody stops, one skeleton has the motif in its ribs, and the whole graveyard answers.
  answer:{
   chords:'Bm | Bm C C | Bm | F#7',
   bones:'B4:2 F#5:2 G5:2 F#5:2 C#5:2 D5:2 | rest *3',
   grit:'rest | B2!:3 .:1 C3!:3 .:5 | B2:2 B2:2 B2:2 B2:2 F#2:2 B2:2 | F#2!:3 .:1 F#2!:3 .:5',
   bass:'rest | B1:3 .:1 C2:3 .:5 | B1:2 B1:2 B1:2 B1:2 F#1:2 B1:2 | F#1:3 .:1 F#1:3 .:5',
   organ:'rest | c:3 .:1 c:3 .:5 | rest | c:3 .:1 c:3 .:5',
   lead:'rest *2 | B4:2 F#5:2 G5:2 F#5:2 C#5:2 D5:2 | C#5:3 .:1 A#4:3 .:5',
   brass:'rest | B3:3 .:1 C4:3 .:5 | B3:2 F#4:2 G4:2 F#4:2 C#4:2 D4:2 | A#3:3 .:1 F#3:3 .:5',
   ghost:`rest *3 | .:4 E5:4 ${glide('E5','A#4',2)} _:2`,
   kick:'rest | x... x... .... | x.x. x.x. x.x. | x... x... ....',
   knock:'rest | .... .... x... | rest | .... .... x...',
   hat:'rest *2 | x.x. x.x. x.x. | rest',
   snare:'rest | .... .... X... | x.x. x.x. x.x. | .... .... X.xX',
   clap:'rest | .... .... x... | rest | .... .... x...',
   crash:'rest *2 | x... .... .... | rest',
   second:'rest | F#4:3 .:1 G4:3 .:5 | D4:2 D5:2 E5:2 D5:2 A#4:2 B4:2 | E4:3 .:1 C#4:3 .:5',
   horde:'rest | .:8 G3:1 ~F#3:1 ~F3:2 | rest | .:8 F#4:1 ~F4:1 ~E4:2',
   rattle:'rest | .... .... x... | rest | .... .... x...',
   low:'rest | x... x... .... | x.x. x.x. x.x. | x... x... ....'
  }
 }
}
