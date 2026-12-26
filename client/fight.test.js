import test from 'node:test'
import assert from 'node:assert/strict'
import {clockOf,describe} from './fight.js'
import {POWER,QUICK,SHIELD} from '../shared/fight.js'
import {lockIn,newMatch,viewFor} from '../shared/match.js'

const HOST=['tracer','astronomer','barista'],FRIEND=['barista','tracer','astronomer']
// What the host and the friend each read about the last of these rounds: [the host's move, the friend's].
function told(...rounds){
 const g=newMatch([HOST,FRIEND])
 for(const [mine,theirs] of rounds){
  lockIn(g,0,{agent:0,move:mine})
  lockIn(g,1,{agent:0,move:theirs})
 }
 return [0,1].map(side=>describe(viewFor(g,side).log.at(-1)))
}
test('a name that ends in s gets no second one',()=>{
 const g=newMatch([HOST,['headphones','barista','tracer']])
 lockIn(g,0,{agent:0,move:POWER})
 lockIn(g,1,{agent:0,move:SHIELD})
 assert.match(describe(viewFor(g,0).log.at(-1)),/^Headphones’ Shield stops your Power/)
})
test('both players read about the same round from their own side',()=>{
 assert.deepEqual(told([POWER,QUICK]),['Both attacks land: you deal 41 and take 16.','Both attacks land: you deal 16 and take 41.'])
 assert.deepEqual(told([QUICK,QUICK]),['Clash! Both attacks land: you deal 19 and take 16.','Clash! Both attacks land: you deal 16 and take 19.'])
 assert.deepEqual(told([QUICK,SHIELD]),['Your Quick smashes their Shield for 24.','Their Quick smashes your Shield for 24.'])
 assert.deepEqual(told([SHIELD,QUICK]),['Their Quick smashes your Shield for 20.','Your Quick smashes their Shield for 20.'])
 assert.deepEqual(told([POWER,SHIELD]),['Barista’s Shield stops your Power and hits back for 13.','Your Shield stops Tracer’s Power and hits back for 13.'])
 assert.deepEqual(told([SHIELD,SHIELD]),['Two Shields. Nothing happens.','Two Shields. Nothing happens.'])
})
test('a hit that is harder than the button said tells why, to both players',()=>{
 const g=newMatch([HOST,FRIEND])
 g.p[0].team[0].compacted=2
 g.p[1].team[0].compacted=1
 const last=(mine,theirs)=>{
  lockIn(g,0,{agent:0,move:mine})
  lockIn(g,1,{agent:0,move:theirs})
  return [0,1].map(side=>describe(viewFor(g,side).log.at(-1)))
 }
 assert.deepEqual(last(QUICK,QUICK),['Clash! Both attacks land: you deal 24 and take 24. Their Barista takes +25% because it sat out. Your Tracer takes +50% because it sat out.',
  'Clash! Both attacks land: you deal 24 and take 24. Your Barista takes +25% because it sat out. Their Tracer takes +50% because it sat out.'])
 assert.equal(last(POWER,SHIELD)[1],'Your Shield stops Tracer’s Power and hits back for 20. Their Tracer takes +50% because it sat out.')
})
test('the clock counts for whoever still has to pick, and never says more',()=>{
 const g=newMatch([HOST,FRIEND]),clock=(side,seconds,foe='bob')=>{const v=viewFor(g,side);return clockOf({...v,p:[{name:'Me'},{name:foe}]},seconds)}
 assert.deepEqual([clock(0,12),clock(0,1)],['12 seconds to pick','1 second to pick'])
 lockIn(g,0,{agent:0,move:POWER})
 assert.deepEqual([clock(0,12),clock(0,1)],['<b>bob</b> has 12 seconds to pick','<b>bob</b> has 1 second to pick'])
 assert.equal(clock(1,12),'12 seconds to pick','the other player reads the same as before')
 assert.equal(clock(0,12,'<i>'),'<b>&#60;i&#62;</b> has 12 seconds to pick')
})
