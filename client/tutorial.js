// The tutorial fight, played inside this page. The server never hears about it, apart from "seen it".
// tutorial-script.js decides what Beta does and what each tip says. This file runs the fight and shows the tips.
import {createPractice} from './practice.js'
import {tabStore} from './store.js'
import {BETA,BETA_HP,betaPick,FOE,GUIDED,LIMIT,momentOf,PLAYERS,tipFor} from './tutorial-script.js'

const KEY='tutorialFight'
export function tutorialFight(){
 const engine=createPractice({cpu:betaPick,foe:FOE,setUp(g){for(const a of g.p[1].team)a.hp=BETA_HP}})
 return b=>{
  const v=engine(b)
  if(v.game&&v.game.winner==null&&v.game.round>=LIMIT)Object.assign(v.game,{winner:0,ended:'limit'})
  return v
 }
}
const CHOICES=/^(move|agentin|change|keep)\b/
export function createTutorial({storage=tabStore}={}){
 // picks: the player's so far. Beta always does the same in the same position, so they are enough to rebuild a fight.
 let engine=null,game=null,picks=[],told={},count=0,code='',inside=''
 // only: the one button that works in a guided round, or null when the player is free to choose.
 let only=null,button=null,shown=null
 const save=()=>storage.set(KEY,JSON.stringify({picks,told}))
 function take(v){inside=v.game?.code;game=v.game&&{...v.game,code,tutorial:true}}
 function start(){
  engine=tutorialFight();picks=[];told={};code='tutorial-'+ ++count
  take(engine({act:'solo',team:PLAYERS,cpu:BETA}))
 }
 function pick({agent,move,round}){
  if(!game||game.winner!=null||round!==game.round)return
  take(engine({act:'pick',agent,move,round,code:inside}))
  picks.push([agent,move])
 }
 function stop(){engine=game=null;storage.remove(KEY)}
 // Moves the hole in the dimmed page over the suggested button.
 function aim(){
  const hole=shown.querySelector('#spot')
  if(!only||!button?.offsetParent)return
  const b=button.getBoundingClientRect(),p=shown.getBoundingClientRect()
  Object.assign(hole.style,{left:b.left-p.left+'px',top:b.top-p.top+'px',width:b.width+'px',height:b.height+'px'})
 }
 // On a phone the next step can be off screen. Someone at the keyboard starts from it, unless they are somewhere on this page.
 function reveal(){
  if(!game||!shown?.offsetParent)return
  if(!document.activeElement.offsetParent)button?.focus({preventScroll:true})
  // The speech bubble stays at the top of the screen, so the button has to end up below it.
  shown.style.setProperty('--under-tip',(shown.querySelector('.tip')?.offsetHeight??0)+30+'px')
  ;(button||shown.querySelector(game.winner==null?'#controls':'#controls .gold')).scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
 }
 return {
  reveal,
  start(){start();save();return game},
  pick(b){pick(b);save();return game},
  stop,
  get game(){return game},
  // While a round plays, nothing covers it.
  hush(){only=null;shown?.classList.remove('guided','coached')},
  // After a refresh: play the same picks again. Anything unreadable is dropped.
  resume(){
   const saved=storage.get(KEY)
   if(!saved)return
   try{
    const old=JSON.parse(saved)
    start()
    for(const [agent,move] of old.picks)pick({agent,move,round:game.round})
    told={...old.told}
   }catch{stop()}
  },
  allows:k=>!only||k===only||!CHOICES.test(k),
  // Puts the tip in its speech bubble, and marks the suggested button wherever that is on the page.
  // In a guided round the other choices are switched off, and everything but the button and the tip is dimmed.
  show(box,page,{chosen,picking}){
   const tip=game&&tipFor(game,{chosen,picking:!!picking,told})
   if(tip&&!told[tip.id]){told[tip.id]=momentOf(game,!!picking);save()}
   const html=tip?'<div class="tip"><b>'+tip.title+'</b><p>'+tip.text+'</p><p class="todo">'+tip.todo+'</p></div>':''
   for(const el of page.querySelectorAll('.suggested'))el.classList.remove('suggested')
   button=tip?.point?page.querySelector('[data-do="'+tip.point+'"]'):null
   button?.classList.add('suggested')
   only=tip?.only&&button&&!button.disabled?tip.point:null
   if(only)for(const el of page.querySelectorAll('[data-do]'))if(!this.allows(el.dataset.do))el.disabled=true
   page.classList.toggle('coached',!!tip)
   page.classList.toggle('guided',!!only)
   page.classList.toggle('early',!!tip&&game.round<GUIDED&&!told.context)
   box.classList.toggle('asking',!!picking)
   if(!shown){shown=page;new ResizeObserver(aim).observe(page)}
   aim()
   // Only a new tip is written, so screen readers say each one once.
   if(box.shown===html)return
   box.innerHTML=html;box.shown=html
   reveal()
  }
 }
}
