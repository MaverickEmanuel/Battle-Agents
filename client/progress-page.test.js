import test from 'node:test'
import assert from 'node:assert/strict'
import {achievements} from '../shared/achievements.js'
import {newPlayer} from '../shared/player.js'
import {lastDays,nextUp,progressOf} from './progress-page.js'

const M=1e6
const player=(tokens,more={})=>{const me={...newPlayer(),...more};me.progress.tools.claude.tokens=tokens;return me}
const up=me=>{const {agents,badges}=nextUp(me);return [agents,badges.map(a=>a.name)]}

test('the last 30 days end today, and days without work are zero',()=>{
 const now=new Date(2026,11,24,15).getTime(),days=lastDays({'2026-12-23':5,'2026-11-25':7,'2026-11-24':9},now)
 assert.equal(days.length,30)
 assert.deepEqual([days[0],days[28],days[29]],[{day:'2026-11-25',tokens:7},{day:'2026-12-23',tokens:5},{day:'2026-12-24',tokens:0}])
})
test('how far a badge is, and one that was earned stays full',()=>{
 const badge=achievements.find(a=>a.name==='Claude 25M'),me=player(18.9*M)
 assert.deepEqual(progressOf(me,badge),{done:false,part:.756,text:'18.9M of 25M'})
 assert.deepEqual(progressOf({...player(0),earned:{[badge.id]:1}},badge),{done:true,part:1,text:'25M of 25M'})
})
test('what comes next: the two closest agents and the closest badge',()=>{
 assert.deepEqual(up(player(4*M,{trophies:310,unlocked:{headphones:1}})),[['detective','hardhat'],['Claude 5M']])
})
test('a new player first sees what is easy to get',()=>{
 assert.deepEqual(up(newPlayer()),[['headphones','gamer'],['Claude Hello']])
})
