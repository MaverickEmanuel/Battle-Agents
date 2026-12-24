// The landing page: a silent battle on a loop, how to join and play, the leagues and the three families.
import {agents,FAMILIES,STARTERS} from '../shared/agents.js'
import {HARNESSES,TOOLS} from '../shared/harnesses.js'
import {LEAGUES,TROPHIES,UNLOCKS} from '../shared/settings.js'
import {createArena} from './art/arena.js'
import {demoTurn} from './art/demo.js'
import {draw} from './art/field.js'
import {commandHtml,pasteOf} from './connect-page.js'
import {coin,icon,shield,trophy} from './icons.js'
import {amount,bar,btn,count,mini,write} from './ui.js'
import {WORDS} from './words.js'

const PAIRS=[['barista','tracer'],['astronomer','hardhat'],['courier','matcha'],['headphones','probe'],['gardener','gamer'],['scholar','pilot'],['nightshift','boombox'],['detective','scientist'],['janitor','rocket']]
// What each step looks like in the game. The first two differ between an online game and one at home.
const LOGIN=()=>'<span class="fake-login">Log in with GitHub</span>'
const LINE=()=>'<code>'+commandHtml(pasteOf('claude'),{game:location.origin,key:'x'},false)+'</code>'
const NAME=()=>'<span class="fake-login">Ada_L</span>'
const TOOLS_BY_THEMSELVES=()=>TOOLS.map(t=>'<span class="pill">'+HARNESSES[t].name+' '+icon('tick')+'</span>').join('')
const PLAY=[
 {title:'Fight for trophies',text:'Lead a team of three. Both sides pick in secret, so win by guessing what comes next. Wins lift you into higher leagues.',
  thing:()=>'<span class="gain">+'+TROPHIES.stake+trophy()+'</span>'+shield('bronze')+'<span aria-hidden="true">▸</span>'+shield('silver')+'<span aria-hidden="true">▸</span>'+shield('gold')},
 {title:'Unlock and upgrade agents',text:'You start with '+STARTERS.length+'. The other '+(agents.length-STARTERS.length)+' need work in their own tool and a league. Coins from wins make every agent stronger.',
  thing:()=>mini('hardhat')+'<span class="demo-needs"><span>'+bar(.62,'An example: 62%')+'<small>'+amount(UNLOCKS[2].tokens)+' new tokens</small></span><span>'+bar(.4,'An example: 40%')+'<small>Reach Gold</small></span></span>'+coin()}
]
const stepsFor=(mode,join)=>[...join.map((s,i)=>({...s,thing:(mode==='online'||mode==='visitor'?[LOGIN,LINE]:[NAME,TOOLS_BY_THEMSELVES])[i]})),...PLAY]
export function createLanding(root){
 const $=s=>root.querySelector(s),scene=$('.scene'),field=scene.querySelector('canvas')
 draw(field)
 const arena=createArena(scene,field),calm=matchMedia('(prefers-reduced-motion: reduce)')
 let run=0,at=0
 arena.set(PAIRS[0],[false,false])
 $('.small-road').innerHTML=LEAGUES.map(l=>'<li>'+shield(l.id)+'<b>'+l.name+'</b><small>'+(l.from?count(l.from)+' trophies':'Start')+'</small></li>').join('')
 $('.families').innerHTML=Object.entries(FAMILIES).map(([k,f])=>'<div class="crew" style="--tint:'+f.tint+'"><h3>'+f.name+'</h3><p>Unlocked by using '+HARNESSES[f.harness].name+'</p><div>'
  +agents.filter(a=>a.family===k).map(a=>'<a href="#agents/'+a.id+'" title="'+a.name+'" aria-label="'+a.name+'">'+mini(a.id)+'</a>').join('')+'</div></div>').join('')
 const wait=ms=>new Promise(done=>setTimeout(done,ms))
 async function battle(){
  const mine=++run
  while(mine===run){
   const [a,b]=PAIRS[at++%PAIRS.length]
   // A quick hit, a shield going up, then a power move into that shield.
   for(const turn of [()=>demoTurn(a,0,{foe:b}),()=>demoTurn(b,2,{side:1,foe:a}),()=>demoTurn(a,1,{mode:'shield',foe:b})]){
    const {side,chars,guards,ev}=turn()
    arena.set(chars,guards)
    await wait(700)
    if(mine!==run)return
    if(!await arena.play(side,ev))return
   }
   await wait(900)
  }
 }
 return {
  render({mode},loginUrl){
   const {main,second,note,how,join}=WORDS[mode],to=main.href==='/login'?loginUrl:main.href
   write($('.hero-go'),'<a id="play" class="play" href="'+to+'">'+main.label+'</a>'+(second?btn(second.act,second.label):''))
   $('.hero-note').textContent=note
   $('.how').textContent=how
   write($('.steps'),stepsFor(mode,join).map(s=>'<li><div><h3>'+s.title+'</h3><p>'+s.text+'</p></div><div class="thing" aria-hidden="true">'+s.thing()+'</div></li>').join(''))
   write($('.pitch-end'),'<a class="play again" href="'+to+'">'+main.label+'</a><p><a href="https://github.com/MaverickEmanuel/Battle-Agents">Source on GitHub</a></p>')
  },
  start(){
   arena.layout()
   if(!calm.matches)battle().catch(error=>console.warn('Could not play the battle.',error))
  },
  stop(){run++;arena.release()}
 }
}
