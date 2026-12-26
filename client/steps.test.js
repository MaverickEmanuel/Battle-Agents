import test from 'node:test'
import assert from 'node:assert/strict'
import {newPlayer} from '../shared/player.js'
import {nextStep,steps} from './steps.js'

const player=(more={},progress={})=>{const me={...newPlayer(),name:'Ada',named:true,...more};Object.assign(me.progress,progress);return me}
const next=state=>nextStep(steps(state))?.title
const online=me=>({mode:'online',local:false,me})
const computers={a:{os:'linux',at:1}}

test('a new player fights before there is anything to install',()=>{
 assert.deepEqual(steps(online(player())).map(s=>s.title),['Choose your name','Learn the rules','Win a ranked fight','Connect your coding tool'])
 assert.equal(next(online(player({named:false}))),'Choose your name')
 assert.equal(next(online(player())),'Learn the rules')
 assert.equal(next(online(player({tutored:true}))),'Win a ranked fight')
 assert.equal(next(online(player({tutored:true},{rankedWins:1}))),'Connect your coding tool')
 assert.equal(next(online(player({tutored:true,computers},{rankedWins:1}))),undefined)
})
test('disconnecting every computer brings the last step back',()=>{
 const me=player({tutored:true},{rankedWins:1})
 me.progress.tools.claude.tokens=5
 assert.equal(next(online(me)),'Connect your coding tool')
})
test('steps can be done out of order',()=>{
 assert.deepEqual(steps(online(player({computers},{rankedWins:2}))).map(s=>s.done),[true,false,true,true])
})
test('the host of a local game has nothing to connect, and a friend on the Wi-Fi does',()=>{
 const titles=local=>steps({mode:'local',local,me:player({named:undefined,name:'Scout12ab'})}).map(s=>s.title)
 assert.deepEqual(titles(true),['Choose your name','Learn the rules','Win a ranked fight'])
 assert.deepEqual(titles(false),['Choose your name','Learn the rules','Win a ranked fight','Connect your coding tool'])
 assert.equal(next({mode:'local',local:true,me:player({named:undefined,name:'Scout12ab'})}),'Choose your name')
 assert.equal(next({mode:'local',local:true,me:player({named:undefined,name:'Ada'})}),'Learn the rules')
})
test('a visitor and solo practice have no steps',()=>{
 for(const mode of ['visitor','practice'])assert.deepEqual(steps({mode,me:player()}),[])
})
