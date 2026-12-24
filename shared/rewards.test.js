import test from 'node:test'
import assert from 'node:assert/strict'
import {STARTERS} from './agents.js'
import {dayOf} from './days.js'
import {newPlayer} from './player.js'
import {codeCoins,isOpen,recordReport,settle,today,upgrade,upgradeCost,upgradeProblem} from './rewards.js'
import {COINS,LEAGUES,LEVELS,UNLOCKS,USAGE} from './settings.js'

const NOW=Date.parse('2026-12-24T10:00Z'),DAY=864e5,TODAY='2026-12-24'
const [,silver]=LEAGUES
// Someone who has every badge, so that only the coins under test are paid.
const player=more=>({...newPlayer(),earned:new Proxy({},{get:()=>1}),...more})
const fight=more=>({kind:'ranked',difficulty:undefined,won:true,foe:0,rounds:8,ended:undefined,foes:STARTERS,knockouts:[],...more})
const report=more=>({tool:'claude',day:TODAY,night:false,prompts:1,tokens:0,...more})
const quiet={league:null,leagueCoins:0,unlocked:[],badges:[],badgeCoins:0}

test('a first ranked win with today\'s numbers, from a new player to the result they see',()=>{
 const u=newPlayer()
 assert.deepEqual(settle(u,fight(),NOW),{won:true,trophies:30,coins:35,firstWin:25,league:null,leagueCoins:0,unlocked:[],badges:['first-ranked','lan-champion'],badgeCoins:100})
 assert.deepEqual([u.trophies,u.coins,u.wins,u.streak,u.daily],[30,135,1,1,{day:TODAY,coins:35,won:true}])
 assert.deepEqual(settle(u,fight({won:false}),NOW),{won:false,trophies:-8,coins:0,firstWin:0,...quiet})
 assert.deepEqual([u.trophies,u.coins,u.wins,u.streak,u.bestStreak],[22,135,1,0,1])
})
test('trophies only move in ranked fights, and a draw changes nothing',()=>{
 for(const kind of ['room','practice'])for(const won of [true,false]){
  const u=player({trophies:500})
  assert.equal(settle(u,fight({kind,won,difficulty:'boss',foe:kind==='room'?900:null}),NOW).trophies,0)
  assert.equal(u.trophies,500)
 }
 const u=player({trophies:500,streak:4,leagues:{silver:1}})
 assert.deepEqual(settle(u,fight({won:null,foe:900}),NOW),{won:null,trophies:0,coins:0,firstWin:0,...quiet})
 assert.deepEqual([u.trophies,u.streak,u.wins],[500,4,0])
})
test('against the computer less is at stake, and it counts as one',()=>{
 const u=player({trophies:100}),win=settle(u,fight({foe:null,difficulty:'spar'}),NOW)
 assert.deepEqual([win.trophies,settle(u,fight({foe:null,difficulty:'spar',won:false}),NOW).trophies],[15,-4])
 assert.deepEqual([u.progress.rankedWins,u.progress.cpuWins,u.progress.lanWins],[1,1,0])
 assert.deepEqual(u.progress.cleared.spar,['Caffeinated','Debug','Research'])
})
test('practice pays a little by level, rooms pay nothing, and neither uses up the first win of the day',()=>{
 const u=player()
 for(const difficulty of ['spar','rival','boss'])assert.equal(settle(u,fight({kind:'practice',foe:null,difficulty}),NOW).coins,COINS.practice[difficulty])
 assert.deepEqual([settle(u,fight({kind:'room'}),NOW).coins,u.wins,u.daily.won],[0,4,false])
 assert.equal(settle(u,fight(),NOW).firstWin,COINS.firstWin)
 assert.equal(settle(u,fight(),NOW).firstWin,0)
})
test('a day of fights has a limit, and the next day in UTC starts again',()=>{
 const u=player(),win=at=>settle(u,fight({kind:'ranked'}),at).coins
 let all=0
 for(let i=0;i<100;i++)all+=win(NOW)
 assert.deepEqual([all,u.coins>=COINS.fightsADay,win(NOW)],[COINS.fightsADay,true,0])
 assert.deepEqual(today(u,NOW),{day:TODAY,coins:COINS.fightsADay,won:true})
 // A fight that began before midnight belongs to the day it ends on.
 const midnight=Date.parse('2026-12-25T00:00Z')
 assert.equal(win(midnight-1),0)
 assert.deepEqual(today(u,midnight),{day:'2026-12-25',coins:0,won:false})
 assert.equal(settle(u,fight(),midnight).firstWin,COINS.firstWin)
})
test('the last win before the limit pays what is left',()=>{
 const u=player({daily:{day:TODAY,coins:COINS.fightsADay-1,won:false}})
 assert.deepEqual([settle(u,fight(),NOW).coins,u.daily.coins,u.coins],[1,COINS.fightsADay,1])
})
test('someone leaving early moves trophies but pays no coins, and outside ranked counts for nothing',()=>{
 for(const ended of ['left','time']){
  const u=player(),cut={ended,rounds:COINS.fullFight-1}
  const {coins,trophies}=settle(u,fight(cut),NOW)
  assert.deepEqual([coins,trophies,u.wins,u.daily.won],[0,30,1,false])
  for(const kind of ['room','practice'])settle(u,fight({...cut,kind,foe:kind==='room'?0:null,difficulty:'boss'}),NOW)
  assert.deepEqual([u.wins,u.streak,u.coins],[1,1,0])
  assert.equal(settle(u,fight({ended,rounds:COINS.fullFight}),NOW).firstWin,COINS.firstWin)
 }
 // A quick knockout is a full fight, however short.
 assert.equal(settle(player(),fight({rounds:1}),NOW).coins,COINS.win.bronze+COINS.firstWin)
})
test('a league pays once, even if the player gets there again',()=>{
 const u=player({trophies:silver.from-1})
 const first=settle(u,fight({foe:silver.from}),NOW)
 assert.deepEqual([first.league,first.leagueCoins,u.leagues],['silver',silver.reward,{silver:NOW}])
 // Coins go by the league the fight was fought in.
 assert.equal(first.coins,COINS.win.bronze+COINS.firstWin)
 for(let i=0;i<20;i++)settle(u,fight({won:false}),NOW)
 assert.equal(u.trophies,silver.from)
 u.trophies=silver.from-1
 assert.deepEqual([settle(u,fight(),NOW).league,u.leagues],[null,{silver:NOW}])
})
test('a win can bring a league, its coins and an agent at once',()=>{
 const u=player({trophies:silver.from-1})
 u.progress.tools.claude.counted=UNLOCKS[1].tokens
 u.unlocked.headphones=1
 const {league,unlocked}=settle(u,fight(),NOW)
 assert.deepEqual([league,unlocked,u.unlocked],['silver',['detective'],{headphones:1,detective:NOW}])
})

