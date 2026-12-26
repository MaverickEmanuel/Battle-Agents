// The Agents page: every fighter, owned or not, what it can do, what it needs, and a stage that plays its real attacks.
import {agents,agent,FAMILIES,isAgent,STARTERS,TYPES} from '../shared/agents.js'
import {damageOf,QUICK,RULES,SHIELD} from '../shared/fight.js'
import {HARNESSES} from '../shared/harnesses.js'
import {leagueOf} from '../shared/league.js'
import {levelOf} from '../shared/player.js'
import {upgradeCost} from '../shared/rewards.js'
import {COINS,LEVELS} from '../shared/settings.js'
import {hasAgent,joinLevel,unlockFor} from '../shared/unlocks.js'
import {createArena} from './art/arena.js'
import {answerTurn,demoTurn} from './art/demo.js'
import {drawArena} from './art/arenas.js'
import {moveOf,ready} from './art/sheets.js'
import {agentCard,movesLine,priceLine} from './cards.js'
import {agentAction,cutOff,estimate,goalRows,sorted,SORTS,winsLeft} from './goals.js'
import {coin,crown,icon,shield} from './icons.js'
import {statsOf} from './stats.js'
import {amount,bar,count,localDay,mini,tag,write} from './ui.js'
import {isPlayer} from './words.js'

