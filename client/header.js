// The top of every page: the bee, the pages, and what the player has. On phones the pages are a bar at the bottom.
import {coin,glyph,icon,shield} from './icons.js'
import {leagueOf} from '../shared/league.js'
import {upgradable} from './goals.js'
import {esc,mini,plural,short,write} from './ui.js'
import {isPlayer,pageName,PAGES} from './words.js'

const $=s=>document.querySelector(s)
$('header').insertAdjacentHTML('beforebegin','<button class="skip" data-do="skip">Skip to content</button>')
$('nav').innerHTML=Object.entries(PAGES).map(([page,name])=>'<a href="#'+page+'">'+glyph(page)+'<span>'+name+'</span></a>').join('')
$('#help').innerHTML=glyph('guide')+'<span class="sr">How to play</span>'
$('link[rel=icon]').href='data:image/svg+xml,'+encodeURIComponent($('.bee').outerHTML)

// Shows a number, and lets it jump when it has changed.
function amount(el,n){
 const text=short(n),old=el.textContent
 if(old===text)return
 el.textContent=text
 if(old)el.animate?.([{transform:'none'},{transform:'translateY(-5px) scale(1.25)',color:'#fff'},{transform:'none'}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:420,easing:'cubic-bezier(.2,1.6,.4,1)'})
}
export function renderHeader({me,mode},loginUrl){
 const player=isPlayer(mode),league=leagueOf(me.trophies),ready=player?upgradable(me).length:0,purse=$('#purse')
 $('#login').hidden=mode!=='visitor'
 $('#login').href=loginUrl
 purse.hidden=!player
 if(!purse.firstChild)purse.innerHTML='<a class="cups" href="#leagues"><i></i><b></b></a><a class="coins" href="#agents">'+coin()+'<b></b></a><button id="user" data-do="profile"></button>'
 const [cups,coins,user]=purse.children
 write(cups.querySelector('i'),shield(league.id))
 cups.title=league.name
 cups.setAttribute('aria-label',league.name+', '+plural(me.trophies,'trophy','trophies'))
 coins.title=plural(me.coins,'coin')+'. Upgrade your agents with them.'
 coins.setAttribute('aria-label',plural(me.coins,'coin'))
 amount(cups.querySelector('b'),me.trophies);amount(coins.querySelector('b'),me.coins)
 write(user,mini(me.team[0])+'<span>'+esc(me.name)+'</span>')
 user.setAttribute('aria-label',me.name+', your account')
 write($('nav [href="#agents"] span'),'Agents'+(ready?'<i class="dot" title="You can upgrade an agent"><span class="sr"> (an upgrade is ready)</span></i>':''))
}
// The Arena has a second one, beside the other sounds.
export function showMusic(on){
 $('#music').innerHTML=glyph(on?'music':'silence')
 $('#arena-music').innerHTML=icon('music')+'Music '+(on?'on':'off')
 $('#music').title='Turn the music '+(on?'off':'on')
 $('#music').setAttribute('aria-pressed',on)
}
// It is this player's turn, and they are on another page. seconds: left to pick, or null.
export const countDown=seconds=>write($('nav [href="#arena"] span'),'Arena'+(seconds==null?'':'<i class="turn'+(seconds<=5?' short':'')+'"><span class="sr">. Your turn, seconds left: </span>'+seconds+'</i>'))
export function markPage(view){
 $('#page-name').textContent=pageName(view)
 for(const a of document.querySelectorAll('nav a,#help')){
  if(a.hash==='#'+view)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 }
}
