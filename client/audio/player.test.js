import test from 'node:test'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
import {createPlayer} from './player.js'

const turn=async()=>{for(let i=0;i<9;i++)await null}
// A player with a browser that only takes notes. A song is drawn when the test says so.
function setUp(t){
 t.mock.timers.enable({apis:['setTimeout']})
 const drawing=new Map(),voices=[]
 const player=createPlayer({
  gone:2000,
  draw:(id,wanted)=>new Promise((resolve,reject)=>{
   drawing.set(id,{wanted,fail:()=>reject(Error('no sound')),done:()=>{drawing.delete(id);resolve(id)}})
  }),
  play(id,{from,mood}){
   const v={id,from,mood,up:true,at:0,place:()=>v.at,mix(m){v.mood=m},fade(up){v.up=up},stop(){voices.splice(voices.indexOf(v),1)}}
   voices.push(v)
   return v
  }
 })
 return {
  player,voices,drawing,
  // Which songs are being drawn, for somebody who still wants them.
  drawn:()=>[...drawing].filter(([,d])=>d.wanted()).map(([id])=>id),
  // What sounds: a song that fades out is in brackets.
  heard:()=>voices.map(v=>v.up?v.id+' '+v.mood:'('+v.id+')'),
  async finish(id){drawing.get(id).done();await turn()},
  async fail(id){drawing.get(id).fail();await turn()},
  async wait(ms){t.mock.timers.tick(ms);await turn()}
 }
}
const page=(song,next=null)=>({song,mood:'choosing',next})

