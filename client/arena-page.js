// The Arena page around a fight: where the player stands, the first steps, which fight to start, the team, and what a
// fight brought. fight.js draws the fight itself.
import {agent,STARTERS} from '../shared/agents.js'
import {cpuTeam} from '../shared/cpu.js'
import {nextDay} from '../shared/days.js'
import {isTeam,TEAM} from '../shared/fight.js'
import {leagueOf} from '../shared/league.js'
import {levelOf} from '../shared/player.js'
import {today} from '../shared/rewards.js'
import {COINS} from '../shared/settings.js'
import {hasAgent} from '../shared/unlocks.js'
import {drawArena} from './art/arenas.js'
import {stageOf,STAGES} from './art/stages/index.js'
import {agentCard,movesLine} from './cards.js'
import {cutOff,makesRoom,teamOrder,upgradable} from './goals.js'
import {levelName} from './dialogs.js'
import {coin,icon,shield,trophy} from './icons.js'
import {again,endOf,lessonOf,resultLines,whyOf,worthText} from './result.js'
import {whereIs} from './road.js'
import {nextStep,steps} from './steps.js'
import {keyFor,store} from './store.js'
import {bar,btn,esc,mini,names,plural,timeTo,write} from './ui.js'
import {isPlayer,WORDS} from './words.js'