const SLOTS=['Quick','Power','Shield']
const MODES=[['plain','On its own'],['shield','Into a shield']]
const PARTY=1600 // ms
// team(): the player's team now. sounds(ev,answerType): what to play at each beat of an attack.
export function createAgentsPage(root,{team,sounds}){
 const $=s=>root.querySelector(s),scene=$('.scene')
 drawArena(scene.querySelector('canvas'))
 const arena=createArena(scene,scene.querySelector('canvas'))
 const filters={family:'',type:'',owned:'',sort:'family'}
 let current=STARTERS[0],move=null,mode='plain',state=null,run=0,before=null
 const options=list=>list.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')
 const choice=(key,label,list)=>'<label>'+label+' <select data-filter="'+key+'">'+options(list)+'</select></label>'
 $('.filters').innerHTML=choice('sort','Sort by',Object.entries(SORTS))+choice('family','Family',[['','All'],...Object.entries(FAMILIES).map(([k,f])=>[k,f.name])])
  +choice('type','Element',[['','All'],...TYPES.map(t=>[t,t])])+choice('owned','Show',[['','All'],['yes','Unlocked'],['no','Locked']])

 const mine=()=>!!state&&hasAgent(state.me,current)
 const level=()=>!state?1:mine()?levelOf(state.me,current):joinLevel(state.me)
 function rest(){
  const {chars}=demoTurn(current,0)
  arena.release()
  arena.set(chars,[false,false])
 }
 const can=k=>k==='plain'||move!==SHIELD
 function renderMoves(){
  const x=agent(current)
  write($('.dex-moves'),x.moves.map((m,i)=>'<button data-do="dexmove:'+i+'" class="'+(i===move?'on':'')+'" aria-pressed="'+(i===move)+'"><span class="kbd">'+(i+1)+'</span><span>'+m.name+'</span><small>'
   +SLOTS[i]+' · '+(i===SHIELD?'hits back ':'')+damageOf(x.id,i,level())+(i===SHIELD?'':' damage')+'</small></button>').join(''))
  write($('.dex-modes'),MODES.map(([k,n])=>'<button data-do="dexmode:'+k+'" aria-pressed="'+(k===mode)+'"'+(can(k)?'':' disabled')+'>'+n+'</button>').join(''))
 }
 function say(text){$('.dex-line').textContent=text}
 async function describe(){
  const mine=run
  if(move==null)return say('Pick a move to see it in action.')
  try{await ready}catch{return say('')}
  if(mine!==run)return
  say(moveOf(current,move).line+(mode==='shield'?move===QUICK?' Here, it smashes a shield for extra damage.':' Here, a shield stops it and hits back.':''))
 }
 async function perform(turn){
  const mine=run
  arena.set(turn.chars,turn.guards)
  const answer=agent(turn.chars[1-turn.side]).type
  return await arena.play(turn.side,turn.ev,sounds(turn.ev,answer))&&mine===run
 }
 async function play(){
  run++
  rest()
  renderMoves()
  describe()
  const mine=run
  try{
   const done=await perform(demoTurn(current,move,{mode}))
   // A shield only makes sense once something hits it.
   if(done&&move===2)await perform(answerTurn(current))
   if(mine===run)rest()
  }catch(error){console.warn('Could not play the attack.',error)}
 }
 const width=part=>'width:'+(part*100).toFixed(1)+'%'
 // from: the level before, just after an upgrade. The bars then grow from there.
 function statRows(levels,from){
  const old=from&&statsOf(current,from)
  return '<dl class="stats">'+statsOf(current,level()).map((s,i)=>'<div><dt>'+s.label+'</dt><dd><span class="stat" aria-hidden="true">'
   +(levels&&s.gain?'<i class="gain" style="'+width(s.nextPart)+'"></i>':'')+'<i class="now" style="'+width(s.part)+(old?';--from:'+(old[i].part*100).toFixed(1)+'%':'')+'"></i>'
   +(s.key==='hp'?'':'<i class="average" style="left:'+(s.averagePart*100).toFixed(1)+'%"></i>')+'</span><b>'+s.value+'</b>'
   +(levels?'<small>'+(s.gain?'+'+s.gain+'<span class="sr"> at the next level</span>':'')+'</small>':'')+'</dd></div>').join('')+'</dl>'
   +'<p class="stat-key"><span><i class="average"></i>The average agent at this level</span>'+(levels&&level()<LEVELS.max?'<span><i class="gain"></i>What level '+(level()+1)+' adds</span>':'')+'</p>'
 }
 const pips=n=>'<span class="pips" aria-hidden="true">'+Array.from({length:LEVELS.max},(_,i)=>'<i'+(i<n?' class="on"':'')+'></i>').join('')+'</span>'
 function goals(){
  const {me,mode}=state,x=agent(current),rows=goalRows(me,current),after=!rows[0].done&&!cutOff(state)&&estimate(me,current,localDay(Date.now())),wins=mode==='visitor'?'':winsLeft(me,current)
  return '<div class="goal"><h3>To unlock '+x.name+'</h3>'+rows.map(r=>'<div class="goal-row'+(r.done?' done':'')+'"><span><b>'+r.label+'</b><span>'+r.text+(r.done?icon('tick')+'<span class="sr">, done</span>':'')+'</span></span>'+bar(r.part,r.label+': '+r.text)
   +(r.key==='tokens'&&after?'<small>'+after+'</small>':r.key==='trophies'&&wins?'<small>'+wins+'</small>':'')+'</div>').join('')+'</div>'
 }
 function price(cost){
  const {me}=state
  if(cost==null)return '<div class="goal most">'+crown()+'<div><h3>The highest level</h3><p>Nothing left to upgrade.</p></div></div>'
  const enough=me.coins>=cost,have='You have '+count(me.coins)
  return '<div class="goal"><h3>To reach level '+(level()+1)+'</h3><div class="goal-row"><span><b>'+count(cost)+' coins</b><span>'+have+(enough?icon('tick')+'<span class="sr">, enough</span>':'')+'</span></span>'+bar(me.coins/cost,have+' of '+count(cost)+' coins')
   +(enough?'':'<small>A ranked win brings you '+COINS.win[leagueOf(me.trophies).id]+' coins. Coding, badges and new leagues pay too.</small>')+'</div></div>'
 }
 const stronger=()=>'<div class="goal"><h3>It can get stronger</h3><p>With an account you earn coins, and coins raise its level. Each level gives '+Math.round(RULES.growth*100)+'% more HP and damage.</p></div>'
 function renderInfo(){
  if(!state)return
  const {mode,game}=state,x=agent(current),own=mine(),n=level(),player=isPlayer(mode)
  const action=agentAction(state,current,team()),{act,label,cost,why}=action,fighting=!!game&&game.winner==null
  const from=before?.id===current&&before.level<n?before.level:0
  write($('.dex-info'),'<div class="dex-name"><h2>'+x.name+'</h2>'+tag(x.id)+'<span class="lock '+(own?'open':'shut')+'">'+(own?'Unlocked':'Locked')+'</span><small>'+x.type+' · only changes looks and sounds</small></div>'
   +'<div class="level"><b>'+(own?'Level '+n+' of '+LEVELS.max:n>1?'Joins you at level '+n:'Starts at level 1')+'</b>'+pips(n)+'</div>'
   +statRows(own&&player,from)
   +(!own?goals():player?price(upgradeCost(n)):mode==='visitor'?stronger():'')
   +'<div class="dex-go">'+(why?'<p>'+why+'</p>':'')+'<button id="dex-act" class="gold" data-do="'+act+'">'+(cost?icon('up'):'')+label+(cost?'<span class="price">'+coin()+count(cost)+'</span>':'')+'</button>'
   +(own&&cost&&!fighting?team().includes(current)?'':'<button data-do="use:'+current+'">Add to my team</button>':'')
   +(fighting?'':'<button data-do="versus:'+current+'">Practice against it</button>')+'</div>')
  $('.dex-info').classList.toggle('grew',!!from)
  $('.dex-info').classList.toggle('own',own)
  before={id:current,level:own?n:0}
 }
 function renderFamily(){
  const {family}=agent(current),{name,harness}=FAMILIES[family],{me}=state
  write($('.dex-family'),'<h3>The '+name+' family <small>Unlocks from left to right with '+HARNESSES[harness].name+'</small></h3><ol>'+agents.filter(a=>a.family===family).map(({id,name:called})=>{
   const goal=unlockFor(id),has=hasAgent(me,id)
   return '<li><button data-do="agent:'+id+'" class="'+(has?'':'unowned')+(id===current?' selected':'')+'"'+(id===current?' aria-current="true"':'')+' aria-label="'+called+(has?', unlocked':', locked')+'">'+mini(id,{asleep:!has})+'</button><small>'+(!goal?'Start':has?icon('tick'):amount(goal.tokens)+(goal.trophies?shield(goal.league):''))+'</small></li>'
  }).join('')+'</ol>')
 }
 function renderGrid(){
  if(!state)return
  const {me}=state,list=sorted(me,filters.sort).map(agent).filter(x=>(!filters.family||x.family===filters.family)&&(!filters.type||x.type===filters.type)&&(!filters.owned||hasAgent(me,x.id)===(filters.owned==='yes')))
  $('.dex-count').textContent=agents.filter(x=>hasAgent(me,x.id)).length+' of '+agents.length+' unlocked'
  write($('#dex-grid'),list.map(x=>agentCard(me,x.id,{act:'agent',about:x.type,cls:x.id===current?'selected':'',attrs:x.id===current?'aria-current="true"':'',extra:isPlayer(state.mode)?priceLine(me,x.id):movesLine(x.id,levelOf(me,x.id))})).join('')||'<p class="none">No agents match these filters.</p>')
 }
 function choose(id){
  if(!isAgent(id)||id===current)return
  current=id;move=null;mode='plain'
  run++
  rest();renderMoves();describe();renderInfo();renderFamily();renderGrid()
 }
 root.addEventListener('change',e=>{
  const k=e.target.dataset.filter
  if(k){filters[k]=e.target.value;renderGrid()}
 })
 rest();renderMoves();describe()
 let party
 return {
  choose,
  render(next){state=next;drawArena(scene.querySelector('canvas'),leagueOf(state.me.trophies).id);renderMoves();renderInfo();renderFamily();renderGrid()},
  celebrate(){
   const el=$('.level-up')
   el.textContent='Level '+level()
   el.hidden=false
   say(agent(current).name+' is now level '+level()+'.')
   clearTimeout(party)
   party=setTimeout(()=>{el.hidden=true},PARTY)
  },
  play(i){move=i;if(!can(mode))mode='plain';return play()},
  setMode(k){
   mode=k
   if(move==null)move=1
   if(!can(k))move=1
   return play()
  },
  // The agent before or after this one, in the order shown.
  step(by){
   const ids=[...root.querySelectorAll('#dex-grid [data-do]')].map(b=>b.dataset.do.slice(6)),at=ids.indexOf(current)
   return ids.length?ids[at<0?0:(at+by+ids.length)%ids.length]:current
  },
  // Leaving the page stops the attack and its sounds.
  stop(){run++;rest()},
  layout:arena.layout
 }
}
