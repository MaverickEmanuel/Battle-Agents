// Reads a song as it is written and gives its notes, or an error that says where the mistake is.
// How to write one is in docs/architecture.md.
import {KIT,PATCHES} from './instruments.js'
export const LAYERS=['base','lead','heat']
const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11}
// Root, third, fifth and seventh, and then what lies above them.
const CHORDS={'':[0,4,7],m:[0,3,7],6:[0,4,7,9],m6:[0,3,7,9],7:[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],9:[0,4,7,10,14],m9:[0,3,7,10,14],maj9:[0,4,7,11,14],
 add9:[0,4,7,14],madd9:[0,3,7,14],5:[0,7,7],sus2:[0,2,7],sus4:[0,5,7],'7sus4':[0,5,7,10],'7b9':[0,4,7,10,13],dim:[0,3,6],dim7:[0,3,6,9],m7b5:[0,3,6,10],aug:[0,4,8]}
const HITS={'.':0,o:.5,x:1,X:1.4,r:.75}
const pitchClass=s=>(SEMI[s[0]]+(s[1]==='#')-(s[1]==='b')+12)%12
export const midi=s=>SEMI[s[0]]+(s[1]==='#')-(s[1]==='b')+12*(+s.at(-1)+1)
export const noteName=n=>['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'][n%12]+(Math.floor(n/12)-1)
// The same notes that many half tones higher, for a part that comes back in another key.
export const transpose=(text,by)=>text.replace(/[A-G][#b]?\d/g,n=>noteName(midi(n)+by))
// The lowest note of this kind that isn't below another one.
const above=(low,pc)=>low+((pc-low)%12+12)%12
// The bars of a line. *3 behind one plays it three times.
const barsOf=text=>text.split(/[|\n]/).map(s=>s.trim()).filter(Boolean).flatMap(s=>{
 const [,bar,times]=/^(.*?)\s*\*(\d+)$/.exec(s)??[0,s,1]
 return Array(+times).fill(bar)
})

function chord(name){
 const [,root,kind,bass]=/^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(name)??[]
 if(!CHORDS[kind])throw Error('unknown chord '+name)
 return {name,tones:CHORDS[kind].map(n=>(pitchClass(root)+n)%12),bass:pitchClass(bass??root)}
}
// 1 is the bass note, 3, 5 and 7 are the chord's notes above it, and 8, 10, 12 and 14 the same an octave higher.
function degree({tones,bass},n,low){
 const root=above(low,bass),octave=Math.floor((n-1)/7)*12,step=(n-1)%7
 if(step%2)throw Error('unknown note '+n)
 return octave+(step?above(root+1,tones[step/2]??bass):root)
}
// One bar of note:length. The notes go to add, and hold makes the last ones longer.
function readBar(text,at,chordAt,low,{add,hold,slide}){
 let x=0
 for(const token of text.split(/\s+/)){
  const [,name,mark,a,b=1]=/^([^:!?]+)([!?]?):(\d+)(?:\/(\d+))?$/.exec(token)??[]
  if(!name)throw Error('cannot read '+token)
  const len=a/b,here=()=>chordAt(at+x)
  const pitch=s=>{
   if(/^[A-G][#b]?\d$/.test(s))return midi(s)
   if(/^\d+$/.test(s))return degree(here(),+s,low)
   throw Error('unknown note '+s)
  }
  if(name==='_')hold(at+x,len)
  else if(name[0]==='~')slide(at+x,len,pitch(name.slice(1)))
  else if(name!=='.')add(at+x,len,name==='c'?[...new Set(here().tones.map(pc=>above(low,pc)))].sort((p,q)=>p-q):[pitch(name)],{'!':1.25,'?':.6}[mark]??1)
  x+=len
 }
 return x
}
function readHits(text,at,add){
 const marks=text.replace(/\s/g,'')
 for(const [i,c] of [...marks].entries()){
  if(!(c in HITS))throw Error('unknown hit '+c)
  if(c!=='.')add(at+i,HITS[c])
  if(c==='r')add(at+i+.5,HITS[c])
 }
 return marks.length
}
export function readSong(song){
 const {bpm,beat=4,bar=16,swing=0,form,parts,lines}=song,step=60/bpm/beat
 const wrong=(where,why)=>{throw Error([...where,why].join(', '))}
 const chords=[],marks=[],out={},band={...PATCHES,...KIT,...song.band}
 for(const [id,line] of Object.entries(lines)){
  const sound=band[line.play]
  if(!sound)wrong([id],'unknown instrument '+line.play)
  if(!LAYERS.includes(line.layer))wrong([id],'unknown layer '+line.layer)
  if(line.pan&&line.layer!=='base')wrong([id],'only the base is in stereo')
  out[id]={id,...line,sound,drum:typeof sound==='function',notes:[]}
 }
 let at=0
 for(const name of form.split(' ')){
  const part=parts[name]
  if(!part)wrong([name],'there is no such part')
  marks.push({name,at})
  const bars=barsOf(part.chords)
  bars.forEach((text,i)=>{
   const names=text.split(/\s+/)
   names.forEach((c,k)=>{try{chords.push({at:at+(i+k/names.length)*bar,len:bar/names.length,...chord(c)})}catch(e){wrong([name,'chords','bar '+(i+1)],e.message)}})
  })
  const chordAt=x=>chords.findLast(c=>c.at<=x+1e-6)
  for(const [id,text] of Object.entries(part)){
   if(id==='chords')continue
   if(!out[id])wrong([name],'there is no line '+id)
   const {drum,notes,low='C3'}=out[id],own=barsOf(text)
   // The last word stop: nothing more in this part. Other lines start over until the part is full.
   if(own.at(-1)==='stop')own.splice(-1,1,...Array(Math.max(0,bars.length-own.length+1)).fill('rest'))
   if(bars.length%own.length)wrong([name,id],own.length+' bars do not fit into '+bars.length)
   let last=[]
   const to={
    add(at,len,pitches,v){last=pitches.map(n=>({at,len,v,path:[[0,n]]}));notes.push(...last)},
    hold(x,len){
     if(!last.length||Math.abs(last[0].at+last[0].len-x)>1e-6)throw Error('nothing to hold')
     for(const n of last)n.len+=len
    },
    slide(x,len,n){to.hold(x,len);last[0].path.push([x-last[0].at,n])}
   }
   bars.forEach((_,i)=>{
    const text=own[i%own.length],from=at+i*bar
    if(text==='rest')return
    let steps
    try{steps=drum?readHits(text,from,(at,v)=>notes.push({at,v,len:1})):readBar(text,from,chordAt,midi(low),to)}catch(e){wrong([name,id,'bar '+(i+1)],e.message)}
    if(Math.abs(steps-bar)>1e-6)wrong([name,id,'bar '+(i+1)],steps+' steps instead of '+bar)
   })
  }
  at+=bars.length*bar
 }
 for(const id in out)if(!out[id].notes.length)wrong([id],'never plays')
 if(!Object.values(out).some(l=>l.layer==='base'))wrong([],'there is no base')
 // Swing plays every second step late.
 const time=x=>(x+(x%2===1?swing:0))*step
 return {bpm,beat,bar,steps:at,bars:at/bar,seconds:at*step,step,time,chords,parts:marks,lines:Object.values(out)}
}
// A line as single tones: a slide is a tone of its own here.
export const tonesOf=({notes})=>notes.flatMap(n=>n.path.map(([x,pitch],i)=>({at:n.at+x,len:(n.path[i+1]?.[0]??n.len)-x,pitch})))