test('work pays by the day with today\'s numbers, and a first report unlocks the first agent',()=>{
 const u=newPlayer()
 assert.deepEqual(recordReport(u,report({tokens:1_250_000,prompts:3}),NOW),{counted:1_250_000,coins:12,league:null,leagueCoins:0,unlocked:['headphones'],badges:['claude-first'],badgeCoins:20})
 assert.deepEqual(u.progress.tools.claude,{tokens:1_250_000,prompts:3,counted:1_250_000,days:[TODAY],recent:{[TODAY]:{tokens:1_250_000,counted:1_250_000}}})
 assert.equal(recordReport(u,report({tokens:50_000}),NOW).coins,1)
 assert.equal(u.coins,33)
})
test('each tool counts up to its own daily limit, and all of them share the coins of a day',()=>{
 const u=player(),{creditADay,mostADay}=USAGE
 assert.equal(recordReport(u,report({tokens:creditADay-1}),NOW).counted,creditADay-1)
 assert.equal(recordReport(u,report({tokens:creditADay}),NOW).counted,1)
 assert.deepEqual([u.progress.tools.claude.tokens,u.progress.tools.claude.counted],[2*creditADay-1,creditADay])
 assert.equal(u.coins,COINS.codeADay)
 const more=recordReport(u,report({tool:'codex',tokens:creditADay}),NOW)
 assert.deepEqual([more.counted,more.coins],[creditADay,0])
 assert.equal(recordReport(u,report({day:'2026-12-23',tokens:creditADay}),NOW).coins,COINS.codeADay)
 recordReport(u,report({tokens:mostADay*3}),NOW)
 assert.deepEqual(u.progress.tools.claude.recent[TODAY],{tokens:mostADay,counted:creditADay})
 assert.equal(u.progress.tools.claude.tokens,mostADay+creditADay)
})
test('small reports pay the same as one large one',()=>{
 const a=player(),b=player()
 for(let i=0;i<30;i++)recordReport(a,report({tool:i%2?'claude':'codex',tokens:50_000}),NOW)
 recordReport(b,report({tokens:1_500_000}),NOW)
 assert.deepEqual([a.coins,b.coins,codeCoins(a,TODAY)],[15,15,15])
})
test('a day counts from 30 days back until tomorrow, and not from before the account',()=>{
 const day=n=>dayOf(NOW+n*DAY),w=USAGE.window
 assert.deepEqual([-w-1,-w,-1,0,1,2].map(n=>isOpen(day(n),NOW)),[false,true,true,true,true,false])
 assert.deepEqual([-6,-5,-4].map(n=>isOpen(day(n),NOW,NOW-4*DAY)),[false,true,true])
 const u=player()
 for(const d of [day(-w-1),day(2),'0001-01-01','9999-12-31'])assert.equal(recordReport(u,report({day:d,tokens:1e6}),NOW),null)
 assert.deepEqual([u.coins,u.progress.tools.claude.tokens,u.progress.tools.claude.days],[0,0,[]])
})
test('a day is only forgotten once it can no longer be reported, so its limit holds until the end',()=>{
 const u=player(),first=dayOf(NOW-USAGE.window*DAY),full=report({day:first,tokens:USAGE.creditADay})
 recordReport(u,full,NOW)
 assert.deepEqual([recordReport(u,full,NOW).counted,u.coins],[0,COINS.codeADay])
 recordReport(u,report({tokens:5}),NOW+DAY)
 assert.deepEqual(Object.keys(u.progress.tools.claude.recent),[TODAY])
 assert.deepEqual(u.progress.tools.claude.days,[first,TODAY])
 assert.equal(recordReport(u,full,NOW+DAY),null)
})

