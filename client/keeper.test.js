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
test('a team that got lost is sent again when the game is back, and not before',async()=>{
 const {keeper,sent,saved,lost}=open()
 keeper.keep('a')
 await lost()
 assert.deepEqual(sent,['a'])
 keeper.again()
 assert.deepEqual(sent,['a','a'])
 await saved();keeper.again()
 assert.deepEqual(sent,['a','a'])
})
test('a refused team is dropped, and so is the one of a player who has left',async()=>{
 const {keeper,sent,lost,refused}=open()
 keeper.keep('a')
 await refused();keeper.again()
 assert.deepEqual(sent,['a'])
 keeper.keep('b')
 await lost();keeper.forget();keeper.again()
 assert.deepEqual(sent,['a','b'])
})
