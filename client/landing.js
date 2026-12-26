// The landing page: one world from the sky down to the treasure. A banner with a fight that never ends, how to join and
// play, the leagues, the three families and a last way in.
import {agents,FAMILIES,STARTERS} from '../shared/agents.js'
import {HARNESSES,TOOLS} from '../shared/harnesses.js'
import {LEAGUES,TROPHIES,UNLOCKS} from '../shared/settings.js'
import {createEarth} from './art/home-earth.js'
import {createHero} from './art/home-hero.js'
import {commandHtml,pasteOf} from './connect-page.js'
import {coin,icon,shield,trophy} from './icons.js'
import {amount,bar,btn,count,mini,names,write} from './ui.js'
import {WORDS} from './words.js'

// What each step looks like in the game. The first two differ between an online game and one at home.
const TEAM=()=>'<span aria-hidden="true">▸</span><span class="team-of-three">'+STARTERS.map(id=>mini(id)).join('')+'</span>'
const LOGIN=()=>'<span class="fake-login">Log in with GitHub</span>'+TEAM()
const LINE=()=>'<code>'+commandHtml(pasteOf('claude'),{game:location.origin,key:'x'},false)+'</code>'
const NAME=()=>'<span class="fake-login">Ada_L</span>'+TEAM()
const TOOLS_BY_THEMSELVES=()=>TOOLS.map(t=>'<span class="pill">'+HARNESSES[t].name+' '+icon('tick')+'</span>').join('')
const PLAY=[
 {title:'Fight for trophies',text:'Lead a team of three. Both sides pick in secret, so win by guessing what comes next. Wins lift you into higher leagues.',
  thing:()=>'<span class="bout">'+mini('courier')+mini('matcha')+'</span><span class="gain">+'+TROPHIES.stake+trophy()+'</span>'+shield('bronze')+'<span aria-hidden="true">▸</span>'+shield('silver')+'<span aria-hidden="true">▸</span>'+shield('gold')},
 {title:'Unlock and upgrade agents',text:'You start with '+STARTERS.length+'. The other '+(agents.length-STARTERS.length)+' need work in their own tool and a league. Coins from wins make every agent stronger.',
  thing:()=>mini('hardhat')+'<span class="demo-needs"><span>'+bar(.62,'An example: 62%')+'<small>'+amount(UNLOCKS[2].tokens)+' new tokens</small></span><span>'+bar(.4,'An example: 40%')+'<small>Reach Gold</small></span></span>'+coin()}
]
const stepsFor=(mode,join)=>[...join.map((s,i)=>({...s,thing:(mode==='online'||mode==='visitor'?[LOGIN,LINE]:[NAME,TOOLS_BY_THEMSELVES])[i]})),...PLAY]
export const goHtml=({main,second},to)=>'<a id="play" class="play" href="'+to+'">'+main.label+'</a>'+(second?btn(second.act,second.label):'')
export function createLanding(root){
 const $=s=>root.querySelector(s),earth=createEarth($('.earth')),hero=createHero($('.hero'),earth.layout)
 $('.stairs').innerHTML=LEAGUES.map((l,i)=>'<li data-league="'+l.id+'" style="--n:'+(i+1)+'">'+shield(l.id)+'<b>'+l.name+'</b><small>'+(l.from?count(l.from)+' trophies':'Start')+'</small></li>').join('')
 $('.homes').innerHTML=Object.entries(FAMILIES).map(([k,f])=>'<div class="cave" data-family="'+k+'"><div class="sign" style="--tint:'+f.tint+'"><h3>'+f.name+'</h3><p>Unlocked by using '+HARNESSES[f.harness].name+'</p></div><ul class="family-row">'
  +agents.filter(a=>a.family===k).map(a=>'<li><a href="#agents/'+a.id+'">'+mini(a.id)+'<b>'+a.name+'</b></a></li>').join('')+'</ul></div>').join('')
 // The page brings its own buttons, and keeps them if they are right. One may just be pressed.
 $('.hero-go').shown=$('.hero-go').innerHTML
 $('.safe .note').insertAdjacentHTML('afterbegin',icon('lock'))
 $('.first-team').textContent=names(STARTERS)+' fight for you from the start.'
 $('.starters').innerHTML=STARTERS.map(id=>mini(id)).join('')
 return {
  render({mode},loginUrl){
   const {main,note,how,join}=WORDS[mode],to=main.href==='/login'?loginUrl:main.href
   write($('.hero-go'),goHtml(WORDS[mode],to))
   $('.hero-note').textContent=note
   $('.how').textContent=how
   write($('.steps'),stepsFor(mode,join).map(s=>'<li><div><h3>'+s.title+'</h3><p>'+s.text+'</p></div><div class="thing" aria-hidden="true">'+s.thing()+'</div></li>').join(''))
   write($('.vault-go'),'<a class="play" href="'+to+'">'+main.label+'</a>')
  },
  start(){root.classList.add('drawn');hero.start();earth.wake(true)},
  stop(){hero.stop();earth.wake(false)}
 }
}