test('levels cost what the table says, and end',()=>{
 assert.deepEqual([1,2,LEVELS.max-1,LEVELS.max].map(upgradeCost),[LEVELS.costs[0],LEVELS.costs[1],LEVELS.costs.at(-1),null])
})
test('an upgrade is paid once, however often the button is pressed',()=>{
 const [one,two]=LEVELS.costs,u=player({coins:one+two+7})
 assert.equal(upgrade(u,'barista',2,NOW).cost,one)
 assert.throws(()=>upgrade(u,'barista',2,NOW),/^Error: Barista is at level 2 now$/)
 assert.deepEqual([u.levels,u.coins],[{barista:2},two+7])
 upgrade(u,'barista',3,NOW)
 assert.deepEqual([u.levels,u.coins],[{barista:3},7])
 assert.equal(upgradeProblem(u,'barista',4),'You need '+(LEVELS.costs[2]-7)+' more coins')
})
test('an upgrade needs an unlocked agent, the next level and enough coins',()=>{
 const u=player({coins:1e6,levels:{tracer:LEVELS.max}})
 assert.equal(upgradeProblem(u,'tracer',LEVELS.max+1),'Tracer is already at the highest level')
 for(const id of ['headphones','kindle','__proto__',undefined,{}])assert.equal(upgradeProblem(u,id,2),'You have not unlocked this agent yet')
 for(const to of [1,3,'2',2.5,null,undefined,-1])assert.equal(upgradeProblem(u,'barista',to),'Barista is at level 1 now')
 assert.equal(upgradeProblem(u,'barista',2),'')
 assert.equal(u.coins,1e6)
})
test('the first upgrade and the highest level are badges',()=>{
 const u={...newPlayer(),coins:1e6},got=[]
 for(let to=2;to<=LEVELS.max;to++)got.push(...upgrade(u,'barista',to,NOW).badges.map(b=>b+' at '+to))
 assert.deepEqual(got,['first-upgrade at 2','max-level at '+LEVELS.max])
})
