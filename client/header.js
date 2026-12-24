// The top of every page: the four pages, and what the player has.
import {coin,shield} from './icons.js'
import {leagueOf} from '../shared/league.js'
import {upgradable} from './goals.js'
import {count,esc} from './ui.js'
import {isPlayer} from './words.js'

const $=s=>document.querySelector(s)
export function renderHeader({me,mode},loginUrl){
 const player=isPlayer(mode),league=leagueOf(me.trophies),ready=player?upgradable(me).length:0
 $('#login').hidden=mode!=='visitor'
 $('#login').href=loginUrl
 $('#purse').hidden=!player
 $('#purse').innerHTML='<a href="#leagues" aria-label="'+league.name+', '+count(me.trophies)+' trophies" title="'+league.name+'">'+shield(league.id)+'<b>'+count(me.trophies)+'</b></a>'
  +'<a href="#agents" aria-label="'+count(me.coins)+' coins" title="Coins. Upgrade your agents with them.">'+coin()+'<b>'+count(me.coins)+'</b></a>'
  +'<button id="user" data-do="profile" aria-label="'+esc(me.name)+', your account">'+esc(me.name)+'</button>'
 $('nav [href="#agents"]').innerHTML='Agents'+(ready?'<i class="dot" title="You can upgrade an agent"><span class="sr"> (an upgrade is ready)</span></i>':'')
}
export function markPage(view){
 for(const a of document.querySelectorAll('nav a')){
  if(a.hash==='#'+view)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 }
}
