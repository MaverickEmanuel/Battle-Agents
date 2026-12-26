import test from 'node:test'
import assert from 'node:assert/strict'
import {accountDialog,badgeNews,disconnectDialog,friendDialog,giveUpDialog,inviteDialog,joinDialog,loginClosedDialog,practiceDialog} from './dialogs.js'
import {tabTitle,WORDS} from './words.js'
import {achievements} from '../shared/achievements.js'
import {newPlayer} from '../shared/player.js'

const said=(mode,state)=>Object.values(WORDS[mode]).map(x=>typeof x==='function'?x(state):typeof x==='object'?JSON.stringify(x):x).join('\n')
const LOCAL=/Wi-Fi|\bhost\b|Play\.command|LAN\b/
const buttons=html=>[...html.matchAll(/data-do="([^"]+)"/g)].map(x=>x[1])
const text=html=>html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()

test('an online game never talks about Wi-Fi, a host or Play.command',()=>{
 for(const mode of ['online','visitor'])assert.doesNotMatch(said(mode,{}),LOCAL)
 for(const a of achievements)assert.doesNotMatch(a.rule,LOCAL)
 assert.match(said('local',{local:false}),/Same Wi-Fi/)
})
test('the page says where to look when the game is gone',()=>{
 assert.deepEqual([WORDS.local.lost({local:true}),WORDS.local.lost({local:false}),WORDS.online.lost({})],
  ['Reconnecting… Check that the game is still running on this computer.','Reconnecting… Check that the game is still running on the host’s computer.','Reconnecting…'])
})
test('the account dialog offers only earned titles, and logging out only online',()=>{
 const me={...newPlayer(),name:'Ada_L',title:'warm-up',country:'IT',earned:{'warm-up':1}}
 const [title,first]=accountDialog({...me,earned:{}},{first:true,online:true}),[,mine]=accountDialog(me,{online:true}),[,local]=accountDialog(me)
 assert.deepEqual([buttons(mine),buttons(local),buttons(first),title],[['save','logout'],['save'],['save'],'Choose your name'])
 assert.deepEqual([...mine.matchAll(/<option value="([^"]*)" selected/g)].map(x=>x[1]),['IT','warm-up'])
 assert.match(first,/value="Ada_L"/)
 assert.doesNotMatch(first,/title-sel/)
})
test('a country that was changed says when it can change again',()=>{
 const now=Date.UTC(2026,11,24),show=countryAt=>accountDialog({...newPlayer(),name:'Ada',country:'IT',countryAt},{now})[1]
 assert.match(show(now-864e5),/<select id="country" disabled>[^]*You can change it again on 22 January\.|<select id="country" disabled>[^]*You can change it again on January 22\./)
 assert.doesNotMatch(show(0),/disabled/)
})
test('someone who isn’t on the list is told so, and can still practice',()=>{
 const [title,html]=loginClosedDialog()
 assert.deepEqual([title,buttons(html)],['Not open to everyone yet',['try','ok']])
 assert.match(text(html),/your GitHub account isn’t on the list\. No account was made\./)
})
test('an invite leads to the room, or to logging in first',()=>{
 const actions=([title,html])=>[title,buttons(html)[0]]
 assert.deepEqual([actions(joinDialog('0FFCD0','Barista')),actions(inviteDialog('0FFCD0'))],[['Join room 0FFCD0','joinroom'],['Join room 0FFCD0','login']])
})
test('open rooms come first, and there is one gold button',()=>{
 const team=['barista','tracer','astronomer'],[,html]=friendDialog(team,[{code:'0FFCD0',host:'<b>',title:''}])
 assert.deepEqual(buttons(html),['quickjoin:0FFCD0','create','connect'])
 for(const rooms of [[],[{code:'0FFCD0',host:'Ada',title:''},{code:'1FFCD0',host:'Bo',title:''}]])assert.equal(friendDialog(team,rooms)[1].match(/class="gold"/g).length,1)
 assert.match(html,/Fight &#60;b&#62;/)
})
test('practice starts with one press on a level, and shows coins only where they count',()=>{
 const show=(pays,chosen=false)=>practiceDialog({difficulty:'rival',foes:['probe','pilot','matcha'],chosen,pays})[1]
 assert.deepEqual(buttons(show(true)),['solo:spar','solo:rival','solo:boss'])
 assert.deepEqual(buttons(show(true,true)),['solo:spar','solo:rival','solo:boss','ladder'])
 assert.match(text(show(true)),/Spar 1 Easy\..*Rival 2 .*Boss 4 .*The coins are for a win\./)
 assert.doesNotMatch(show(false),/coins/)
 assert.deepEqual([...show(true).matchAll(/<option value="(\w+)" selected/g)].map(x=>x[1]),['probe','pilot','matcha'])
})
test('disconnecting says what stops and what stays',()=>{
 assert.match(text(disconnectDialog(1)[1]),/^Your computer stops counting until you paste the new line on it\. The old key stops working at once\./)
 assert.match(text(disconnectDialog(1,true)[1]),/The old key stops working at once\. You are also logged out everywhere but here\./)
 assert.doesNotMatch(text(disconnectDialog(1)[1]),/logged out/)
 assert.match(text(disconnectDialog(3)[1]),/^Your 3 computers stop counting until you paste the new line on each of them\..*You keep everything that has counted\./)
})
test('where something would be lost, the gold button keeps it',()=>{
 const gold=html=>html.match(/class="gold" data-do="([^"]+)"/)[1]
 assert.deepEqual([gold(disconnectDialog(2)[1]),gold(giveUpDialog({p:[{},{name:'Bo'}]})[1])],['ok','ok'])
})
test('the browser tab says whose turn it is, then the page',()=>{
 assert.deepEqual([tabTitle('leagues'),tabTitle('guide'),tabTitle('home'),tabTitle('arena',true)],['Leagues · SwarmBrawl','How to play · SwarmBrawl','SwarmBrawl','Your turn · Arena · SwarmBrawl'])
})
test('new badges in one line',()=>{
 const some=achievements.filter(a=>['warm-up','week-one'].includes(a.id))
 assert.equal(badgeNews(some.slice(0,1)),'New badge: Warm-up. +20 coins')
 assert.equal(badgeNews(some),'2 new badges. +70 coins')
})
