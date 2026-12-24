import test from 'node:test'
import assert from 'node:assert/strict'
import {newPlayer} from '../shared/player.js'
import {again,endOf,resultLines,worthText} from './result.js'

const won={won:true,trophies:30,coins:37,firstWin:25,league:null,leagueCoins:0,unlocked:[],badges:[],badgeCoins:0}
const fight=(result,more={})=>({kind:'ranked',winner:0,round:8,p:[{name:'Me'},{name:'Ada'}],result,...more})
const lines=(g,trophies=442)=>resultLines(g,{...newPlayer(),trophies}).map(l=>l.more?l.text+' | '+l.more:l.text)

test('what a ranked fight is worth, before it',()=>{
 assert.deepEqual(worthText(412,8),['Against a player: win about +30, lose about −15.','Against the computer: +15 or −8, 8 of 10 left today.'])
 assert.deepEqual(worthText(0,10),['Against a player: win about +30, lose nothing.','Against the computer: +15, 10 of 10 left today.'])
 assert.equal(worthText(412,0)[1],'Against the computer: coins only, until tomorrow.')
})
test('a win says what it brought, and why there are more coins',()=>{
 assert.deepEqual(lines(fight(won)),['+30 trophies | You have 442. 258 to Gold.','+37 coins | 25 of them for your first ranked win today.'])
})
test('a win that reaches a league shows it with its agent and badge',()=>{
 assert.deepEqual(lines(fight({...won,firstWin:0,coins:12,league:'gold',leagueCoins:400,unlocked:['hardhat'],badges:['reach-gold']}),712),
  ['+30 trophies | You have 712. 488 to Platinum.','+12 coins','You reached Gold | +400 coins','New agent: Hard-hat | Press to see it in action.','Badge: Gold Standard | Reach Gold. +100 coins'])
})
test('a loss, and a loss that costs nothing',()=>{
 assert.deepEqual(lines(fight({...won,won:false,trophies:-15,coins:0,firstWin:0},{winner:1}),397),['−15 trophies | You have 397. 303 to Gold.'])
 assert.deepEqual(lines(fight({...won,won:false,trophies:0,coins:0,firstWin:0},{winner:1}),300),['No trophies lost | Nobody falls out of Silver.'])
})
test('a win without coins or trophies says why',()=>{
 const none={...won,trophies:0,coins:0,firstWin:0}
 assert.deepEqual(lines(fight(none,{solo:true,worth:{win:0,lose:0}})),['No trophies | Only 10 fights a day against the computer move them.','No coins | You have today’s 200 already.'])
 assert.deepEqual(lines(fight({...won,coins:0,firstWin:0},{ended:'left',round:1}))[1],'No coins | The fight ended before round 3.')
 const room='A friendly fight | The fight itself brings no trophies or coins.'
 assert.deepEqual(lines(fight(none,{kind:'room'})),[room])
 assert.deepEqual(lines(fight({...none,badges:['lan-champion']},{kind:'room'})),[room,'Badge: Head to Head | Win a fight against another player. +50 coins'])
})
test('how a fight ended',()=>{
 assert.deepEqual([fight(won),fight(won,{ended:'left'}),fight(won,{ended:'time',winner:1}),fight(won,{winner:2}),fight(won,{ended:'left',winner:1})].map(endOf),
  ['Victory!','Ada left. Victory!','You ran out of time. Defeat','Draw','Defeat'])
})
test('the gold button after a fight',()=>{
 const label=(g,mode='online',rivals=null)=>again({winner:0,...g},{mode,rivals}).label
 assert.equal(label({kind:'ranked'}),'Fight again')
 assert.equal(label({kind:'room'}),'Back to the arena')
 assert.equal(label({kind:'practice'}),'Next opponents')
 assert.equal(label({kind:'practice',winner:1}),'Try again')
 assert.equal(label({kind:'practice',tutorial:true}),'Ranked fight')
 assert.equal(label({kind:'practice',tutorial:true},'visitor'),'Log in with GitHub')
 assert.equal(label({kind:'practice',tutorial:true},'practice'),'Practice')
})
