import test from 'node:test'
import assert from 'node:assert/strict'
import {stereo,rate} from './cues.js'
test('elemental attacks have independent endings and enough headroom for a duel',()=>{
 const tails=[]
 for(let id=0;id<8;id++)for(const power of [false,true]){
  const [l,r]=stereo(id,power)
  for(const ch of [l,r]){
   assert(ch.every(v=>Number.isFinite(v)&&Math.abs(v)<.321))
   const rms=Math.sqrt(ch.reduce((n,x)=>n+x*x,0)/ch.length)
   assert(rms>.009&&rms<.1)
  }
  assert.notDeepEqual(l,r)
  const tail=l.slice(rate*.26,rate*.52)
  const dot=(x,y)=>x.reduce((n,v,j)=>n+v*y[j],0)
  for(const a of tails)assert(Math.abs(dot(a,tail))/Math.sqrt(dot(a,a)*dot(tail,tail))<.8)
  tails.push(tail)
 }
})