const HIDDEN='stepsHidden'
// The steps and the fight buttons share one gold button: the next step, or this fight.
const MAIN='ranked'
const CUT_OFF='<p><b>No computer is connected</b><small>Your coding doesn’t count until you connect one.</small></p><button data-do="view:connect">Connect</button>'
export function createArenaPage(root,{arena,vfx,fight,goTo}){
 const $=s=>root.querySelector(s)
 // rivals: the computer's team in practice, or null for the next one in line. ends: when the search ends.
 // room: {code, host} of an invitation that is still open. host is missing until the game has said who it is.
 // chosen: who has been added since the last fight, and who left the team for them.
 let state=null,team=[...STARTERS],rivals=null,room=null,ends=0
 const chosen=new Map()

 function strip(){
  const {me,mode}=state
  if(!isPlayer(mode))return '<p>'+WORDS[mode].strip+'</p>'
  const {league,part,text}=whereIs(me.trophies),now=Date.now(),day=today(me,now)
  return '<a class="place" href="#leagues">'+shield(league.id)+'<span><b>'+league.name+'</b><small>'+plural(me.trophies,'trophy','trophies')+'</small></span></a>'
   +'<div class="to-next">'+bar(part,text)+'<small>'+text+'</small></div>'
   +'<div class="day-coins">'+coin()+(day.won?'<span><b>'+plural(day.coins,'coin')+' from fights today</b><small>'+COINS.fightsADay+' at most. It starts again in '+timeTo(nextDay(now),now)+'.</small></span>':'<span><b>Win a ranked fight today</b><small>for '+COINS.firstWin+' extra coins</small></span>')+'</div>'
   +(me.streak>1?'<div class="on-a-run"><b>'+me.streak+'</b><small>wins in a row</small></div>':'')
 }
 function openSteps(){
  const list=steps(state)
  if(!list.length||store.get(keyFor(HIDDEN,state.me))==='1')return []
  if(nextStep(list))return list
  store.set(keyFor(HIDDEN,state.me),'1')
  return []
 }
 function stepsCard(list){
  const {title,text,act,label}=nextStep(list),below=act===MAIN
  return '<div><h2>Getting started</h2><span class="pill">'+list.filter(s=>s.done).length+' of '+list.length+' done</span></div><p><b>'+title+'</b><small>'+text+(below?' The button is below.':'')+'</small></p>'
   +(below?'':'<button class="gold" data-do="'+act+'">'+label+'</button>')+'<button class="plain" data-do="hidesteps">Hide</button>'
 }
 const big=(act,label,lines,{gold=false,off=''}={})=>'<button class="fight-button'+(gold?' gold':'')+'" data-do="'+act+'"'+(off?' disabled':'')+'><span class="line">'+icon(act)+(off||label)+'</span>'+lines.map(l=>'<small>'+l+'</small>').join('')+'</button>'
 // For someone who came with the link to a friend's room.
 const invited=()=>room?btn('joinroom',(state.mode==='visitor'?'Log in to fight ':'Fight ')+(room.host?esc(room.host):'your friend'),'gold wide'):''
 function lobbyButtons(gold){
  const {me,mode,computerLeft}=state,off=team.length===TEAM?'':'Pick '+(TEAM-team.length)+' more'
  const practice=(lines,gold=false)=>big('practice','Practice',lines,{gold,off})
  if(mode==='practice')return practice(['Against the computer.','Pick how hard it plays.'],true)
  if(mode==='visitor')return invited()+practice([me.tutored?'Against the computer.':'Learn the rules, or go straight in.','No account needed.'],!room)+big('login','Log in with GitHub',['Fight other players for trophies.','Your coding unlocks more agents.'])
  return invited()+big('ranked','Ranked fight',worthText(me.trophies,computerLeft??0),{gold:gold&&!room,off})
   +big('friend','Play a friend',['Everyone fights at level 1.','No trophies.'],{off})+practice(['Against the computer.','No trophies, a few coins.'])
 }
 const waiting=g=>g.kind==='ranked'
  ?'<span class="invite"><b>Looking for someone near '+plural(state.me.trophies,'trophy','trophies')+'…</b><br><small id="looking"></small></span>'+btn('leave','Cancel','exit')
  :g.meant?'<span class="invite"><b>Waiting for '+esc(g.meant)+'…</b><br><small>They see it if they are still on the result. If not, send them the invite.</small></span>'+btn('copy','Copy invite')+btn('leave','Cancel','exit')
  :'<span class="invite">'+WORDS[state.mode].room+' <b>'+g.code+'</b><br><code>'+esc(link(g))+'</code>'+(state.closed?'<br><small>For now, your friend can only log in if they are on the list of testers.</small>':'')+'</span>'+btn('copy','Copy invite','gold')+btn('leave','Cancel','exit')
 function doneButtons(g){
  const {act,label}=again(g,{mode:state.mode,rivals})
  return invited()+btn(act,label,room?'':'gold')+(state.mode==='visitor'?btn('login',g.winner?'Log in with GitHub':'Log in to keep what you win'):'')+btn('leave','Back to the arena')
 }
 function controls(gold){
  const g=state.game
  if(!g)return lobbyButtons(gold)
  if(g.p.length<2)return waiting(g)
  if(g.winner!=null)return doneButtons(g)
  return fight.controls()+btn(g.kind==='practice'?'leave':'askgiveup',g.tutorial?'Skip':'Give up','exit')
 }
 const ICONS={trophy,coin,lost:trophy}
 function resultPanel(g){
  const {me,mode}=state
  if(g.tutorial)return ''
  const lesson=g.winner===1&&lessonOf(g),wants=g.again?esc(g.p[1].name)+' wants to fight again.':room?.host?esc(room.host)+' wants to fight you.':'',first=(wants?'<p class="wants"><b>'+wants+'</b></p>':'')+(lesson?'<p class="lesson">'+lesson+'</p>':'')
  if(!isPlayer(mode))return first+'<p>'+WORDS[mode].after+'</p>'
  const mine=upgradable(me).find(id=>team.includes(id)),won=resultLines(g,me)
  const {league,part,text}=whereIs(me.trophies)
  const picture=l=>l.league?shield(l.league):l.agent?mini(l.agent):ICONS[l.icon]?.()??icon(l.icon==='badge'?'board':l.icon)
  const line=l=>{
   const inside='<span class="pic">'+picture(l)+'</span><span><b>'+l.text+'</b>'+(l.more?'<small>'+l.more+'</small>':'')+'</span>'
   return l.agent?'<li><button data-do="agent:'+l.agent+'">'+inside+'<i aria-hidden="true">▸</i></button></li>':'<li class="'+l.icon+'">'+inside+'</li>'
  }
  return first+'<ul>'+won.map(line).join('')+(mine?line({icon:'up',agent:mine,text:'You can upgrade '+agent(mine).name,more:'Press to see what it gets.'}):'')+'</ul>'
   +(g.kind==='ranked'?'<div class="to-next">'+shield(league.id)+bar(part,text)+'</div>':'')
 }
 function kindOf(g){
  if(!g||g.tutorial||g.p.length<2)return ''
  const place=STAGES[stageOf(g.code)].name+'. '
  if(g.kind==='room')return place+'A friendly fight. Everyone is at level 1.'
  if(g.kind==='practice')return place+'Against the computer: '+levelName(g.difficulty)
  return place+'Ranked fight'+(!g.worth?'':g.worth.win||g.worth.lose?': win +'+g.worth.win+(g.worth.lose?', lose −'+g.worth.lose:', lose nothing'):' for coins only')
 }
 function card(id){
  const at=team.indexOf(id)
  if(!hasAgent(state.me,id))return agentCard(state.me,id,{act:'agent'})
  return agentCard(state.me,id,{act:'card',cls:at<0?'':'selected place',attrs:(at<0?'':'data-place="'+(at+1)+'" ')+'aria-pressed="'+(at>=0)+'"',
   extra:movesLine(id,levelOf(state.me,id))})
 }
 function stage(g){
  if(g?.p.length===2)return fight.show(g)
  fight.clear()
  arena.release()
  arena.set([team[0]??null,null],[false,false])
  arena.bench(0,team.slice(1).map(id=>({id})))
  arena.bench(1,[])
  vfx.setMatchup(team[0]?agent(team[0]).type:null,null)
 }
 function render(next){
  if(next.game?.looking!=null&&next!==state)ends=Date.now()+next.game.looking
  state=next
  if(state.game?.winner===null)chosen.clear()
  const {me,mode,game:g}=state,two=g?.p.length===2,done=g?.winner!=null,why=done&&whyOf(g),list=g||room?[]:openSteps(),lone=!g&&!list.length&&cutOff(state)
  const show=(s,on,html)=>{$(s).hidden=!on;if(on&&html!=null)write($(s),html)}
  drawArena($('.scene>canvas'),leagueOf(me.trophies).id)
  show('#strip',!g,g?null:strip())
  show('#steps',list.length>0||lone,list.length?stepsCard(list):lone?CUT_OFF:null)
  $('#steps').ariaLabel=lone?'Not connected':'Getting started'
  stage(g)
  goTo(two&&!g.tutorial?g.code:null)
  show('#teams',two)
  show('#turn',two&&!done)
  show('#clock',two&&!done&&!g.solo)
  $('#stage').innerHTML=done?'<div class="result">'+endOf(g)+(why?'<small>'+esc(why)+'</small>':'')+'</div>':two?'':'<div class="vs">'+(!g?'VS':g.kind==='ranked'?'Looking…':'Waiting…')+'</div><div class="unknown" aria-hidden="true">?</div>'
  const panel=done?resultPanel(g):''
  show('#result',!!panel,panel)
  $('#controls').innerHTML=controls(!list.length||nextStep(list)?.act===MAIN)
  $('#kind').textContent=kindOf(g)
  show('#lobby',!g)
  if(!g){
   $('#picked').textContent=team.length+' of '+TEAM
   $('#cards').innerHTML=teamOrder(me).map(card).join('')
  }
  $('#history').innerHTML=two?fight.history():''
  root.dataset.mode=mode
 }
 // Adds an agent to the team or takes it out. Returns who had to make room, if anyone did.
 function toggle(id){
  const had=team.includes(id),out=had||team.length<TEAM?undefined:makesRoom(state.me,team,chosen,id)
  team=had?team.filter(x=>x!==id):[...team.filter(x=>x!==out),id]
  if(!had)chosen.set(id,out)
  if(!isPlayer(state.mode))store.set('team',JSON.stringify(team))
  return out
 }
 const link=g=>state.url+'/?room='+g.code
 const foes=()=>cpuTeam(rivals,state.me.progress.cpuWins,team)
 return {
  render,link,foes,toggle,
  redate(){if(!state.game)write($('#strip'),strip())},
  get team(){return team},
  get room(){return room},
  set room(next){room=next},
  get rivals(){return rivals},
  enter(me,mode){
   let last=me.team
   if(!isPlayer(mode))try{last=JSON.parse(store.get('team'))}catch{/* unreadable: the starters */}
   team=isTeam(last)&&last.every(id=>hasAgent(me,id))?[...last]:[...STARTERS]
   chosen.clear()
  },
  setRival(place,id){
   const list=foes(),had=list.indexOf(id)
   if(had>=0)list[had]=list[place]
   list[place]=id
   rivals=list
  },
  against(id){rivals=[id,...foes().filter(x=>x!==id)].slice(0,TEAM)},
  ladder(){rivals=null},
  bring:id=>team.includes(id)?undefined:toggle(id),
  payload:()=>({team,cpu:rivals??undefined}),
  hideSteps(){store.set(keyFor(HIDDEN,state.me),'1')},
  names:()=>names(team),
  tick(){
   const el=$('#looking'),left=Math.ceil((ends-Date.now())/1000)
   if(el)el.textContent=left>0?'A computer opponent steps in after '+left+(left===1?' second.':' seconds.'):'A computer opponent is on its way.'
  }
 }
}
