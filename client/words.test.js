import test from 'node:test'
import assert from 'node:assert/strict'
import {boardList,inviteDialog,joinDialog,nameDialog} from './dialogs.js'
import {WORDS} from './words.js'
import {achievements} from '../shared/achievements.js'

const KEY='0123456789abcdef0123456789abcdef'
const said=(mode,state)=>Object.values(WORDS[mode]).map(x=>typeof x==='function'?x(state,'https://play.test'):x).join('\n')
const LOCAL=/Wi-Fi|\bhost\b|Play\.command|LAN\b/

test('an online game never talks about Wi-Fi, a host or Play.command',()=>{
 for(const mode of ['online','visitor'])assert.doesNotMatch(said(mode,{me:{tracker:KEY}}),LOCAL)
 for(const a of achievements)assert.doesNotMatch(a.rule,LOCAL)
 assert.match(said('local',{local:false,me:{tracker:KEY}}),/same Wi-Fi[^]*It sends the host/)
})
test('the tracker command names the game and this player, and only where it is needed',()=>{
 const command='node server/track.js https://play.test '+KEY
 for(const [mode,state,there] of [['online',{},true],['local',{local:false},true],['local',{local:true},false],['visitor',{},false],['practice',{},false]])
  assert.equal(WORDS[mode].progress({...state,me:{tracker:KEY}},'https://play.test').includes(command),there,mode)
 assert.match(WORDS.online.progress({me:{tracker:KEY}},'https://play.test'),/Node 22\.13/)
})
test('the page says where to look when the game is gone',()=>{
 assert.deepEqual([WORDS.local.lost({local:true}),WORDS.local.lost({local:false}),WORDS.online.lost({})],
  ['Reconnecting… Check that the game is still running on this computer.','Reconnecting… Check that the game is still running on the host’s computer.','Reconnecting…'])
})
test('the leaderboard shows the rank of someone who has one, and says when it is empty',()=>{
 const row={name:'Ada_L',title:'lan-champion',wins:1,score:30}
 assert.equal(boardList({board:[row],rank:63}),'<p>Your rank: <b>63</b></p><ol><li>Ada_L <i class="earned-title">LAN Champion</i><span>1 win · 30 pts</span></li></ol>')
 assert.equal(boardList({board:[{...row,title:'<b>'}],rank:null}),'<ol><li>Ada_L<span>1 win · 30 pts</span></li></ol>')
 assert.match(boardList({board:[],rank:null}),/Nobody has won a fight yet/)
})
test('the name dialog offers only earned titles, and logging out only online',()=>{
 const me={name:'Ada_L',title:'warm-up',earned:{'warm-up':1}},buttons=html=>[...html.matchAll(/data-do="([^"]+)"/g)].map(x=>x[1])
 const [,mine]=nameDialog(me,{online:true}),[title,first]=nameDialog({...me,earned:{}},{first:true,online:true})
 assert.deepEqual([buttons(mine),buttons(nameDialog(me)[1]),buttons(first),title],[['save','logout'],['save'],['save'],'Choose your player name'])
 assert.deepEqual([...mine.matchAll(/<option value="([^"]*)"( selected)?/g)].map(x=>x.slice(1)),[['',undefined],['warm-up',' selected']])
 assert.match(first,/value="Ada_L"/)
})
test('an invite leads to the room, or to logging in first',()=>{
 const actions=([title,html])=>[title,html.match(/data-do="([^"]+)"/)[1]]
 assert.deepEqual([actions(joinDialog('0FFCD0','Barista')),actions(inviteDialog('0FFCD0'))],[['Join room 0FFCD0','joinroom'],['Join room 0FFCD0','login']])
})
