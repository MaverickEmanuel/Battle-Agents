import test from 'node:test'
import assert from 'node:assert/strict'
import {STAGES} from '../art/stages/index.js'
import {loudnessOf} from './loudness.js'
import {drawInPieces,drawSong,LUFS,MIX} from './music.js'
import {readSong} from './score.js'
import {SONGS} from './songs/index.js'
import {findMotif,MOTIF} from './songs/motif.js'
import {SR} from './synth.js'

function draw(song){
 const work=drawSong(song)
 let step
 while(!(step=work.next()).done);
 return step.value
}
// What a player hears while the layers are this loud.
function heard({base,lead,heat},at){
 return base.map(c=>{
  const both=new Float32Array(c.length)
  for(let i=0;i<c.length;i++)both[i]=at.base*c[i]+(lead?at.lead*lead[0][i]:0)+(heat?at.heat*heat[0][i]:0)
  return both
 })
}
function peak(c){
 let top=0
 for(const x of c)top=Math.max(top,Math.abs(x))
 return top
}
const near=(a,b,by,what)=>assert(Math.abs(a-b)<=by,`${what}: ${a} is not within ${by} of ${b}`)

test('every place to fight in has a song, and there is one for the boss',()=>{
 for(const id of [...Object.keys(STAGES),'boss'])assert(SONGS[id]?.name,id)
 const names=Object.values(SONGS).map(s=>s.name)
 assert.equal(new Set(names).size,names.length)
})
for(const [id,{name,load}] of Object.entries(SONGS))if(load)test(name+' is a loop that fits the game',async()=>{
 const {default:song}=await load(),{seconds,layers}=draw(song),all=Object.values(layers).flat(),fight=id in STAGES||id==='boss'
 assert(findMotif(readSong(song)).length,'the motif is missing')
 if(fight){
  assert.deepEqual(Object.keys(layers),['base','lead','heat'])
  assert(seconds>=60&&seconds<=90,seconds+' seconds')
 }
 for(const c of all){
  assert.equal(c.length,Math.round(seconds*SR))
  assert(Number.isFinite(peak(c)))
  // From the last sample to the first is a step like any other.
  let step=0
  for(let i=1;i<c.length;i++)step=Math.max(step,Math.abs(c[i]-c[i-1]))
  assert(Math.abs(c[0]-c.at(-1))<step/2,'the loop has a seam')
 }
 assert(all.length*all[0].byteLength<25e6,'more than 25 MB')
 const loud={}
 for(const [state,at] of Object.entries(MIX)){
  const both=heard(layers,at)
  assert(Math.max(...both.map(peak))<.45,state+' leaves no room for the sounds')
  loud[state]=loudnessOf(both).value
 }
 near(loud.attack,LUFS-(song.soft??0),.5,'loudness')
 assert(!(fight&&song.soft),'a soft song in a fight')
 if(fight){
  assert(loud.attack-loud.choosing>2,'an attack changes nothing')
  assert(loud.last>loud.choosing&&loud.last<loud.attack+.1)
 }
})
const short={bpm:240,form:'A',lines:{bass:{play:'bass',layer:'base',low:'E2'},lead:{play:'lead',layer:'lead',echo:.4,wet:.3}},parts:{A:{chords:'Am',bass:'1:16',lead:'.:14 A4:2'}}}
test('a soft song is that many decibels quieter than the others',()=>{
 const loud=s=>loudnessOf(heard(draw(s).layers,MIX.attack)).value
 near(loud(short)-loud({...short,soft:5}),5,.1,'the difference')
})
test('what is still sounding at the end goes on at the start',()=>{
 const {layers:{lead:[c]}}=draw(short),power=(from,to)=>c.subarray(from*c.length,to*c.length).reduce((n,x)=>n+x*x,0)
 assert(power(0,.25)>power(.5,.75)*20,'the echo stops at the seam')
})
test('a page gets time while a song is drawn, and gives the memory',async()=>{
 const given=[]
 let rests=0
 const {layers}=await drawInPieces(short,(channels,length)=>{
  const c=Array.from({length:channels},()=>new Float32Array(length))
  given.push(...c)
  const end=performance.now()+6
  while(performance.now()<end);
  return c
 },async()=>{rests++})
 assert.deepEqual(given.map(c=>c.length),[SR,SR,SR])
 assert(given.every((c,i)=>c===Object.values(layers).flat()[i]&&peak(c)>0))
 assert(rests>=2,rests+' rests')
})
test('the motif is found in another key, in minor, as slides, upside down and backwards, and nowhere else',()=>{
 const tune=(...bars)=>findMotif(readSong({bpm:120,form:'A',lines:{lead:{play:'lead',layer:'base'}},parts:{A:{chords:bars.map(()=>'C').join('|'),lead:bars.join('|')}}})).map(f=>f.shape)
 assert.deepEqual(tune(MOTIF),['as it is'])
 assert.deepEqual(tune('A2:6 E3:6 F3:4','~E3:4 B2:4 C3:8'),['as it is'])
 assert.deepEqual(tune('A5:3 D5:3 C5:2 D5:2 G5:2 F5:4'),['upside down'])
 assert.deepEqual(tune('F#5:3 E5:3 A5:2 B5:2 A5:2 D5:4'),['backwards'])
 assert.deepEqual(tune('D5:3 A5:3 B5:2 A5:2 F#5:2 E5:4'),[])
})
test('loudness is measured the way broadcasters do it',()=>{
 const sine=gain=>Float32Array.from({length:SR*3},(_,i)=>gain*Math.sin(2*Math.PI*997*i/SR)),silence=new Float32Array(SR*3)
 near(loudnessOf([sine(1),silence]).value,-3.01,.1,'a full sine in one ear')
 near(loudnessOf([sine(.1),sine(.1)]).value,-20,.1,'a tenth in both')
 // Half of it silent doesn't make it softer.
 const half=sine(.1);half.fill(0,SR*1.5)
 near(loudnessOf([half]).value,-20,.6,'with a rest')
})