test('a song is drawn before the first press, and starts with it',async t=>{
 const {player,heard,drawn,finish}=setUp(t)
 player.set(page('title'))
 assert.deepEqual([drawn(),heard()],[['title'],[]])
 await finish('title')
 assert.deepEqual(heard(),[])
 player.set({heard:true})
 assert.deepEqual(heard(),['title choosing'])
})
test('the same song goes on, and only its mood changes',async t=>{
 const {player,voices,heard,finish}=setUp(t)
 player.set({...page('neon'),heard:true})
 await finish('neon')
 const [voice]=voices
 player.set({song:'neon',mood:'attack',next:null})
 player.set({song:'neon',mood:'attack',next:null})
 assert.deepEqual(heard(),['neon attack'])
 assert.equal(voices[0],voice)
})
test('the old song plays on until the new one is drawn, and then fades out',async t=>{
 const {player,heard,drawn,finish,wait}=setUp(t)
 player.set({...page('title'),heard:true})
 await finish('title')
 player.set(page('neon'))
 assert.deepEqual([heard(),drawn()],[['title choosing'],['neon']])
 await finish('neon')
 assert.deepEqual(heard(),['(title)','neon choosing'])
 await wait(1999)
 assert.deepEqual(heard(),['(title)','neon choosing'])
 await wait(1)
 assert.deepEqual(heard(),['neon choosing'])
})
test('a song that comes back goes on where it was, without being drawn again',async t=>{
 const {player,voices,heard,drawn,finish,wait}=setUp(t)
 player.set({...page('title'),heard:true})
 await finish('title')
 voices[0].at=12
 player.set(page('neon'))
 await finish('neon')
 await wait(2000)
 player.set(page('title'))
 assert.deepEqual([heard(),drawn()],[['(neon)','title choosing'],[]])
 assert.equal(voices[1].from,12)
 // Before it has faded, it is only turned up again, and the end of its fade is forgotten.
 const [neon]=voices
 player.set(page('neon'))
 assert.deepEqual(heard(),['neon choosing','(title)'])
 await wait(5000)
 assert.deepEqual([heard(),voices[0]===neon],[['neon choosing'],true])
})
test('a new fight starts its song from the top, and the same one goes on',async t=>{
 const {player,voices,heard,finish,wait}=setUp(t),fight=code=>({...page('neon'),fight:code})
 player.set({...page('title'),fight:null,heard:true})
 await finish('title')
 player.set(fight('A'))
 await finish('neon')
 await wait(2000)
 voices[0].at=20
 player.set({...page('title'),fight:null})
 await wait(2000)
 player.set(fight('A'))
 await wait(2000)
 const [voice]=voices
 assert.equal(voice.from,20)
 voice.at=35
 // Another fight in the same place, right after this one.
 player.set(fight('B'))
 assert.deepEqual([heard(),voices[0]===voice],[['neon choosing'],true])
 player.set({...page('title'),fight:null})
 await wait(2000)
 player.set(fight('C'))
 assert.equal(voices.find(v=>v.id==='neon').from,0)
})
test('drawing stops for a song that is no longer wanted, and nobody waits for it when it arrives late',async t=>{
 const {player,heard,drawn,drawing,finish}=setUp(t)
 player.set({...page('title'),heard:true})
 await finish('title')
 player.set(page('neon'))
 const late=drawing.get('neon')
 player.set(page('title'))
 assert.deepEqual([drawn(),late.wanted()],[[],false])
 late.done();await turn()
 assert.deepEqual(heard(),['title choosing'])
 // It isn't kept either, and it doesn't get in the way of the next one.
 player.set(page('neon'))
 const later=drawing.get('neon')
 player.set(page('forge'))
 later.done();await turn()
 assert.deepEqual([heard(),drawn()],[['title choosing'],['forge']])
 await finish('forge')
 assert.deepEqual(heard(),['(title)','forge choosing'])
})
test('a song that arrives late does not start the wanted one again',async t=>{
 const {player,drawing}=setUp(t)
 player.set(page('title'))
 const late=drawing.get('title')
 player.set(page('neon'))
 const neon=drawing.get('neon')
 late.done();await turn()
 assert.equal(drawing.get('neon'),neon)
})
test('there are never more than two songs in memory',async t=>{
 const {player,heard,drawn,finish,wait}=setUp(t)
 player.set({...page('title'),heard:true})
 await finish('title')
 player.set(page('neon'))
 await finish('neon')
 // The title is still fading out, so there is no room yet.
 player.set(page('forge'))
 assert.deepEqual([heard(),drawn()],[['(title)','neon choosing'],[]])
 await wait(2000)
 assert.deepEqual([heard(),drawn()],[['neon choosing'],['forge']])
 await finish('forge')
 await wait(2000)
 player.set(page('title'))
 assert.deepEqual(drawn(),['title'],'the title had to go')
})
test('the song of the next fight is drawn ahead, after the one that is wanted now',async t=>{
 const {player,heard,drawn,finish}=setUp(t)
 player.set({...page('title','forge'),heard:true})
 assert.deepEqual(drawn(),['title'])
 await finish('title')
 assert.deepEqual(drawn(),['forge'])
 player.set(page('forge'))
 assert.deepEqual([drawn(),heard()],[['forge'],['title choosing']],'it goes on being drawn')
 await finish('forge')
 assert.deepEqual(heard(),['(title)','forge choosing'])
})
test('a hidden page is quiet, and goes on at the same place',async t=>{
 const {player,voices,heard,finish,wait}=setUp(t)
 player.set({...page('title'),heard:true})
 await finish('title')
 voices[0].at=31
 player.set({heard:false})
 assert.deepEqual(heard(),['(title)'])
 await wait(2000)
 assert.deepEqual(heard(),[])
 player.set({heard:true})
 assert.deepEqual([heard(),voices[0].from],[['title choosing'],31])
})
test('switched off, it is quiet and draws nothing. Switched on, it is back at once',async t=>{
 const {player,heard,drawn,finish,wait}=setUp(t)
 player.set({...page('title','neon'),heard:true})
 await finish('title')
 player.set({on:false})
 assert.deepEqual([heard(),drawn()],[['(title)'],[]])
 await wait(2000)
 assert.deepEqual(heard(),[])
 player.set({on:true})
 assert.deepEqual([heard(),drawn()],[['title choosing'],['neon']])
 // A song that would not come back is dropped.
 player.set({on:false})
 await wait(2000)
 player.set(page('neon'))
 player.set({on:true})
 assert.deepEqual([heard(),drawn()],[[],['neon']])
})
test('a song that can not be drawn leaves the old one playing, and gets another try later',async t=>{
 t.mock.method(console,'warn',()=>{})
 const {player,heard,drawn,finish,fail}=setUp(t)
 player.set({...page('title'),heard:true})
 await finish('title')
 player.set(page('neon'))
 await fail('neon')
 player.set({...page('neon'),mood:'attack'})
 assert.deepEqual([heard(),drawn()],[['title attack'],[]])
 player.set(page('title'))
 player.set(page('neon'))
 assert.deepEqual(drawn(),['neon'])
})
test('when neither the song nor the next one can be drawn, each gets one try',async t=>{
 t.mock.method(console,'warn',()=>{})
 let tries=0
 const player=createPlayer({gone:2000,play:()=>null,async draw(){if(++tries<99)throw Error('no sound')}})
 player.set({...page('search','neon'),heard:true});await wait(20)
 assert.equal(tries,2)
 player.set({...page('search','neon'),mood:'attack'});await wait(20)
 assert.equal(tries,2)
 player.set(page('neon'));await wait(20)
 assert.equal(tries,3)
 player.set({on:false});player.set({on:true});player.set({on:true});await wait(20)
 assert.equal(tries,4)
})
test('without any sound the game goes on',async t=>{
 t.mock.timers.enable({apis:['setTimeout']})
 const player=createPlayer({gone:2000,draw:async id=>id,play:()=>null})
 player.set({...page('title'),heard:true});await turn()
 for(const change of [page('neon'),{heard:false},{heard:true},{on:false},{on:true}]){player.set(change);await turn()}
 t.mock.timers.tick(5000)
})
