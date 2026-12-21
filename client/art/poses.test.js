import test from 'node:test'
import assert from 'node:assert/strict'
import {sprite} from './sprites.js'
import {paint,phaseAt,poseTimes,poses} from '../fx/choreography.js'
test('all casts wind up, release and return to the idle sprite',()=>{
 assert.deepEqual(poseTimes.map(phaseAt),poses)
 for(let id=0;id<8;id++)for(let m=0;m<3;m++){
  const frames=poses.map(phase=>sprite(id,phase,m))
  assert.equal(frames.at(-1),sprite(id))
  assert(new Set(frames).size>=5)
  for(const frame of frames){
   assert(!/NaN|undefined|Infinity/.test(frame))
   const coords=[...frame.matchAll(/M(-?\d+) (-?\d+)h/g)]
   assert(coords.length>200)
   for(const [,x,y] of coords)assert(+x>=-22&&+x<67&&+y>=-20&&+y<55)
  }
 }
})
test('left and right casts draw finite frames with balanced canvas state',()=>{
 let depth=0
 function finite(...args){if(!args.every(Number.isFinite))throw Error('Nonfinite drawing coordinates')}
 const c={save(){depth++},restore(){depth--},translate:finite,scale:finite,fillRect:finite,globalAlpha:1}
 for(let id=0;id<8;id++)for(let m=0;m<3;m++)for(let side=0;side<2;side++)for(let n=0;n<=100;n++){
  paint(c,id,m,n/100,side)
  assert.equal(depth,0)
 }
})
