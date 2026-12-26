import test from 'node:test'
import assert from 'node:assert/strict'
import {stageOf,STAGES} from './index.js'
import {createPen,H,W} from './pen.js'

const HOUR=36e5
// How much red, green and blue is in the whole picture, from 0 to 1, by every 13th pixel.
function light(pixels){
 const sum=[0,0,0]
 let n=0
 for(let i=0;i<pixels.length;i+=13,n++)for(let c=0;c<3;c++)sum[c]+=pixels[i]>>>8*c&255
 return sum.map(s=>s/n/255)
}
for(const [id,{name,load}] of Object.entries(STAGES))test(name+' fills the picture, moves, and never flashes',async()=>{
 const {default:stage}=await load(),base=createPen(),pen=createPen()
 const at=t=>{pen.copy(base);stage.live(pen,t);return pen.pixels}
 stage.still(base)
 assert.equal(base.pixels.findIndex(v=>v>>>24!==255),-1,id+' leaves a hole')
 const first=at(5000).slice()
 assert.notDeepEqual(at(9000),first)
 at(HOUR);at(0)
 assert.deepEqual(at(5000),first,id+' remembers something between two frames')
 // Three flashes in a second can harm people. A flash is there and back, so that is six jumps.
 // The slowest stages start over after 38 seconds.
 const jumps=[]
 for(let t=0,was=light(at(0));t<80000;t+=70){
  const now=light(at(t))
  if(now.some((c,i)=>Math.abs(c-was[i])>.1))jumps.push(t)
  was=now
 }
 assert(!jumps.some((t,i)=>jumps[i+6]-t<1000),id+' flashes at '+jumps)
})
test('the pen keeps to the picture',()=>{
 const pen=createPen()
 pen.box(-20,-80,W+40,H+60,'102030')
 pen.poly('ffffff',-50,-90,500,-90,500,-49,-50,-49)
 pen.oval(399,149,30,30,'ff0000');pen.line(-9,200,420,-200,'00ff00',3);pen.glow(0,0,40,40,'ffffff',.5);pen.dither(390,140,40,40,'0000ff',.5)
 assert.equal(pen.pixels.length,W*H)
 assert.deepEqual([pen.at(0,-50),pen.at(200,100)],[0xffffffff,0xff302010])
})
test('both players of a fight are in the same place, and every place comes up equally often',()=>{
 assert.equal(stageOf('A1B2C3'),stageOf('A1B2C3'))
 const times={}
 for(let i=0;i<13000;i++){const id=stageOf((i*1297+4096).toString(16).toUpperCase());times[id]=(times[id]??0)+1}
 assert.deepEqual(Object.keys(times).sort(),Object.keys(STAGES).sort())
 const fair=13000/Object.keys(STAGES).length
 for(const [id,n] of Object.entries(times))assert(n>fair*.8&&n<fair*1.2,id+' '+n)
})
