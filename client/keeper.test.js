import test from 'node:test'
import assert from 'node:assert/strict'
import {setImmediate as settle} from 'node:timers/promises'
import {createKeeper} from './keeper.js'

function open(){
 const sent=[],answers=[],keeper=createKeeper(team=>{sent.push(team);return new Promise((yes,no)=>answers.push({yes,no}))})
 const answer=async(how,error)=>{answers.shift()[how](error);await settle()}
 return {keeper,sent,saved:()=>answer('yes'),lost:()=>answer('no',Error('away')),refused:()=>answer('no',Object.assign(Error('no'),{refused:true}))}
}
test('of several teams chosen quickly, the first and the last are sent, one after the other',async()=>{
 const {keeper,sent,saved}=open()
 for(const team of ['a','b','c'])keeper.keep(team)
 assert.deepEqual(sent,['a'])
 await saved()
 assert.deepEqual(sent,['a','c'])
 await saved();keeper.again()
 assert.deepEqual(sent,['a','c'])
})
test('a team that got lost is sent again when the game is back, or after 5 seconds',async t=>{
 t.mock.timers.enable({apis:['setTimeout']})
 const {keeper,sent,saved,lost}=open()
 keeper.keep('a')
 await lost()
 assert.deepEqual(sent,['a'])
 keeper.again()
 assert.deepEqual(sent,['a','a'])
 await lost()
 t.mock.timers.tick(4999)
 assert.equal(sent.length,2)
 t.mock.timers.tick(1)
 assert.equal(sent.length,3)
 await saved();keeper.again()
 t.mock.timers.tick(60000)
 assert.equal(sent.length,3)
})
test('a refused team is dropped, and so is the one of a player who has left',async t=>{
 t.mock.timers.enable({apis:['setTimeout']})
 const {keeper,sent,lost,refused}=open()
 keeper.keep('a')
 await refused();keeper.again()
 assert.deepEqual(sent,['a'])
 keeper.keep('b')
 await lost();keeper.forget();keeper.again()
 t.mock.timers.tick(60000)
 assert.deepEqual(sent,['a','b'])
})
