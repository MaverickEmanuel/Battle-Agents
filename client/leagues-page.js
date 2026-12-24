// The Leagues page: the road from Bronze to Champion, the leaderboard, and the player's last fights.
import {agent} from '../shared/agents.js'
import {leagueOf} from '../shared/league.js'
import {TROPHIES} from '../shared/settings.js'
import {coin,shield,trophy} from './icons.js'
import {pastFight,road,whereIs} from './road.js'
import {bar,btn,count,countries,countryName,esc,mini,titleOf,write} from './ui.js'
import {isPlayer,WORDS} from './words.js'

export function roadHtml(trophies){
 return '<ol class="road">'+road(trophies).map(l=>'<li class="'+l.state+'">'+(l.state==='here'?'<span class="here">You are here</span>':'')+shield(l.id)
  +'<h3>'+l.name+'</h3><p class="from">'+(l.from?'From '+count(l.from)+' trophies':'Everyone starts here')+'</p>'
  +'<dl><div><dt>A win</dt><dd>+'+l.win+' '+trophy()+'<span class="sr">trophies</span> +'+l.coins+' '+coin()+'<span class="sr">coins</span></dd></div><div><dt>A loss</dt><dd>−'+l.lose+' '+trophy()+'<span class="sr">trophies</span></dd></div>'
  +'<div><dt>Reward</dt><dd>'+(l.reward?count(l.reward)+' '+coin()+'<span class="sr">coins, once</span>':'None')+'</dd></div></dl>'
  +'<div class="opens">'+(l.opens.length?'<small>Opens</small><span>'+l.opens.map(id=>'<a href="#agents/'+id+'" title="'+agent(id).name+'" aria-label="'+agent(id).name+'">'+mini(id)+'</a>').join('')+'</span>':'<small>The top of the swarm</small>')+'</div></li>').join('')+'</ol>'
}
const row=(x,you)=>'<tr'+(you?' class="you"':'')+'><td class="rank">'+(x.rank??'–')+'</td><td><b>'+esc(x.name)+'</b>'+titleOf(x.title)+(you?' <span class="pill">You</span>':'')+'</td><td class="num"><span class="cup">'+shield(leagueOf(x.trophies).id)+'<span>'+count(x.trophies)+'</span>'+'</span></td><td class="where">'+countryName(x.country)+'</td><td class="num">'+count(x.wins)+'</td></tr>'
const SHORT=10
// The rows to show: the first ones, and the player's own with a neighbour on each side. null is a gap.
export function boardRows(board,all){
 const at=board.findIndex(x=>x.you)
 if(all||board.length<=SHORT+2)return board
 return at<SHORT?board.slice(0,Math.max(SHORT,at+2)):[...board.slice(0,SHORT),...(at-1>SHORT?[null]:[]),...board.slice(Math.max(SHORT,at-1),at+2)]
}
const GAP='<tr class="gap"><td colspan="5"><span class="sr">Some players left out</span>⋯</td></tr>'
export function boardHtml({board,rank,total},{me,country,player,all=false}){
 const where=countryName(country),own=player&&(!country||country===me.country),rows=boardRows(board,all)
 if(!board.length)return '<p class="none">Nobody'+(where?' from '+where:'')+' has won a ranked fight yet.'+(own?' Be the first.':'')+'</p>'
 return '<div class="log-box"><table><thead><tr><th>Rank</th><th>Player</th><th class="num">Trophies</th><th class="where">Country</th><th class="num">Wins</th></tr></thead><tbody>'+rows.map(x=>x?row(x,x.you):GAP).join('')
  +(own&&!board.some(x=>x.you)?(rank?GAP:'<tr class="gap"><td colspan="5">Win a ranked fight to get a rank.</td></tr>')+row({...me,rank},true):'')+'</tbody></table></div>'
  +(rows.length<board.length?'<button class="more" data-do="allranks">Show '+(total>board.length?'the first '+board.length:'all '+board.length)+'</button>':'')
  +(total>board.length?'<p class="total">'+count(total)+' players have won a ranked fight.</p>':'')
}
export const historyHtml=(list,now)=>!list.length?'<p class="none">No fights yet.</p>':'<div class="log-box"><table><thead><tr><th>Opponent</th><th>Result</th><th class="num">Trophies</th><th class="where">When</th></tr></thead><tbody>'
 +list.map(h=>{const f=pastFight(h,now);return '<tr><td><span class="cup">'+(f.league?shield(f.league):'')+'<b>'+esc(f.foe)+'</b></span><small class="when">'+f.when+'</small></td><td class="'+f.outcome.toLowerCase()+'">'+f.outcome+(f.why?'<small>'+f.why+'</small>':'')+'</td><td class="num">'+f.trophies+'</td><td class="where">'+f.when+'</td></tr>'}).join('')+'</tbody></table></div>'

