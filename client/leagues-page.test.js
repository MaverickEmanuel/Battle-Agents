import test from 'node:test'
import assert from 'node:assert/strict'
import {boardHtml,boardRows,historyHtml} from './leagues-page.js'

const row=(rank,more={})=>({rank,name:'P'+rank,title:'',country:'',trophies:1000-rank,wins:5,...more})
const me={name:'Ada',title:'',country:'IT',trophies:40,wins:2}
const text=html=>html.replace(/<\/t[dhr]>/g,' ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim()
const long=at=>Array.from({length:30},(_,i)=>row(i+1,i===at?{you:true}:{}))
const ranks=list=>list.map(x=>x?.rank??null)

test('a long leaderboard shows the top and the player with their neighbours',()=>{
 assert.deepEqual(ranks(boardRows(long(-1))),[1,2,3,4,5,6,7,8,9,10])
 assert.deepEqual(ranks(boardRows(long(3))),[1,2,3,4,5,6,7,8,9,10])
 assert.deepEqual(ranks(boardRows(long(9))),[1,2,3,4,5,6,7,8,9,10,11])
 assert.deepEqual(ranks(boardRows(long(20))),[1,2,3,4,5,6,7,8,9,10,null,20,21,22])
 assert.deepEqual(ranks(boardRows(long(29))),[1,2,3,4,5,6,7,8,9,10,null,29,30])
 assert.equal(boardRows(long(20),true).length,30)
 assert.equal(boardRows(long(11).slice(0,12)).length,12)
})
test('the leaderboard shows leagues, countries and titles',()=>{
 const html=boardHtml({board:[row(1,{name:'Ada_L',title:'lan-champion',country:'IT',trophies:2600}),row(2,{you:true})],rank:2,total:2},{me,country:'',player:true})
 assert.equal(text(html),'Rank Player Trophies Country Wins 1 Ada_L Head to Head 2,600 Italy 5 2 P2 You 998 5')
 assert.match(html,/data-league="champion"|shield/)
})
test('someone below the list, or without a ranked win, is shown under it',()=>{
 const show=(rank,opts={})=>text(boardHtml({board:[row(1)],rank,total:300},{me,country:'',player:true,...opts}))
 assert.match(show(140),/140 Ada You 40 Italy 2 300 players have won a ranked fight\.$/)
 assert.match(show(null),/Win a ranked fight to get a rank\. – Ada You 40 Italy 2/)
 assert.doesNotMatch(show(null,{country:'FR'}),/Ada/)
 assert.doesNotMatch(show(null,{player:false}),/Ada/)
})
test('an empty leaderboard says so',()=>{
 const show=(country,player=true)=>text(boardHtml({board:[],rank:null,total:0},{me,country,player}))
 assert.deepEqual([show(''),show('IT'),show('FR'),show('',false)],['Nobody has won a ranked fight yet. Be the first.','Nobody from Italy has won a ranked fight yet. Be the first.','Nobody from France has won a ranked fight yet.','Nobody has won a ranked fight yet.'])
})
test('names of other players are escaped',()=>{
 const foe={name:'<img src=x>',trophies:0},fight={at:0,kind:'ranked',won:true,trophies:30,ended:null,foe}
 assert.doesNotMatch(boardHtml({board:[row(1,{name:'<img src=x>'})],rank:null,total:1},{me,country:'',player:false}),/<img/)
 assert.doesNotMatch(historyHtml([fight],0),/<img/)
})
test('no fights yet',()=>assert.equal(text(historyHtml([],0)),'No fights yet.'))
