import test from 'node:test'
import assert from 'node:assert/strict'
import {accountDialog,badgeNews,disconnectDialog,friendDialog,giveUpDialog,inviteDialog,loginClosedDialog,newAgentsDialog,practiceDialog,roomList} from './dialogs.js'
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
test('an invite says who waits, the rules in one line, and offers practice to someone new',()=>{
 const show=(who,room={code:'0FFCD0',host:'Ada'})=>inviteDialog(room,{visitor:false,fresh:false,closed:false,team:'Barista',...who})
 const [title,html]=show({visitor:true,fresh:true})
 assert.equal(title,'Ada wants to fight you')
 assert.match(text(html),/^Pick a move in secret\. Quick beats Shield, Shield beats Power, Power beats Quick\. You have 20 seconds each round\. Log in with GitHub first\. You come straight back here\. Log in to fight Ada Practice first \(2&nbsp;minutes\) Not now$/)
 assert.deepEqual(buttons(html),['joinroom','warmup','ok'])
 assert.deepEqual(buttons(show({})[1]),['joinroom','ok'])
 assert.match(text(show({visitor:true,closed:true})[1]),/you can only log in if your GitHub name is on the list of testers\./)
 assert.equal(show({},{code:'0FFCD0'})[0],'Your friend wants to fight you')
 assert.equal(show({},{code:'0FFCD0',host:'<b>'})[0],'&#60;b&#62; wants to fight you')
})
test('open rooms come first, and there is one gold button',()=>{
 const rooms=roomList([{code:'0FFCD0',host:'<b>',title:''}])
 assert.deepEqual(buttons(rooms),['quickjoin:0FFCD0','create'])
 assert.match(rooms,/Fight &#60;b&#62;/)
 for(const list of [[],[{code:'0FFCD0',host:'Ada',title:''},{code:'1FFCD0',host:'Bo',title:''}]])assert.equal(friendDialog(['barista','tracer','astronomer'],list)[1].match(/class="gold"/g).length,1)
})
test('practice starts with one press on a level, and shows coins only where they count',()=>{
 const show=(pays,chosen=false)=>practiceDialog(newPlayer(),{foes:['probe','pilot','matcha'],chosen,pays})[1]
 assert.deepEqual(buttons(show(true)),['tutorial','solo:spar','solo:rival','solo:boss'])
 assert.deepEqual(buttons(show(true,true)),['tutorial','solo:spar','solo:rival','solo:boss','ladder'])
 assert.match(text(show(true)),/Easy · Spar 1 .*Medium · Rival 2 .*Hard · Boss 4 .*The coins are for a win\./)
 assert.doesNotMatch(show(false),/coins/)
 assert.deepEqual([...show(true).matchAll(/<option value="(\w+)" selected/g)].map(x=>x[1]),['probe','pilot','matcha'])
})
test('in the Practice box, gold is the first thing a player has not done',()=>{
 const gold=(tutored,beaten)=>{
  const me={...newPlayer(),tutored}
  for(const level of beaten)me.progress.cleared[level]=['Debug']
  return [...practiceDialog(me,{foes:[],chosen:false,pays:true})[1].matchAll(/class="gold" data-do="([^"]+)"/g)].map(x=>x[1])
 }
 assert.deepEqual(gold(false,[]),['tutorial'])
 assert.deepEqual(gold(true,[]),['solo:spar'])
 assert.deepEqual(gold(true,['spar']),['solo:rival'])
 assert.deepEqual(gold(true,['rival']),['solo:spar'])
 assert.deepEqual(gold(true,['spar','rival','boss']),['solo:boss'])
})
test('a new agent says what earned it, and can join the team at once',()=>{
 const [title,html]=newAgentsDialog(['headphones'])
 assert.equal(title,'New agent')
 assert.match(text(html),/You used 1M new tokens in Claude Code\. Add to my team/)
 assert.deepEqual(buttons(html),['use:headphones','agent:headphones'])
 assert.match(text(newAgentsDialog(['headphones','nightshift'])[1]),/You used 15M new tokens in Codex and reached Silver\. Add Headphones to my team/)
})
test('giving up says who wins, and what it costs only where it costs something',()=>{
 const say=g=>text(giveUpDialog({p:[{name:'me'},{name:'Ada'}],...g})[1])
 assert.match(say({kind:'room'}),/^Ada wins\. Keep fighting/)
 assert.match(say({kind:'ranked',worth:{win:30,lose:8}}),/^Ada wins\. You lose 8 trophies\./)
 assert.match(say({kind:'ranked',worth:{win:15,lose:0}}),/^Ada wins\. You lose no trophies\./)
})
test('disconnecting says what stops and what stays',()=>{
 assert.match(text(disconnectDialog(1)[1]),/^Your computer stops counting until you paste the new line on it\. The old key stops working at once\./)
 assert.match(text(disconnectDialog(1,true)[1]),/The old key stops working at once\. You are also logged out everywhere but here\./)
 assert.doesNotMatch(text(disconnectDialog(1)[1]),/logged out/)
 assert.equal(disconnectDialog(0,true)[0],'Log out elsewhere?')
 assert.match(text(disconnectDialog(0,true)[1]),/^You stay logged in here\. Every other browser has to log in again\. You also get a new connection key, and the old one stops working at once\. You keep everything that has counted\./)
 assert.match(text(disconnectDialog(3)[1]),/^Your 3 computers stop counting until you paste the new line on each of them\..*You keep everything that has counted\./)
})
test('where something would be lost, the gold button keeps it',()=>{
 const gold=html=>html.match(/class="gold" data-do="([^"]+)"/)[1]
 assert.deepEqual([gold(disconnectDialog(2)[1]),gold(disconnectDialog(0,true)[1]),gold(giveUpDialog({p:[{},{name:'Bo'}]})[1])],['ok','ok','ok'])
})
test('the browser tab says whose turn it is, then the page',()=>{
 assert.deepEqual([tabTitle('leagues'),tabTitle('guide'),tabTitle('home'),tabTitle('arena',true)],['Leagues · SwarmBrawl','How to play · SwarmBrawl','SwarmBrawl','Your turn · Arena · SwarmBrawl'])
})
test('new badges in one line',()=>{
 const some=achievements.filter(a=>['warm-up','week-one'].includes(a.id))
 assert.equal(badgeNews(some.slice(0,1)),'New badge: Warm-up. +20 coins')
 assert.equal(badgeNews(some),'2 new badges. +70 coins')
})
