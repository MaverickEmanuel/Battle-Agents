import test from 'node:test'
import assert from 'node:assert/strict'
import {boardHtml,boardRows,chaseText,podiumHtml} from './leaderboard-page.js'

const row=(rank,more={})=>({rank,name:'P'+rank,title:'',country:'',trophies:1000-rank,wins:5,agent:'barista',...more})
const me={name:'Ada',title:'',country:'IT',trophies:40,wins:2,team:['tracer','barista','astronomer']}
const text=html=>html.replace(/<\/(t[dhr]|b|i|p|span|button|small)>/g,' ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim()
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
test('the podium has the best three, and shows a place nobody has taken yet',()=>{
 const html=podiumHtml([row(1,{name:'Ada_L',title:'night-owl',trophies:2600,agent:'rocket'}),row(1,{name:'Bob',trophies:2600,agent:'probe',you:true})])
 assert.equal(text(html),'First place 1 Ada_L Night Owl 2,600 ? Second place 1 Bob You 2,600 Third place 3 Free Nobody yet'.replace('? Second place 1 Bob You 2,600','Second place 1 Bob You 2,600 ?'))
 assert.deepEqual([...html.matchAll(/data-agent="(\w+)"/g)].map(m=>m[1]),['rocket','probe'])
 assert.equal(html.match(/crown/g).length,1)
})
test('the list goes on after the podium, with leagues, countries and titles',()=>{
 const board=[row(1),row(2),row(3),row(4,{name:'Ada_L',title:'night-owl',country:'IT',trophies:900}),row(5,{you:true,trophies:880})]
 const html=boardHtml({board,rank:5,total:5},{me,country:'',player:true})
 assert.equal(text(html),'#5 21 more trophies and you pass Ada_L. Fight on Rank Player Country Wins Trophies 4 Ada_L Night Owl Italy 5 900 5 P5 You 5 880')
 assert.match(html,/<tr class="gold you">/)
})
test('what the next place takes',()=>{
 const at=(trophies,rank=2)=>chaseText({board:[row(1,{name:'Bob',trophies:900}),row(2,{name:'Eve',trophies}),row(rank,{trophies:800,you:true})],rank,total:3})
 assert.equal(at(850,3),'51 more trophies and you pass Eve.')
 assert.equal(at(800),'101 more trophies and you pass Bob.')
 assert.equal(chaseText({board:[row(1,{trophies:900,you:true}),row(2,{trophies:899})],rank:1,total:2}),'You lead by 1 trophy. Stay sharp.')
 assert.equal(chaseText({board:[row(1,{you:true})],rank:1,total:1}),'You are at the top. Nobody is close.')
 assert.equal(chaseText({board:[row(1,{trophies:500}),row(1,{trophies:500,you:true}),row(3,{trophies:460})],rank:1,total:3}),'You share first place. One more win and it is yours alone.')
 assert.equal(chaseText({board:long(-1),rank:140,total:300}),'You are number 140 of 300. The first 30 are listed here.')
 assert.equal(chaseText({board:long(-1),rank:null,total:300}),'Win a ranked fight to get a place on this list.')
})
test('a long list is cut, and can be cut again',()=>{
 const button=(n,all)=>boardHtml({board:long(-1).slice(0,n),rank:null,total:n},{me,country:'',player:false,all}).match(/allranks">(.*?)</)?.[1]
 assert.deepEqual([button(30,false),button(30,true),button(12,false),button(12,true)],['Show all 30','Show fewer',undefined,undefined])
})
test('someone below the list, or without a ranked win, is shown under it',()=>{
 const show=(rank,opts={})=>text(boardHtml({board:[row(1)],rank,total:300},{me,country:'',player:true,...opts}))
 assert.match(show(140),/140 Ada You Italy 2 40 300 players have won a ranked fight\.$/)
 assert.match(show(null),/^Win a ranked fight to get a place on this list\. Ranked fight .*– Ada You Italy 2 40/)
 assert.doesNotMatch(show(null,{country:'FR'}),/Ada/)
 assert.doesNotMatch(show(null,{player:false}),/Ada/)
})
test('an empty leaderboard says so, and leads to the arena',()=>{
 const show=(country,player=true)=>text(boardHtml({board:[],rank:null,total:0},{me,country,player}))
 assert.deepEqual([show(''),show('IT'),show('FR'),show('',false)],['Nobody has won a ranked fight yet. Be the first. Ranked fight','Nobody from Italy has won a ranked fight yet. Be the first. Ranked fight','Nobody from France has won a ranked fight yet. Ranked fight','Nobody has won a ranked fight yet. Go to the arena'])
})
test('names of other players are escaped',()=>{
 const name='<img src=x>',board=[1,2,3,4].map(n=>row(n,{name})).concat(row(5,{you:true}))
 assert.doesNotMatch(podiumHtml(board)+boardHtml({board,rank:5,total:5},{me,country:'',player:true}),/<img/)
})
