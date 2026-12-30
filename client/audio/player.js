// Keeps the right song going: has it drawn when it is wanted, and lets it take over from the one before.
// No page and no sound in here, so tests run it in Node. What it is given:
// draw(id,wanted): resolves to the drawn song. It may stop as soon as wanted() says no.
// play(drawn,{from,mood}): starts one at a second and lets it rise. Returns {place(),mix(mood),fade(up),stop()}.
// gone: how many ms a song takes to fade away.
export function createPlayer({draw,play,gone}){
 // on: the player wants music. heard: the browser lets it out, and the page is in front.
 const want={on:true,heard:false,song:null,mood:'choosing',fight:null,next:null}
 // The songs in memory, never more than two: {id,drawn,from,fight,voice,leaving}. from: the second to go on at. fight: the last one it
 // played in. leaving: the timer of its fade.
 const shelf=new Map()
 // current: the last one that could play, and it goes on until the wanted one is drawn. job: the one being drawn.
 // broken: the ones that could not be drawn. They get another try once a different song is wanted, or the music is switched on again.
 const broken=new Set()
 let current=null,job=null
 function enter(s){
  if(!s.voice)s.voice=play(s.drawn,{from:s.from,mood:want.mood})
  else if(s.leaving){clearTimeout(s.leaving);s.leaving=null;s.voice.fade(true)}
 }
 function leave(s){
  if(!s.voice||s.leaving)return
  s.from=s.voice.place();s.voice.fade(false)
  s.leaving=setTimeout(()=>{s.voice.stop();s.voice=s.leaving=null;settle()},gone)
 }
 function forget(s){
  shelf.delete(s.id)
  if(s===current)current=null
  if(s===job)job=null
 }
 // Brings what is playing and what is in memory in line with what is wanted. Doing it twice changes nothing.
 function settle(){
  const {on,song,next,mood,fight}=want,sounds=on&&want.heard
  if(shelf.get(song)?.drawn){
   current=shelf.get(song)
   // A new fight starts its song from the top, unless it is still playing. Anywhere else a song goes on.
   if(fight&&current.fight!==fight){current.fight=fight;if(!current.voice)current.from=0}
  }
  for(const s of shelf.values())if(!sounds||s!==current)leave(s)
  if(sounds&&current)enter(current)
  current?.voice?.mix(mood)
  const need=on?[song,next].find(id=>id&&!broken.has(id)&&!shelf.get(id)?.drawn):null
  if(job&&job.id!==need)forget(job)
  const spare=[...shelf.values()].filter(s=>!s.voice&&s!==job&&s!==(on?current:shelf.get(song)))
  if(need||!on)spare.forEach(forget)
  // The one before may still be fading. Its timer comes back here.
  if(need&&!job&&shelf.size<2)start(need)
 }
 async function start(id){
  const mine=job={id,drawn:null,from:0,fight:null,voice:null,leaving:null},wanted=()=>job===mine
  shelf.set(id,mine)
  try{
   const drawn=await draw(id,wanted)
   if(!wanted())return
   mine.drawn=drawn;job=null
  }catch(error){
   if(!wanted())return
   console.warn('Could not draw the song.',error)
   forget(mine);broken.add(id)
  }
  settle()
 }
 return {
  set(change){
   if((change.song??want.song)!==want.song||change.on&&!want.on)broken.clear()
   Object.assign(want,change)
   settle()
  }
 }
}
