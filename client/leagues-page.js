// The Leagues page: the road from Bronze to Champion, each with its own valley, and the player's last fights.
import {agent} from '../shared/agents.js'
import {TROPHIES} from '../shared/settings.js'
import {drawArena} from './art/arenas.js'
import {coin,icon,shield,trophy} from './icons.js'
import {pastFight,road,whereIs} from './road.js'
import {bar,btn,count,esc,mini,plural,write} from './ui.js'
import {isPlayer,WORDS} from './words.js'

const pay=(n,unit,said)=>n+' '+unit()+'<span class="sr">'+said+'</span>'
export function roadHtml(trophies){
 return '<ol class="road">'+road(trophies).map(l=>'<li class="'+l.id+' '+l.state+'">'+(l.state==='here'?'<span class="here">You are here</span>':'')
  +'<div class="land"><canvas data-land="'+l.id+'" aria-hidden="true"></canvas></div>'+shield(l.id)
  +'<h3>'+l.name+(l.state==='done'?icon('tick')+'<span class="sr">, reached</span>':'')+'</h3><p class="from">'+(l.from?'From '+count(l.from)+' trophies':'Everyone starts here')+'</p>'
  +'<dl><div><dt>A win</dt><dd>+'+pay(l.win,trophy,'trophies')+' +'+pay(l.coins,coin,'coins')+'</dd></div><div><dt>A loss</dt><dd>−'+pay(l.lose,trophy,'trophies')+'</dd></div>'
  +'<div><dt>For reaching it</dt><dd>'+(l.reward?pay(count(l.reward),coin,'coins, once'):'–')+'</dd></div></dl>'
  +'<div class="opens">'+(l.opens.length?'<small>Can be unlocked</small><span>'+l.opens.map(id=>'<a href="#agents/'+id+'" title="'+agent(id).name+'" aria-label="'+agent(id).name+'">'+mini(id)+'</a>').join('')+'</span>':'<small>The top of the swarm</small>')+'</div></li>').join('')+'</ol>'
}
export const historyHtml=(list,now)=>!list.length?'<p class="none">No fights yet.</p>':'<div class="log-box"><table><thead><tr><th>Opponent</th><th>Result</th><th class="num">Trophies</th><th class="where">When</th></tr></thead><tbody>'
 +list.map(h=>{const f=pastFight(h,now);return '<tr><td><span class="cup">'+(f.league?shield(f.league):'')+'<b>'+esc(f.foe)+'</b></span><small class="when">'+f.when+'</small></td><td class="'+f.outcome.toLowerCase()+'">'+f.outcome+(f.why?'<small>'+f.why+'</small>':'')+'<small class="narrow">'+f.trophies+(/\d/.test(f.trophies)?trophy():'')+'</small></td><td class="num">'+f.trophies+'</td><td class="where">'+f.when+'</td></tr>'}).join('')+'</tbody></table></div>'

export function createLeaguesPage(root,{ask}){
 const $=s=>root.querySelector(s)
 // asked: which trophies and wins the fights on screen belong to, so they are fetched again only after another one.
 let state=null,asked='',open=false
 async function fetchFights(){
  const {trophies,wins}=state.me,want=trophies+','+wins
  if(want===asked)return
  asked=want
  try{
   const {history}=await ask({act:'history'})
   if(asked===want)write($('#fights-list'),historyHtml(history,Date.now()))
  }catch{
   if(asked!==want)return
   asked=''
   write($('#fights-list'),'<p class="none">Your fights didn’t load.</p>'+btn('refights','Try again'))
  }
 }
 function render(next){
  state=next
  if(!open)return
  const {me,mode}=state,player=isPlayer(mode),{league,part,text}=whereIs(me.trophies)
  write($('.league-now'),player?shield(league.id)+'<div><b>'+league.name+'</b><small>'+plural(me.trophies,'trophy','trophies')+'</small></div><div class="to-next">'+bar(part,text)+'<small>'+text+'</small></div>'+btn('view:arena','Fight','gold'):'')
  $('.league-now').hidden=!player
  write($('.league-note'),WORDS[mode].leagues)
  write($('#road'),roadHtml(player?me.trophies:null))
  for(const canvas of root.querySelectorAll('[data-land]'))drawArena(canvas,canvas.dataset.land)
  $('#fights-part').hidden=!player
  if(player)fetchFights()
 }
 $('.league-rule').textContent='The trophies above are for a fight against someone with as many as you. Beating someone with more brings more, up to '+TROPHIES.most+', and losing to them costs less.'
 return {render,start(){open=true;asked='';render(state)},stop(){open=false},retry(){asked='';fetchFights()}}
}
