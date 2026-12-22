// The Agents page: every fighter, owned or not, with a stage that plays its real attacks.
import {agents,agent,FAMILIES,isAgent,STARTERS} from '../shared/agents.js'
import {unlockFor} from '../shared/achievements.js'
import {getMatchupHints,TYPES} from '../shared/matchups.js'
import {guardOf,PASSIVES} from '../shared/turns.js'
import {createArena} from './art/arena.js'
import {answerTurn,demoTurn} from './art/demo.js'
import {draw} from './art/field.js'
import {mini} from './art/minis.js'
import {moveOf,ready} from './art/sheets.js'
import {bar,progress,tag} from './ui.js'

const SLOTS=['Quick','Power','Shield']
const MODES=[['plain','On its own'],['shield','Into a shield'],['fork','As a Fork']]
// has(me,id): is it unlocked. sounds(ev,answerType): what to play at each beat of an attack.
export function createAgentsPage(root,{has,sounds}){
 const $=s=>root.querySelector(s),scene=$('.scene')
 draw(scene.querySelector('canvas'))
 const arena=createArena(scene,scene.querySelector('canvas'))
 const filters={family:'',type:'',owned:''}
 let current=STARTERS[0],move=null,mode='plain',state=null,run=0
 const write=(el,html)=>{if(el.shown!==html){el.innerHTML=html;el.shown=html}}
 const options=list=>list.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')
 $('.filters').innerHTML='<label>Family <select data-filter="family">'+options([['','All'],...Object.entries(FAMILIES).map(([k,f])=>[k,f.name])])+'</select></label>'
  +'<label>Element <select data-filter="type">'+options([['','All'],...TYPES.map(t=>[t,t])])+'</select></label>'
  +'<label>Show <select data-filter="owned">'+options([['','All'],['yes','Unlocked'],['no','Locked']])+'</select></label>'

 function rest(){
  const {chars}=demoTurn(current,0)
  arena.release()
  arena.set(chars,[false,false])
 }
 const can=k=>k==='plain'||move!==2&&(k!=='fork'||move===1)
 function renderMoves(){
  const x=agent(current)
  write($('.dex-moves'),x.moves.map((m,i)=>'<button data-do="dexmove:'+i+'" class="'+(i===move?'gold':'')+'" aria-pressed="'+(i===move)+'"><span><span class="kbd">'+(i+1)+'</span>'+m.name+'</span><small>'
   +SLOTS[i]+' · '+(i===2?'Blocks '+guardOf(x.id)+' · Hits back '+m.d:m.d+' damage')+(m.cd?' · '+m.cd+'-turn recharge':'')+'</small></button>').join(''))
  write($('.dex-modes'),MODES.map(([k,n])=>'<button data-do="dexmode:'+k+'" aria-pressed="'+(k===mode)+'"'+(can(k)?'':' disabled')+'>'+n+'</button>').join(''))
 }
 function say(text){$('.dex-line').textContent=text}
 async function describe(){
  const mine=run
  if(move==null)return say('Pick a move to see it in action.')
  try{await ready}catch{return say('')}
  if(mine!==run)return
  say(moveOf(current,move).line+(mode==='shield'?' Here, the other side blocks it and hits back.':mode==='fork'?' Here, someone who blocked it sends out a ghost to copy it.':''))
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
 function renderInfo(){
  if(!state)return
  const {me,game}=state,x=agent(current),mine=has(me,x.id),goal=!mine&&unlockFor(x.id),p=goal&&progress(me,goal)
  const hints=getMatchupHints(x.type),fighting=!!game
  write($('.dex-info'),'<div class="dex-name"><h2>'+x.name+'</h2>'+tag(x.id)+'<span class="lock '+(mine?'open':'')+'">'+(mine?'Unlocked':'Locked')+'</span></div>'
   +(goal?'<div class="goal"><b>To unlock:</b> '+goal.rule+bar(p.part,p.text)+'<small>'+p.text+'</small></div>':'')
   +'<dl><dt>Element</dt><dd>'+x.type+'</dd><dt>Speed</dt><dd class="speed">'+x.speed+bar(x.speed/100,x.speed+' out of 100')+'</dd>'
   +'<dt>Beats</dt><dd>'+hints.strong.join(', ')+'</dd><dt>Weak to</dt><dd>'+hints.weak.join(', ')+'</dd></dl>'
   +'<p>'+PASSIVES[x.type].text+'</p>'
   +'<div class="dex-go">'+(mine?'<button class="gold" data-do="use:'+x.id+'"'+(fighting?' disabled':'')+'>Use in battle</button>':'')
   +'<button data-do="versus:'+x.id+'"'+(fighting?' disabled':'')+'>Battle against</button></div>'+(fighting?'<small>Finish your duel first.</small>':''))
 }
 function renderGrid(){
  if(!state)return
  const {me}=state,list=agents.filter(x=>(!filters.family||x.family===filters.family)&&(!filters.type||x.type===filters.type)&&(!filters.owned||has(me,x.id)===(filters.owned==='yes')))
  $('.dex-count').textContent=agents.filter(x=>has(me,x.id)).length+' / '+agents.length+' unlocked'
  write($('#dex-grid'),list.map(x=>{
   const mine=has(me,x.id),p=!mine&&progress(me,unlockFor(x.id))
   return '<button data-do="agent:'+x.id+'" style="--tint:'+FAMILIES[x.family].tint+'" class="card'+(mine?'':' unowned')+(x.id===current?' selected':'')+'">'+mini(x.id)+'<b>'+x.name+'</b>'+tag(x.id)+'<small>'+x.type+'</small>'
    +(mine?'<span class="need">Unlocked</span>':bar(p.part,p.text)+'<span class="need">'+p.text+'</span>')+'</button>'
  }).join('')||'<p class="none">No agents match these filters.</p>')
 }
 function choose(id){
  if(!isAgent(id)||id===current)return
  current=id;move=null;mode='plain'
  run++
  rest();renderMoves();describe();renderInfo();renderGrid()
 }
 root.addEventListener('change',e=>{
  const k=e.target.dataset.filter
  if(k){filters[k]=e.target.value;renderGrid()}
 })
 rest();renderMoves();describe()
 return {
  choose,
  render(next){state=next;renderInfo();renderGrid()},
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
