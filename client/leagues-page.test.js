import test from 'node:test'
import assert from 'node:assert/strict'
import {historyHtml,roadHtml} from './leagues-page.js'

const text=html=>html.replace(/<\/(t[dhr]|small|dt|dd|h3|p|li)>/g,' ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim()
test('the road shows where a player is, what they have passed and what each league brings',()=>{
 const cards=roadHtml(412).split('<li ').slice(1)
 assert.equal(cards.length,6)
 assert.deepEqual(cards.map(c=>c.includes('You are here')),[false,true,false,false,false,false])
 assert.deepEqual(cards.map(c=>c.includes(', reached</span>')),[true,false,false,false,false,false])
 assert.deepEqual(cards.map(c=>c.match(/data-land="(\w+)"/)[1]),['bronze','silver','gold','platinum','diamond','champion'])
 assert.match(text(cards[2]),/Gold From 700 trophies A win \+30 trophies \+14 coins A loss −23 trophies For reaching it 400 coins, once Can be unlocked/)
 assert.doesNotMatch(roadHtml(null),/You are here|reached</)
})
test('names of other players are escaped',()=>{
 const fight={at:0,kind:'ranked',won:true,trophies:30,ended:null,foe:{name:'<img src=x>',trophies:0}}
 assert.doesNotMatch(historyHtml([fight],0),/<img/)
})
test('no fights yet',()=>assert.equal(text(historyHtml([],0)),'No fights yet.'))
