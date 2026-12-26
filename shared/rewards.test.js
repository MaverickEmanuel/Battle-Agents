import test from 'node:test'
import assert from 'node:assert/strict'
import {STARTERS} from './agents.js'
import {dayOf} from './days.js'
import {worth} from './league.js'
import {newPlayer} from './player.js'
import {codeCoins,isOpen,recordReport,settle,today,upgrade,upgradeCost,upgradeProblem} from './rewards.js'
import {COINS,KEEP,LEAGUES,LEVELS,UNLOCKS,USAGE} from './settings.js'

const NOW=Date.parse('2026-12-24T10:00Z'),DAY=864e5,TODAY='2026-12-24'
const [,silver]=LEAGUES
// Someone who has every badge, so that only the coins under test are paid.
const player=more=>({...newPlayer(),earned:new Proxy({},{get:()=>1}),...more})
const fight=more=>({kind:'ranked',cpu:false,difficulty:undefined,won:true,worth:{win:30,lose:8},rounds:8,ended:undefined,foes:STARTERS,knockouts:[],...more})
const report=more=>({tool:'claude',day:TODAY,night:false,prompts:1,tokens:0,...more})
const quiet={league:null,leagueCoins:0,unlocked:[],badges:[],badgeCoins:0}

test('a first ranked win with today\'s numbers, from a new player to the result they see',()=>{
 const u=newPlayer()
 assert.deepEqual(settle(u,fight(),NOW),{won:true,trophies:30,coins:35,firstWin:25,league:null,leagueCoins:0,unlocked:[],badges:['first-ranked','lan-champion'],badgeCoins:100})
 assert.deepEqual([u.trophies,u.coins,u.wins,u.streak,u.daily],[30,135,1,1,{day:TODAY,coins:35,won:true}])
 assert.deepEqual(settle(u,fight({won:false,worth:worth(u.trophies,30)}),NOW),{won:false,trophies:-8,coins:0,firstWin:0,...quiet})
 assert.deepEqual([u.trophies,u.coins,u.wins,u.streak,u.bestStreak],[22,135,1,0,1])
})
test('a fight with nothing at stake moves no trophies, and a draw changes nothing at all',()=>{
 for(const more of [{kind:'room'},{kind:'practice',cpu:true,difficulty:'boss'},{cpu:true,difficulty:'rival'}])for(const won of [true,false]){
  const u=player({trophies:500})
  assert.equal(settle(u,fight({...more,won,worth:undefined}),NOW).trophies,0)
  assert.equal(u.trophies,500)
 }
 const u=player({trophies:500,streak:4,leagues:{silver:1}})
 assert.deepEqual(settle(u,fight({won:null}),NOW),{won:null,trophies:0,coins:0,firstWin:0,...quiet})
 assert.deepEqual([u.trophies,u.streak,u.wins,u.daily.won],[500,4,0,false])
})
test('a ranked win over the computer counts as both, and pays the same coins without trophies',()=>{
 const u=player({trophies:100}),win=settle(u,fight({cpu:true,difficulty:'spar',worth:{win:0,lose:0}}),NOW)
 assert.deepEqual([win.trophies,win.coins],[0,COINS.win.bronze+COINS.firstWin])
 assert.deepEqual([u.wins,u.progress.rankedWins,u.progress.cpuWins,u.progress.lanWins],[1,1,1,0])
 assert.deepEqual(u.progress.cleared.spar,['Caffeinated','Debug','Research'])
})
test('practice pays a little by level, rooms pay nothing, and neither uses up the first win of the day',()=>{
 const u=player()
 for(const difficulty of ['spar','rival','boss'])assert.equal(settle(u,fight({kind:'practice',cpu:true,difficulty}),NOW).coins,COINS.practice[difficulty])
 assert.deepEqual([settle(u,fight({kind:'room'}),NOW).coins,u.wins,u.streak,u.daily.won],[0,0,4,false])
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
  for(const kind of ['room','practice'])settle(u,fight({...cut,kind,cpu:kind==='practice',difficulty:'boss'}),NOW)
  assert.deepEqual([u.wins,u.streak,u.coins],[1,1,0])
  assert.equal(settle(u,fight({ended,rounds:COINS.fullFight}),NOW).firstWin,COINS.firstWin)
 }
 // A quick knockout is a full fight, however short.
 assert.equal(settle(player(),fight({rounds:1}),NOW).coins,COINS.win.bronze+COINS.firstWin)
})
test('a league pays once, even if the player gets there again',()=>{
 const u=player({trophies:silver.from-1})
 const first=settle(u,fight(),NOW)
 assert.deepEqual([first.league,first.leagueCoins,u.leagues],['silver',silver.reward,{silver:NOW}])
 // Coins go by the league the fight was fought in.
 assert.equal(first.coins,COINS.win.bronze+COINS.firstWin)
 for(let i=0;i<20;i++)settle(u,fight({won:false,worth:worth(u.trophies,u.trophies)}),NOW)
 assert.equal(u.trophies,silver.from)
 u.trophies=silver.from-1
 assert.deepEqual([settle(u,fight(),NOW).league,u.leagues],[null,{silver:NOW}])
})
test('a win can bring a league, its coins and an agent at once',()=>{
 const u=player({trophies:silver.from-1})
 u.progress.tools.claude.tokens=UNLOCKS[1].tokens
 u.unlocked.headphones=1
 const {league,unlocked}=settle(u,fight(),NOW)
 assert.deepEqual([league,unlocked,u.unlocked],['silver',['detective'],{headphones:1,detective:NOW}])
})

