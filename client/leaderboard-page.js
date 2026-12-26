// The Leaderboard page: the best three on a podium, who is just ahead of the player, and everyone below.
import {leagueOf} from '../shared/league.js'
import {drawArena} from './art/arenas.js'
import {crown,shield} from './icons.js'
import {btn,count,countries,countryName,esc,mini,plural,titleOf,write} from './ui.js'
import {isPlayer,WORDS} from './words.js'

const PODIUM=3,SHORT=10,PATIENCE=150 // ms
const PLACES=['First','Second','Third']
const cup=n=>'<span class="cup">'+shield(leagueOf(n).id)+'<span>'+count(n)+'</span></span>'
const YOU=' <span class="pill">You</span>'
export function podiumHtml(board){
 return '<ol class="podium-steps">'+PLACES.map((place,i)=>{
  const x=board[i]
  return '<li class="p'+(i+1)+(x?x.you?' you':'':' free')+'">'+(x?'<span class="stander">'+(i?'':crown())+mini(x.agent)+'</span>':'<span class="stander" aria-hidden="true">?</span>')
   +'<div class="step"><span class="sr">'+place+' place</span><i aria-hidden="true">'+(x?.rank??i+1)+'</i><b>'+(x?esc(x.name):'Free')+'</b>'+(x?.you?YOU:'')+(x?titleOf(x.title)+cup(x.trophies):'<small>Nobody yet</small>')+'</div></li>'
 }).join('')+'</ol>'
}
const row=(x,you)=>'<tr class="'+leagueOf(x.trophies).id+(you?' you':'')+'"><td class="rank">'+(x.rank??'–')+'</td><td class="who">'+mini(x.agent)+'<span><b>'+esc(x.name)+'</b>'+(you?YOU:'')+titleOf(x.title)+'</span></td><td class="where">'+countryName(x.country)+'</td><td class="num wins">'+count(x.wins)+'</td><td class="num">'+cup(x.trophies)+'</td></tr>'
// The rows to show: the first ones, and the player's own with a neighbour on each side. null is a gap.
export function boardRows(board,all){
 const at=board.findIndex(x=>x.you)
 if(all||board.length<=SHORT+2)return board
 return at<SHORT?board.slice(0,Math.max(SHORT,at+2)):[...board.slice(0,SHORT),...(at-1>SHORT?[null]:[]),...board.slice(Math.max(SHORT,at-1),at+2)]
}
const GAP='<tr class="gap"><td colspan="5"><span class="sr">Some players left out</span>⋯</td></tr>'
// Where the player stands, and what the next place takes.
export function chaseText({board,rank,total}){
 if(!rank)return 'Win a ranked fight to get a place on this list.'
 const at=board.findIndex(x=>x.you),me=board[at],ahead=board.slice(0,at<0?undefined:at).findLast(x=>!me||x.trophies>me.trophies)
 if(!me)return 'You are number '+count(rank)+' of '+count(total)+'. The first '+count(board.length)+' are listed here.'
 if(ahead)return plural(ahead.trophies-me.trophies+1,'more trophy','more trophies')+' and you pass '+ahead.name+'.'
 if(board.some(x=>!x.you&&x.trophies===me.trophies))return 'You share first place. One more win and it is yours alone.'
 const behind=board.find(x=>x.trophies<me.trophies)
 return behind?'You lead by '+plural(me.trophies-behind.trophies,'trophy','trophies')+'. Stay sharp.':'You are at the top. Nobody is close.'
}
export function boardHtml(last,{me,country,player,all=false}){
 const {board,rank,total}=last,where=countryName(country),own=player&&(!country||country===me.country),mine={...me,agent:me.team?.[0]}
 if(!board.length)return '<p class="chase open"><span>Nobody'+(where?' from '+where:'')+' has won a ranked fight yet.'+(own?' Be the first.':'')+'</span>'+btn('view:arena',player?'Ranked fight':'Go to the arena','gold')+'</p>'
 const rows=boardRows(board,all).slice(PODIUM),below=own&&!board.some(x=>x.you)
 return (own?'<p class="chase">'+(rank?'<b>#'+count(rank)+'</b>':'')+'<span>'+esc(chaseText(last))+'</span>'+btn('view:arena',rank?'Fight on':'Ranked fight','gold')+'</p>':'')
  +(rows.length||below?'<table class="ranks"><thead><tr><th>Rank</th><th>Player</th><th class="where">Country</th><th class="num wins">Wins</th><th class="num">Trophies</th></tr></thead><tbody>'+rows.map(x=>x?row(x,x.you):GAP).join('')
   +(below?(rank?GAP:'')+row({...mine,rank},true):'')+'</tbody></table>':'')
  +(boardRows(board).filter(Boolean).length<board.length?'<button class="more" data-do="allranks">Show '+(all?'fewer':(total>board.length?'the first ':'all ')+board.length)+'</button>':'')
  +(total>board.length?'<p class="total">'+count(total)+' players have won a ranked fight.</p>':'')
}
export function createLeaderboardPage(root,{ask}){
 const $=s=>root.querySelector(s)
 // country: '' is everyone. asked: what the list on screen belongs to, so it is fetched again only when it changes.
 // last: the answer on screen, and shown the country it is about.
 let state=null,country='',asked='',open=false,all=false,last=null,shown=''
 function tabs(){
  const mine=state.me.country,tab=(code,label)=>'<button data-do="board:'+code+'" aria-pressed="'+(country===code)+'">'+label+'</button>'
  return tab('','Everyone')+(mine?tab(mine,countryName(mine)):isPlayer(state.mode)?btn('profile','Choose your country'):'')
   +'<label>Another country <select id="board-country"><option value="">Choose…</option>'+countries().map(([code,name])=>'<option value="'+code+'"'+(code===country&&code!==mine?' selected':'')+'>'+name+'</option>').join('')+'</select></label>'
 }
 function showBoard(){
  const {me,mode}=state
  $('.podium').hidden=false
  $('.podium').classList.remove('waiting')
  drawArena($('.podium canvas'),leagueOf(last.board[0]?.trophies??0).id)
  write($('.podium-places'),podiumHtml(last.board))
  write($('#board-list'),boardHtml(last,{me,country,player:isPlayer(mode),all}))
 }
 async function fetchBoard(){
  const {me}=state,want=[country,me.trophies,me.wins,me.name,me.title,me.country,me.team[0]].join()
  if(want===asked)return
  asked=want
  // The old list is not about this country. A quick answer replaces it at once, and a slow one leaves "Loading".
  const slow=(!last||shown!==country)&&setTimeout(()=>{
   if(asked!==want)return
   $('.podium').classList.add('waiting')
   write($('#board-list'),'<p class="'+(last?'sr':'none')+'">Loading…</p>')
  },PATIENCE)
  try{
   const answer=await ask({act:'board',...(country&&{country})})
   if(asked!==want)return
   last=answer;shown=country
   showBoard()
  }catch{
   if(asked!==want)return
   asked='';last=null
   $('.podium').hidden=true
   write($('#board-list'),'<p class="none">The leaderboard didn’t load.</p>'+btn('retry','Try again'))
  }finally{clearTimeout(slow)}
 }
 function render(next){
  state=next
  if(!open)return
  const practice=state.mode==='practice'
  write($('.lead'),practice?'Solo practice has no trophies, so there is no leaderboard here.':WORDS[state.mode].board)
  $('.tabs').hidden=$('#board-list').hidden=practice
  $('.podium').hidden=practice||!last
  if(practice)return
  write($('.tabs'),tabs())
  fetchBoard()
 }
 function show(code){country=code;all=false;render(state)}
 root.addEventListener('change',e=>{if(e.target.id==='board-country')show(e.target.value||'')})
 return {render,show,start(){open=true;asked='';render(state)},stop(){open=false},retry(){asked='';fetchBoard()},toggleAll(){all=!all;showBoard()}}
}
