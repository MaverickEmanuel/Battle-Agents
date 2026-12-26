import test from 'node:test'
import assert from 'node:assert/strict'

const element=()=>({hidden:false,offsetWidth:0,after(){},setAttribute(){},getContext:()=>({putImageData(){}})})
Object.assign(globalThis,{document:{createElement:element},matchMedia:()=>({matches:false}),ImageData:class{},requestAnimationFrame(){}})
const {createStage}=await import('./stage.js')

test('the valley comes back when a fight ends, also while the next place is still loading',async()=>{
 const calls=[],show=createStage({clientWidth:400,querySelector:element,append(){}},{onPlace:on=>calls.push(on)})
 await show('A1B2C3')
 assert.deepEqual(calls,[true])
 const loading=show('D4E5F6')
 show(null)
 await loading
 assert.deepEqual(calls,[true,false])
 await show('A1B2C3')
 assert.deepEqual(calls,[true,false,true])
})