export function createLeaguesPage(root,{ask}){
 const $=s=>root.querySelector(s)
 // country: '' is everyone. asked: what the lists on screen belong to, so they are fetched again only when it changes.
 let state=null,country='',asked='',open=false,all=false,last=null
 function tabs(){
  const {me}=state,mine=me.country,tab=(code,label)=>'<button data-do="board:'+code+'" aria-pressed="'+(country===code)+'">'+label+'</button>'
  return tab('','Everyone')+(mine?tab(mine,countryName(mine)):isPlayer(state.mode)?btn('profile','Choose your country'):'')
   +'<label>Another country <select id="board-country"><option value="">Choose…</option>'+countries().map(([code,name])=>'<option value="'+code+'"'+(code===country&&code!==mine?' selected':'')+'>'+name+'</option>').join('')+'</select></label>'
 }
 const showBoard=()=>write($('#board-list'),boardHtml(last,{me:state.me,country,player:isPlayer(state.mode),all}))
 async function fetchLists(){
  const {me,mode}=state,want=[country,me.trophies,me.wins,me.name,me.title,me.country].join()
  if(want===asked)return
  asked=want
  const still=()=>asked===want,failed=()=>{if(still())asked=''}
  await Promise.all([
   ask({act:'board',...(country&&{country})}).then(x=>{if(still()){last=x;showBoard()}},()=>{failed();write($('#board-list'),'<p class="none">The leaderboard didn’t load.</p>'+btn('retry','Try again'))}),
   isPlayer(mode)&&ask({act:'history'}).then(x=>{if(still())write($('#fights-list'),historyHtml(x.history,Date.now()))},failed)
  ])
 }
 function render(next){
  state=next
  if(!open)return
  const {me,mode}=state,player=isPlayer(mode),{league,part,text}=whereIs(me.trophies)
  write($('.league-now'),player?shield(league.id)+'<div><b>'+league.name+'</b><small>'+count(me.trophies)+' trophies</small></div><div class="to-next">'+bar(part,text)+'<small>'+text+'</small></div>':'')
  $('.league-now').hidden=!player
  write($('.league-note'),WORDS[mode].leagues)
  write($('#road'),roadHtml(player?me.trophies:null))
  $('#board-part').hidden=mode==='practice'
  $('#fights-part').hidden=!player
  if(mode==='practice')return
  write($('#board-tabs'),tabs())
  fetchLists()
 }
 root.addEventListener('change',e=>{if(e.target.id==='board-country')show(e.target.value||'')})
 function show(code){country=code;all=false;render(state)}
 $('.league-rule').textContent='These numbers are for a player with as many trophies as you. Beating someone with more brings more, up to '+TROPHIES.most+', and losing to them costs less. Once you have reached a league, you never fall out of it.'
 return {render,show,start(){open=true;asked='';render(state)},stop(){open=false},retry(){asked='';fetchLists()},showAll(){all=true;showBoard()}}
}
