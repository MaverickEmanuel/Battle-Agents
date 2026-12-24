import test from 'node:test'
import assert from 'node:assert/strict'
import {statsOf} from './stats.js'

const said=(id,level)=>statsOf(id,level).map(s=>s.label+' '+s.value+(s.gain?' +'+s.gain:''))
test('an agent’s numbers, and what the next level adds',()=>{
 assert.deepEqual(said('barista',3),['HP 110 +5','Quick 18','Quick into a shield 23','Power 35 +2','Shield hits back 14 +1'])
 assert.deepEqual(said('barista',10).map(s=>/\+/.test(s)),[false,false,false,false,false])
})
test('bars stay on their scale, and the strongest one fills it',()=>{
 for(const id of ['barista','tracer','hardhat'])for(const s of statsOf(id,1))assert.ok(s.part>0&&s.part<=s.nextPart&&s.nextPart<=1&&s.averagePart<=1,id+' '+s.label)
 assert.equal(statsOf('barista',10)[0].part,1)
})
