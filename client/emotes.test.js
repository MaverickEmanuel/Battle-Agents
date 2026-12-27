import test from 'node:test'
import assert from 'node:assert/strict'
import {heardIn,spotFor} from './emotes.js'

const ROOM={left:6,top:6,right:206,bottom:156},BUBBLE=[80,60]
const at=(x,y,blocks=[])=>spotFor(BUBBLE,{x,y},ROOM,blocks)
test('a bubble stands where it wants to, or at the nearest edge',()=>{
 assert.deepEqual(at(50,30),{x:50,y:30})
 assert.deepEqual(at(-20,-90),{x:6,y:6})
 assert.deepEqual(at(400,300),{x:126,y:96})
})
test('a bubble goes the shortest way around what a player needs to see',()=>{
 const card={left:40,top:0,right:140,bottom:50}
 assert.deepEqual(at(50,30,[card]),{x:50,y:55})
 // Below it is something else now, so it goes to the side, as far as there is room.
 assert.deepEqual(at(50,30,[{...card,right:90},{left:40,top:80,right:90,bottom:110}]),{x:95,y:30})
})
test('a bubble that fits nowhere has no spot, also in a room smaller than itself',()=>{
 assert.equal(at(50,30,[{left:0,top:60,right:206,bottom:100}]),null)
 assert.equal(spotFor(BUBBLE,{x:0,y:0},{left:0,top:100,right:200,bottom:150},[]),null)
})

const fight={code:'A1B2C3',p:[{},{}]}
test('a page hears an emote of the fight it shows',()=>{
 assert.equal(heardIn('{"code":"A1B2C3","emote":"laugh"}',fight),'laugh')
 assert.equal(heardIn('{"code":"A1B2C3","emote":"gg"}',fight),'gg')
})
test('a page ignores another fight, a fight without an opponent, and anything that is not one of the emotes',()=>{
 const laugh='{"code":"A1B2C3","emote":"laugh"}'
 for(const g of [null,undefined,{...fight,code:'D4E5F6'},{...fight,p:[{}]}])assert.equal(heardIn(laugh,g),null)
 for(const emote of ['"<img src=x>"','"toString"','"__proto__"','["laugh"]','7','null'])assert.equal(heardIn('{"code":"A1B2C3","emote":'+emote+'}',fight),null,emote)
 for(const text of ['','laugh','null','{}'])assert.equal(heardIn(text,fight),null,text)
})
