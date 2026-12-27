import test from 'node:test'
import assert from 'node:assert/strict'
import {achievements} from '../shared/achievements.js'
import {newPlayer} from '../shared/player.js'
import {medal} from './icons.js'
import {computers,firstBadges,lastDays,nextUp,progressOf,signOf} from './progress-page.js'

const M=1e6
const player=(tokens,more={})=>{const me={...newPlayer(),...more};me.progress.tools.claude.tokens=tokens;return me}
const up=me=>{const {agents,badges}=nextUp(me);return [agents,badges.map(a=>a.name)]}

test('every badge has a drawing',()=>{
 for(const a of achievements)assert.match(medal(signOf(a),'gold'),/^<svg/,a.id)
})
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
test('days in a row and wins in a row show where the player stands now, and the best beside it',()=>{
 const me=player(0),told=(name,today)=>{const {part,text}=progressOf(me,achievements.find(a=>a.name===name),today);return [Math.round(part*100),text]}
 me.progress.tools.claude.days=['2026-12-18','2026-12-19','2026-12-20']
 me.progress.tools.codex.days=['2026-12-20']
 assert.deepEqual(told('Week One','2026-12-20'),[43,'3 of 7'])
 assert.deepEqual(told('Week One','2026-12-21'),[43,'3 of 7'],'today is not over')
 assert.deepEqual(told('Week One','2026-12-22'),[0,'Now 0 of 7. Best: 3'])
 me.progress.tools.claude.days.push('2026-12-23')
 assert.deepEqual(told('Week One','2026-12-23'),[14,'Now 1 of 7. Best: 3'])
 me.progress.tools.claude.days.push('2026-12-24')
 assert.deepEqual(told('Week One','2026-12-23'),[29,'Now 2 of 7. Best: 3'],'a computer that is already in tomorrow')
 assert.deepEqual(told('Polyglot','2026-12-23'),[33,'Now 1 of 3. Best: 2'])
 me.streak=1;me.progress.bestRun=6
 assert.deepEqual(told('Unbroken'),[10,'Now 1 of 10. Best: 6'])
})
test('what comes next: the two closest agents and the closest badge',()=>{
 assert.deepEqual(up(player(4*M,{trophies:310,unlocked:{headphones:1}})),[['detective','hardhat'],['Claude 5M']])
})
test('a new player first sees what is easy to get',()=>{
 assert.deepEqual(up(newPlayer()),[['headphones','gamer'],['Claude Hello']])
})
test('a phone first shows full rows of two: what the player has, then what comes next',()=>{
 const list=['a','b','c','d','e'].map(id=>({id})),show=earned=>[...firstBadges(list,earned)].map(a=>a.id)
 assert.deepEqual([show({}),show({c:1}),show({b:1,d:1}),show({a:1,b:1,e:1}),show({a:1,b:1,c:1,d:1,e:1})],[['a','b'],['c','a'],['b','d'],['a','b','e','c'],['a','b','c','d','e']])
})
test('logging out everywhere else is always there in an online game, and for computers that count in any game',()=>{
 const button=(list,more)=>computers({me:{...newPlayer(),computers:list},mode:'online',local:false,...more},2e12).match(/data-do="disconnect">([^<]+)</)?.[1]
 const some={a:{os:'darwin',at:1e12,batch:'b'}},wifi={mode:'local'}
 assert.deepEqual([button({}),button(some)],['Log out elsewhere and get a new key','Disconnect all and get a new key'])
 assert.deepEqual([button({},wifi),button(some,wifi),button({},{...wifi,local:true})],[undefined,'Disconnect all and get a new key',undefined])
})
