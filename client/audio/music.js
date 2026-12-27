// Draws a song from its notes: every line with its instrument, echo and room, in up to three layers that play together.
import {voice} from './instruments.js'
import {createMeter} from './loudness.js'
import {LAYERS,readSong} from './score.js'
import {SR} from './synth.js'
// The game plays these two until its player knows the songs.
export {barsOf,renderSong,SONGS} from './old-loops.js'

// How loud each layer is while a player chooses, while attacks fly, and while someone's last agent is nearly out.
export const MIX={choosing:{base:1,lead:.4,heat:0},attack:{base:1,lead:1,heat:1},last:{base:1,lead:.7,heat:1}}
// Every song is this loud with all its layers.
export const LUFS=-30
// Samples to draw before a page gets time for other things: well under a millisecond here, a few on an old phone.
const SLICE=12000
const hertz=n=>440*2**((n-69)/12)

// make gives the memory to draw in, so that a page can hand out audio buffers and no song is ever there twice.
export function*drawSong(song,make=(channels,length)=>Array.from({length:channels},()=>new Float32Array(length))){
 const s=readSong(song),length=Math.round(s.seconds*SR),layers={},drawn=new Map(),wet=new Float32Array(length)
 const place=at=>Math.round(s.time(at)*SR)
 const kicks=s.lines.filter(l=>l.play==='kick'&&l.layer==='base').flatMap(l=>l.notes.map(n=>place(n.at)))
 // Short notes come back many times, so they are drawn once.
 function soundOf({play,sound:patch,drum,gate=patch.gate},note,side){
  if(drum)return drawn.get(play)
  const from=s.time(note.at),seconds=(s.time(note.at+note.len)-from)*gate
  const path=note.path.map(([x,n])=>[s.time(note.at+x)-from,hertz(n)]),key=[play,side,seconds.toFixed(4),path].join()
  if(drawn.has(key))return drawn.get(key)
  const sound=voice(patch,path,seconds,side)
  if(seconds<.5)drawn.set(key,sound.slice())
  return sound
 }
 for(const {play,sound,drum} of s.lines)if(drum&&!drawn.has(play))drawn.set(play,yield*sound())
 let work=0
 for(const layer of LAYERS){
  const lines=s.lines.filter(l=>l.layer===layer)
  if(!lines.length)continue
  const out=layers[layer]=make(layer==='base'?2:1,length)
  wet.fill(0)
  for(const line of lines){
   const {v=1,pan=0,echo=0,wet:send=0,duck=0}=line,wide=out.length>1&&line.sound.wide
   for(const note of line.notes)for(const [side,to] of wide?[[0,-wide],[1,wide]]:[[0,pan]]){
    let sound=soundOf(line,note,side)
    const at=place(note.at)
    if(duck)sound=ducked(sound,at,kicks,duck,length)
    lay(out,wet,sound,at,v*note.v,to,send)
    // The echo comes back three times, from both sides, and darker every time.
    for(let k=1;echo&&k<=3;k++)lay(out,wet,sound,at+Math.round(k*(song.echo??3)*s.step*SR),v*note.v*echo**k,k%2?.6:-.6,send,.62-.12*k)
    if((work+=sound.length*(echo?3:1.5))>SLICE){work=0;yield}
   }
  }
  yield*room(out,wet,song.room??1.1)
 }
 yield*even(layers,length)
 return {seconds:s.seconds,layers}
}
// The same for a page that has other things to do: after every few milliseconds of work it waits for rest().
export async function drawInPieces(song,make,rest){
 const work=drawSong(song,make)
 let from=performance.now(),step
 while(!(step=work.next()).done)if(performance.now()-from>5){
  await rest()
  from=performance.now()
 }
 return step.value
}
// Adds a sound to a layer and to what goes into the room. What is longer than the song goes on at its start.
function lay(out,wet,sound,at,gain,pan,send,dark=1){
 const n=wet.length,[l,r]=out,a=r?gain*Math.sqrt(1-pan):gain,b=gain*Math.sqrt(1+pan),c=gain*send
 let i=at%n,x=0
 for(let j=0;j<sound.length;){
  const run=Math.min(sound.length-j,n-i)
  for(const end=j+run;j<end;j++,i++){
   x+=(sound[j]-x)*dark
   l[i]+=x*a
   if(r)r[i]+=x*b
   wet[i]+=x*c
  }
  i=0
 }
}
// Lets the kick through: a line gets out of its way for a moment.
let spare=new Float32Array(SR*4)
function ducked(sound,at,kicks,depth,n){
 if(spare.length<sound.length)spare=new Float32Array(sound.length+SR)
 const out=spare.subarray(0,sound.length),long=SR*.17
 out.set(sound)
 for(const kick of kicks)for(const from of [kick-at,kick-at+n])if(from>-long&&from<sound.length){
  for(let i=Math.max(0,from),end=Math.min(sound.length,from+long);i<end;i++)out[i]*=1-depth*(1-(i-from)/long)**1.5
 }
 return out
}
// A room: four delays that feed each other and lose their highs, the way walls do.
function*room(out,wet,seconds){
 const n=wet.length,[l,r]=out,times=[691,887,1103,1321],lines=times.map(t=>new Float32Array(t))
 const keep=times.map(t=>10**(-3*t/SR/seconds)/2),dull=[0,0,0,0],at=[0,0,0,0],early=new Float32Array(307)
 let low=0,e=0
 // The end of the song first, because its last notes are still in the room when it starts again.
 for(let i=-Math.min(n,Math.round(seconds*SR));i<n;i++){
  const x=wet[i<0?i+n:i]
  low+=(x-low)*.05
  const was=early[e],into=x-low+was*.6
  early[e]=into;if(++e===early.length)e=0
  const y=was-into*.6
  for(let k=0;k<4;k++)dull[k]+=(lines[k][at[k]]-dull[k])*.58
  const [a,b,c,d]=dull
  lines[0][at[0]]=y+(a+b+c+d)*keep[0]
  lines[1][at[1]]=y+(a-b+c-d)*keep[1]
  lines[2][at[2]]=y+(a+b-c-d)*keep[2]
  lines[3][at[3]]=y+(a-b-c+d)*keep[3]
  for(let k=0;k<4;k++)if(++at[k]===times[k])at[k]=0
  if(i>=0){
   if(r){l[i]+=(a+c)*.7;r[i]+=(b+d)*.7}else l[i]+=(a+b+c+d)*.5
  }
  if(!(i%SLICE))yield
 }
}
// Makes the song as loud as every other one, and rounds off the few peaks that stick out.
function*even({base=[],lead=[],heat=[]},n){
 const meter=createMeter(),all=[...base,...lead,...heat],[l,r]=base,parts=[...lead,...heat]
 for(let i=0;i<n;i++){
  let x=0
  for(const p of parts)x+=p[i]
  meter.add(l[i]+x,r[i]+x)
  if(!(i%SLICE))yield
 }
 const gain=10**((LUFS-meter.value)/20)
 for(const c of all)for(let i=0;i<n;i++){
  c[i]=.5*Math.tanh(c[i]*gain*2)
  if(!(i%SLICE))yield
 }
}
