import test from 'node:test'
import assert from 'node:assert/strict'
import {KINDS,renderElement} from './element-audio.js'
import {SR} from './synth.js'
import {TYPES} from '../../shared/matchups.js'

const energy=ch=>ch.reduce((n,v)=>n+v*v,0)
test('every element attack is audible, clean, and leaves room for others on top',()=>{
 for(const type of TYPES)for(const kind of KINDS)for(const ch of renderElement(type,kind)){
  const peak=ch.reduce((n,v)=>Math.max(n,Math.abs(v)),0),name=type+' '+kind
  assert(ch.every(Number.isFinite),name)
  assert(peak>.04&&peak<.45,name+' '+peak)
  assert(Math.abs(ch.at(-1))<.001,name+' ends with a click')
 }
})
test('quick attacks are mostly over before they land',()=>{
 for(const type of TYPES){
  const [l]=renderElement(type,'quick')
  assert(energy(l.subarray(0,SR*.25))/energy(l)>.75,type)
 }
})
test('no two elements share a sound',()=>{
 for(const kind of KINDS){
  const made=TYPES.map(type=>renderElement(type,kind)[0])
  made.forEach((a,i)=>made.slice(i+1).forEach((b,j)=>{
   const dot=a.reduce((n,v,k)=>n+v*(b[k]||0),0)
   assert(Math.abs(dot)/Math.sqrt(energy(a)*energy(b))<.5,TYPES[i]+' and '+TYPES[i+1+j]+' '+kind)
  }))
 }
})
