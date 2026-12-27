import test from 'node:test'
import assert from 'node:assert/strict'
import {drawEmote,LENGTH,SIZE} from './emotes.js'

const FACES=['laugh','cry','rage','love','cool','shock','sleep','think','like','party'],[W,H]=SIZE
// A canvas with something else on it, which must be gone afterwards.
const OLD=0xff123456
function paint(id,ms){
 const canvas=new Uint32Array(W*H).fill(OLD)
 drawEmote({
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  putImageData({width,data},x,y){new Uint32Array(data.buffer).forEach((v,i)=>{canvas[(y+(i/width|0))*W+x+i%width]=v})}
 },id,ms)
 return canvas
}
// These start with something that happens once, like the sunglasses that fall into place.
const ONCE=['cry','rage','cool','shock','like']
const changed=(a,b)=>a.reduce((n,v,i)=>n+(v!==b[i]),0)
const moments=id=>Array.from({length:LENGTH[id]/10},(_,i)=>paint(id,i*10))
const hex=v=>[v,v>>8,v>>16].map(n=>(n&255).toString(16).padStart(2,'0')).join('')

test('every face of the set can be drawn',()=>assert.deepEqual(Object.keys(LENGTH),FACES))
for(const id of FACES)test(id+' always shows a whole bee, moves, and starts over without a jump',()=>{
 const all=moments(id),jumps=all.slice(1).map((p,i)=>changed(all[i],p))
 for(const [i,p] of all.entries()){
  assert.equal(p.indexOf(OLD),-1,'the old picture shows at '+i*10)
  const filled=p.filter(v=>v>>>24===255).length
  assert.equal(filled+p.filter(v=>v===0).length,W*H,'half see-through at '+i*10)
  assert(filled>W*H*.4&&filled<W*H*.9,filled+' pixels at '+i*10)
  // Yellow, red and white belong to parts with an outline. On the edge they would be cut off.
  p.forEach((v,k)=>{if(k<W||k>=W*(H-1)||k%W===0||k%W===W-1)assert(!v||!['ffda53','fff3b0','f04a43','b3243a','ff5f3a','ffffff'].includes(hex(v)),'cut off at '+i*10+' in column '+k%W+', row '+(k/W|0))})
 }
 const different=new Set(all.map(String)).size
 assert(different>=6&&different<=16,different+' moments')
 assert(jumps.slice(0,15).some(n=>n>0),'stands still at first')
 assert(changed(all.at(-1),paint(id,LENGTH[id]))<=Math.max(...jumps),'jumps when it starts over')
 assert.deepEqual(paint(id,-9),all[0],'draws something else for a clock that is a little behind')
 assert.deepEqual(paint(id,30),all[3],'remembers something between two pictures')
 const later=Array.from({length:LENGTH[id]/10},(_,i)=>String(paint(id,LENGTH[id]*5+i*10)))
 assert(later.every(p=>all.some(q=>String(q)===p))&&new Set(later).size>=6,'something else after a while')
 assert.equal(later.includes(String(all[0])),!ONCE.includes(id),'its first moment comes back')
})
test('the still pictures of any two faces are far apart',()=>{
 const stills=FACES.map(id=>paint(id,null))
 stills.forEach((a,i)=>stills.slice(i+1).forEach((b,k)=>assert(changed(a,b)>W*H*.25,FACES[i]+' and '+FACES[i+1+k]+' differ by '+changed(a,b))))
})