test('work pays by the day with today\'s numbers, and a first report unlocks the first agent',()=>{
 const u=newPlayer()
 assert.deepEqual(recordReport(u,report({tokens:1_250_000,prompts:3}),NOW),{tokens:1_250_000,coins:12,league:null,leagueCoins:0,unlocked:['headphones'],badges:['claude-first'],badgeCoins:20})
 assert.deepEqual(u.progress.tools.claude,{tokens:1_250_000,prompts:3,days:[TODAY],recent:{[TODAY]:1_250_000}})
 assert.equal(recordReport(u,report({tokens:50_000}),NOW).coins,1)
 assert.equal(u.coins,33)
})
test('each tool counts up to its own daily limit, and all of them share the coins of a day',()=>{
 const u=player(),most=USAGE.tokensADay,{claude}=u.progress.tools
 assert.deepEqual([most-1,most,most].map(tokens=>recordReport(u,report({tokens}),NOW).tokens),[most-1,1,0])
 assert.deepEqual([claude.tokens,claude.recent[TODAY],claude.prompts,u.coins],[most,most,3,COINS.codeADay])
 const more=recordReport(u,report({tool:'codex',tokens:most*50}),NOW)
 assert.deepEqual([more.tokens,more.coins],[most,0])
 assert.equal(recordReport(u,report({day:'2026-12-23',tokens:most}),NOW).coins,COINS.codeADay)
 assert.equal(claude.tokens,2*most)
})
test('small reports pay the same as one large one',()=>{
 const a=player(),b=player()
 for(let i=0;i<30;i++)recordReport(a,report({tool:i%2?'claude':'codex',tokens:50_000}),NOW)
 recordReport(b,report({tokens:1_500_000}),NOW)
 assert.deepEqual([a.coins,b.coins,codeCoins(a,TODAY)],[15,15,15])
})
test('a day counts from two weeks back until tomorrow, and not from before the account',()=>{
 const day=n=>dayOf(NOW+n*DAY),w=USAGE.window
 assert.deepEqual([-w-1,-w,-1,0,1,2].map(n=>isOpen(day(n),NOW)),[false,true,true,true,true,false])
 assert.deepEqual([-6,-5,-4].map(n=>isOpen(day(n),NOW,NOW-4*DAY)),[false,true,true])
 const u=player()
 for(const d of [day(-w-1),day(2),'0001-01-01','9999-12-31'])assert.equal(recordReport(u,report({day:d,tokens:1e6}),NOW),null)
 assert.deepEqual([u.coins,u.progress.tools.claude.tokens,u.progress.tools.claude.days],[0,0,[]])
})
test('a day keeps its limit for as long as it can be reported, and is on the page for longer',()=>{
 const u=player(),first=dayOf(NOW-USAGE.window*DAY),full=report({day:first,tokens:USAGE.tokensADay}),{claude}=u.progress.tools
 recordReport(u,full,NOW)
 assert.deepEqual([recordReport(u,full,NOW).tokens,u.coins],[0,COINS.codeADay])
 assert(KEEP.recent>=USAGE.window)
 const later=NOW+(KEEP.recent-USAGE.window)*DAY,use=at=>recordReport(u,report({day:dayOf(at),tokens:5}),at)
 use(later)
 assert.deepEqual(Object.keys(claude.recent),[first,dayOf(later)])
 use(later+DAY)
 assert.deepEqual(Object.keys(claude.recent),[dayOf(later),dayOf(later+DAY)])
 assert.deepEqual([claude.days.length,claude.tokens],[3,USAGE.tokensADay+10])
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
 u.coins=LEVELS.costs[2]-1
 assert.equal(upgradeProblem(u,'barista',4),'You need 1 more coin')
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
