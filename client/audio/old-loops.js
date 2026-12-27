// The two loops from before the songs. Melodies are note:length in sixteenths, one string per bar, and form is the order of the parts.
import {mixer} from './synth.js'
const CHORDS={C:'C E G',Am:'A C E',F:'F A C',G:'G B D',Em:'E G B',Dm:'D F A',Bb:'Bb D F',Gm:'G Bb D',A:'A C# E'}
// drums: k kick, s snare, h hat, o open hat. bass: r root, f fifth, o octave.
export const SONGS={
 lobby:{name:'Slow Morning',bpm:96,swing:.32,loud:.034,form:'ABCB',drums:'k..h..k.s..h...h',bass:'r.....r.f...o...',
  A:[['C','E5:3 G5:3 E5:2 D5:2 C5:6'],['Am','C5:3 E5:3 C5:2 A4:6 .:2'],['F','F5:3 A5:3 G5:2 F5:2 E5:6'],['G','D5:3 E5:1 D5:4 B4:4 G4:4']],
  B:[['C','E5:3 G5:3 E5:2 D5:2 C5:6'],['Am','C5:3 E5:3 C5:2 A4:6 .:2'],['Dm G','F5:3 E5:3 D5:2 A4:4 B4:4'],['C','C5:8 .:4 G4:4']],
  C:[['F','A5:4 G5:2 F5:4 C5:4 .:2'],['G','B5:4 A5:2 G5:4 D5:4 .:2'],['Em','G5:4 E5:2 B4:4 G4:4 .:2'],['Am G','A4:2 C5:2 E5:4 D5:4 G4:4']]},
 battle:{name:'Race Condition',bpm:160,swing:0,loud:.046,fast:true,form:'ABCB',drums:'k.hhs.hkk.khs.oh',bass:'rrorrrorrrorfrof',
  A:[['Dm','D5:2 F5:2 A5:3 G5:1 F5:2 E5:2 D5:4'],['Dm','A4:2 D5:2 E5:3 F5:1 E5:2 D5:2 A4:4'],['Bb','Bb4:2 D5:2 F5:3 G5:1 F5:2 D5:2 Bb4:4'],['C','C5:2 E5:2 G5:3 A5:1 G5:2 E5:2 C5:4']],
  B:[['Dm','D5:2 F5:2 A5:3 G5:1 F5:2 E5:2 D5:4'],['Dm','A4:2 D5:2 E5:3 F5:1 E5:2 D5:2 A4:4'],['Bb','Bb5:4 A5:2 G5:2 F5:4 G5:4'],['A','A5:6 G5:2 E5:4 C#5:4']],
  C:[['Gm','G5:6 A5:2 Bb5:4 D6:4'],['Dm','A5:6 G5:2 F5:4 D5:4'],['Bb','F5:6 G5:2 F5:4 D5:4'],['A','E5:4 C#5:4 E5:4 A5:4']]}
}
export const barsOf=s=>[...s.form].flatMap(part=>s[part])
// Yields after each bar, so a page can draw frames in between. Returns the two channels.
export function*renderSong(id){
 const s=SONGS[id],step=60/s.bpm/4,bars=barsOf(s),{fast}=s
 const m=mixer(bars.length*16*step,{loop:true})
 const at=(bar,x)=>(bar*16+x+(x%2?s.swing:0))*step
 for(const [bar,[chords,tune]] of bars.entries()){
  let x=0
  for(const token of tune.split(' ')){
   const [note,length]=token.split(':'),len=+length
   if(note!=='.'){
    const t=at(bar,x),d=len*step,voice=fast?{duty:.25,v:.17,hold:.4}:{duty:.25,v:.17,a:.012,hold:.25}
    m.osc(t,d*.95,note,{...voice,vib:.006,rate:5.5,late:.22})
    m.osc(t+3*step,d*.8,note,{...voice,v:.05,pan:.7})
   }
   x+=len
  }
  const parts=chords.split(' ')
  for(let i=0;i<16;i++){
   const notes=CHORDS[parts[Math.floor(i/16*parts.length)]].split(' '),t=at(bar,i)
   const fill=fast&&bar%4===3&&i>=12,bass=s.bass[i],drum=fill?'s':s.drums[i],soft=fast?1:.6
   if(bass!=='.')m.osc(t,step*(fast?.9:2.6),(bass==='f'?notes[2]:notes[0])+(bass==='o'?3:2),{w:'tri',v:.44,hold:.45})
   if(fast)m.osc(t,step*.9,notes[i%3]+(i%4===3?5:4),{duty:.125,v:.055,pan:i%2?.55:-.55})
   else if(i===4||i===10)notes.forEach((n,k)=>m.osc(t,step*3,n+4,{w:'tri',v:.09,a:.02,pan:(k-1)*.6}))
   if(drum==='k')m.thump(t,.13,150,{to:48,v:.5*soft,drop:30})
   if(drum==='s'){m.air(t,.1,1900,{to:1300,v:(fill?.14+.05*(i-12):.32)*soft,q:.7});m.osc(t,.06,210,{to:140,w:'tri',v:.2*soft})}
   if(drum==='h')m.chip(t,.025,11000,{v:.055*soft,pan:.25})
   if(drum==='o')m.chip(t,.09,11000,{v:.055,pan:.25})
  }
  yield
 }
 return m.done(s.loud)
}
