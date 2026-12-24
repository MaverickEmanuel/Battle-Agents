import test from 'node:test'
import assert from 'node:assert/strict'
import {createNews} from './news.js'

const DAY=864e5,now=100*DAY
const box=()=>{const kept=new Map();return {get:k=>kept.get(k)??null,set:(k,v)=>kept.set(k,v)}}
const badges=news=>news.take('badge').map(a=>a.name)

test('a browser that has never seen this player only tells of the last day',()=>{
 const news=createNews(box())
 news.notice({unlocked:{hardhat:now-5*DAY,headphones:now-1000},earned:{'warm-up':now-5*DAY,'week-one':now-1000}},now)
 assert.deepEqual([news.take('agent'),badges(news)],[['headphones'],['Week One']])
})
test('each agent and badge is told once, also after a reload',()=>{
 const storage=box(),me={unlocked:{headphones:now},earned:{'warm-up':now}},news=createNews(storage)
 news.notice(me,now);news.notice(me,now)
 assert.deepEqual([news.take('agent'),badges(news)],[['headphones'],['Warm-up']])
 news.notice(me,now)
 assert.deepEqual([news.take('agent'),badges(news)],[[],[]])
 const later=createNews(storage)
 later.notice({unlocked:{headphones:now,gamer:now-9*DAY},earned:me.earned},now)
 assert.deepEqual([later.take('agent'),badges(later)],[['gamer'],[]],'news from while the page was closed')
})
test('what the panel after a fight has shown isn’t told again',()=>{
 const news=createNews(box())
 news.shown({},{unlocked:['headphones'],badges:['warm-up']})
 news.notice({unlocked:{headphones:now},earned:{'warm-up':now}},now)
 assert.deepEqual([news.take('agent'),badges(news)],[[],[]])
})
test('two players on one browser each get their own news',()=>{
 const storage=box(),first=createNews(storage)
 first.notice({created:1,unlocked:{headphones:now-9*DAY},earned:{}},now)
 const other={created:2,unlocked:{gamer:now-9*DAY,headphones:now},earned:{}},second=createNews(storage)
 second.notice(other,now)
 assert.deepEqual(second.take('agent'),['headphones'])
 first.notice(other,now)
 assert.deepEqual(first.take('agent'),[])
})
