import test from 'node:test'
import assert from 'node:assert/strict'
import {newPlayer} from '../shared/player.js'
import {nextStep,steps} from './steps.js'

const player=(more={},progress={})=>{const me={...newPlayer(),name:'Ada',named:true,...more};Object.assign(me.progress,progress);return me}
const next=state=>nextStep(steps(state))?.title
const online=me=>({mode:'online',local:false,me})
const computers={a:{os:'linux',at:1}}

test('a new player online goes from a name to a ranked win',()=>{
 assert.deepEqual(steps(online(player())).map(s=>s.title),['Choose your name','Win a practice fight','Connect your coding tool','Win a ranked fight'])
 assert.equal(next(online(player({named:false}))),'Choose your name')
 assert.equal(next(online(player())),'Win a practice fight')
 assert.equal(next(online(player({tutored:true}))),'Connect your coding tool')
 assert.equal(next(online(player({tutored:true,computers}))),'Win a ranked fight')
 assert.equal(next(online(player({tutored:true,computers},{rankedWins:1}))),undefined)
})
test('steps can be done out of order',()=>{
 assert.deepEqual(steps(online(player({computers},{rankedWins:2}))).map(s=>s.done),[true,false,true,true])
})
test('the host of a local game has nothing to connect, and a friend on the Wi-Fi does',()=>{
 const titles=local=>steps({mode:'local',local,me:player({named:undefined,name:'Scout12ab'})}).map(s=>s.title)
 assert.deepEqual(titles(true),['Choose your name','Win a practice fight','Win a ranked fight'])
 assert.deepEqual(titles(false),['Choose your name','Win a practice fight','Connect your coding tool','Win a ranked fight'])
 assert.equal(next({mode:'local',local:true,me:player({named:undefined,name:'Scout12ab'})}),'Choose your name')
 assert.equal(next({mode:'local',local:true,me:player({named:undefined,name:'Ada'})}),'Win a practice fight')
})
test('a visitor tries a fight and then logs in, and solo practice has no steps',()=>{
 assert.equal(next({mode:'visitor',me:player()}),'Win a practice fight')
 assert.equal(next({mode:'visitor',me:player({tutored:true})}),'Log in with GitHub')
 assert.deepEqual(steps({mode:'practice',me:player()}),[])
})
