import {tonesOf} from '../score.js'
// The tune that holds the soundtrack together: do sol la sol re mi, up a fifth, over the top and back in through the side door.
// On the beats it sings the three notes of the home chord, so it fits nearly everywhere. Its third and sixth are the two
// notes that tell major from minor: a song wins or loses with the same six notes.
export const MOTIF='D5:3 A5:3 B5:2 A5:2 E5:2 F#5:4'
// The steps between its notes, in semitones, with room for major, minor and the older scales.
const STEPS=[[7],[1,2],[-1,-2],[-5],[1,2]]
const shapes=[['as it is',STEPS],['upside down',STEPS.map(s=>s.map(n=>-n))],['backwards',STEPS.toReversed().map(s=>s.map(n=>-n))]]
// Every place in a song where a line plays the motif in some shape. rate is how much longer it takes than one bar.
export function findMotif({lines,bar}){
 const found=[]
 for(const line of lines){
  if(line.drum)continue
  // Notes that sound at once are a chord, not a tune.
  const tune=tonesOf(line).filter((n,i,all)=>all[i-1]?.at!==n.at&&all[i+1]?.at!==n.at)
  for(let i=0;i+5<tune.length;i++)for(const [shape,steps] of shapes)
   if(steps.every((s,k)=>s.includes(tune[i+k+1].pitch-tune[i+k].pitch)))found.push({line:line.id,at:tune[i].at,shape,first:tune[i].pitch,rate:(tune[i+5].at+tune[i+5].len-tune[i].at)/bar})
 }
 return found
}
