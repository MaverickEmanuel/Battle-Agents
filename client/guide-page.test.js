import test from 'node:test'
import assert from 'node:assert/strict'
import {contextStory,sayRound} from './guide-page.js'

const [QUICK,POWER,SHIELD]=[0,1,2]
test('every pair of moves is told as the fight plays it',()=>{
 const said=[[QUICK,QUICK],[QUICK,POWER],[QUICK,SHIELD],[POWER,QUICK],[POWER,POWER],[POWER,SHIELD],[SHIELD,QUICK],[SHIELD,POWER],[SHIELD,SHIELD]].map(([a,b])=>sayRound(a,b))
 assert.deepEqual(said,[
  'Both attacks land. You do 16, they do 14.',
  'Both attacks land. You do 16, they do 46. Power hits hardest.',
  'Your Quick smashes their Shield. It does 20 instead of 16.',
  'Both attacks land. You do 32, they do 14. Power hits hardest.',
  'Both attacks land. You do 32, they do 46.',
  'Their Shield stops your Power and hits back for 5.',
  'Their Quick smashes your Shield. It does 18 instead of 14.',
  'Your Shield stops their Power and hits back for 13.',
  'Two Shields. Nobody is hurt, and both agents have filled 2 blocks for nothing.'])
})
test('context fills with each move, clears with rest and never passes the end',()=>{
 assert.deepEqual(contextStory([POWER,QUICK,null,SHIELD,POWER]).map(([,n])=>n),[2,3,2,4,4])
 assert.deepEqual(contextStory([null]).map(([,n])=>n),[0])
})
