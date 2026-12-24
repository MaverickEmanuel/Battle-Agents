import test from 'node:test'
import assert from 'node:assert/strict'
import {afterLoss,afterWin,cpuFor,leagueAt,leagueOf,nextLeague,stake,worth} from './league.js'
import {isLevel} from './cpu.js'
import {COINS,CPU,LEAGUES,LEVELS,TROPHIES,UNLOCKS} from './settings.js'

const [bronze,silver]=LEAGUES,top=LEAGUES.at(-1)
test('what fights are worth with today\'s numbers',()=>{
 assert.deepEqual([stake(412,412),stake(400,500),stake(500,400),stake(0,9000),stake(9000,0)],[30,40,20,55,5])
 assert.deepEqual([worth(100,100),worth(412,412),worth(1000,1000),worth(1500,1500),worth(3000,3000)],[{win:30,lose:8},{win:30,lose:15},{win:30,lose:23},{win:30,lose:27},{win:30,lose:30}])
 // The favourite wins less and loses more.
 assert.deepEqual([worth(2000,1900),worth(1900,2000)],[{win:20,lose:40},{win:40,lose:20}])
 assert.deepEqual([worth(100,100,{cpu:true}),worth(1300,1300,{cpu:true})],[{win:15,lose:4},{win:15,lose:14}])
 assert.deepEqual([0,279,280,300,1199,1200,2519,2520,9999].map(n=>Object.values(cpuFor(n)).join(' ')),['1 spar','1 spar','2 spar','2 rival','5 rival','5 boss','9 boss','10 boss','10 boss'])
})
test('a league starts at its own trophies, and the last one has no next',()=>{
 assert.deepEqual([0,silver.from-1,silver.from,top.from+5000].map(n=>leagueOf(n).id),['bronze','bronze','silver','champion'])
 assert.deepEqual([0,silver.from-1,silver.from].map(n=>nextLeague(n).id),['silver','silver','gold'])
 assert.equal(nextLeague(top.from),null)
 assert.equal(leagueAt('gold').name,'Gold')
})
test('a loss never costs the league someone is in, and a win can bring the next',()=>{
 for(const l of LEAGUES){
  assert.equal(afterLoss(l.from,l.from),l.from)
  assert.equal(afterLoss(l.from+1,l.from),l.from)
  assert.deepEqual(worth(l.from,l.from).lose,0)
 }
 assert.equal(leagueOf(afterWin(silver.from-1,silver.from-1)).id,'silver')
 assert.equal(afterLoss(bronze.from,9999),0)
})
test('the loser never pays more than the winner gets, unless the risk says so',()=>{
 for(const me of [50,450,900,1500,2100,4000])for(const foe of [me-300,me,me+300].filter(n=>n>=0)){
  const {lose}=worth(me,foe),{win}=worth(foe,me)
  assert(win>=TROPHIES.least&&win<=TROPHIES.most&&lose<=win,me+' '+foe)
 }
})
test('the tables fit together: leagues rise, each has its coins, and unlocks and levels are complete',()=>{
 const rises=list=>list.every((n,i)=>!i||n>list[i-1])
 assert(rises(LEAGUES.map(l=>l.from))&&bronze.from===0)
 assert.deepEqual(Object.keys(COINS.win),LEAGUES.map(l=>l.id))
 assert(rises(UNLOCKS.map(u=>u.tokens))&&rises(UNLOCKS.map(u=>1+leagueAt(u.league).from)))
 assert.equal(LEVELS.costs.length,LEVELS.max-1)
 assert.deepEqual(Object.keys(CPU.from),Object.keys(COINS.practice))
 assert(Object.keys(CPU.from).every(isLevel)&&rises(Object.values(CPU.from)))
})
