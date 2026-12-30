import test from 'node:test'
import assert from 'node:assert/strict'
import {KIT,PATCHES,voice} from './instruments.js'
import {SR} from './synth.js'

const hertz=n=>440*2**((n-69)/12),peak=c=>c.reduce((n,x)=>Math.max(n,Math.abs(x)),0)
// How much of one frequency is in a sound.
function power(c,hz){
 let a=0,b=0
 c.forEach((x,i)=>{const w=x*(1-Math.cos(2*Math.PI*i/c.length));a+=w*Math.cos(2*Math.PI*hz*i/SR);b+=w*Math.sin(2*Math.PI*hz*i/SR)})
 return a*a+b*b
}
test('every instrument plays the note that is written, without a click',()=>{
 for(const [id,patch] of Object.entries(PATCHES))for(const note of [45,69]){
  const c=voice({...patch,vib:undefined},[[0,hertz(note)]],.6).slice()
  for(const wrong of [-1,1])assert(power(c,hertz(note))>power(c,hertz(note+wrong))*20,id+' is out of tune at '+note)
  assert(peak(c)>.4&&peak(c)<2,id+' '+peak(c))
  assert(Math.abs(c[0])<.1&&Math.abs(c.at(-1))<.01,id+' clicks')
 }
})
test('a slide arrives at its note',()=>{
 const c=voice(PATCHES.lead,[[0,hertz(69)],[.2,hertz(76)]],.6),end=c.subarray(SR*.35,SR*.55)
 assert(power(end,hertz(76))>power(end,hertz(69))*50)
})
test('every drum is audible, and drawn stroke by stroke',()=>{
 for(const [id,draw] of Object.entries(KIT)){
  const work=draw()
  assert.equal(work.next().done,false)
  let step
  while(!(step=work.next()).done);
  assert(peak(step.value)>.15&&peak(step.value)<1.5,id+' '+peak(step.value))
 }
})
