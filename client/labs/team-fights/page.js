// Entry point for the 3v3 prototype page (issue #15), built by tools/build-team-fights.js.
import {agent} from '../../../shared/agents.js'
import {createArena} from '../../art/arena.js'
import {draw} from '../../art/field.js'
import {mini} from '../../art/minis.js'
import {load} from '../../art/sheets.js'
import {chooseCpu} from './cpu.js'
import {alive,damageOf,DEFAULTS,fillOf,FORK,isLegal,MOVES,newMatch,options,POWER,QUICK,ready,resolve,SHIELD,wearOf} from './rules.js'

const $=s=>document.querySelector(s)
const SETTINGS=[
 ['hp','HP per agent',10,200,5],['blocks','Context blocks',2,8,1],
 ['quickFill','Quick fills',0,8,1],['powerFill','Power fills',0,8,1],['shieldFill','Shield fills',0,8,1],['rest','Resting clears',0,8,1],
 ['quickDamage','Quick damage ×',0,3,.1],['powerDamage','Power damage ×',0,3,.1],['shieldDamage','Shield hit-back ×',0,3,.1],
 ['smash','Quick into a shield ×',1,3,.25],['wear','Extra damage taken per compaction',0,1,.05],
 ['clash','Same attack: share each deals',0,1,.25],['loser','Losing quick: share it deals',0,1,.25],
 ['last','Last agent with full context',{stays:'Keeps fighting',compacts:'Compacts, exposed'}],
 ['fork','Forks (copy a blocked power)',{none:'No Forks',pierces:'Gets past it',blocked:'Is stopped'}],
 ['doubleKo','Both teams fall together',{hp:'More HP before it wins',draw:'Draw'}]
]
const STORE='team-fights-prototype-2',OLD='team-fights-prototype'
let saved={}
try{
 saved=JSON.parse(localStorage.getItem(STORE))
 // The first version stored every rule, which would hide new defaults. Keep only its other choices.
 if(!saved)saved={...JSON.parse(localStorage.getItem(OLD)),rules:{}}
}catch{/* a damaged setting just means defaults */}
saved||={}
let rules={...DEFAULTS,...saved.rules},level=saved.level||'normal',speed=saved.speed||1
let game,view,log,cpuPick,chosen,busy,picking=null,serial=0,began

draw($('.scene canvas'))
const arena=createArena($('.scene'),$('.scene canvas'),{rows:92})
const wait=ms=>new Promise(done=>setTimeout(done,ms/speed))
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify({rules:Object.fromEntries(Object.entries(rules).filter(([k,v])=>v!==DEFAULTS[k])),level,speed}))}catch{/* private window */}}
const name=id=>agent(id).name

const blocks=(a,extra=0)=>'<span class="ctx" role="img" aria-label="Context '+a.context+' of '+rules.blocks+'">'+
 Array.from({length:rules.blocks},(_,i)=>'<i class="'+(a.compacting||i<a.context?'full':i<a.context+extra?'next':'')+'"></i>').join('')+'</span>'
const hpBar=a=>'<span class="bar" role="img" aria-label="'+a.hp+' of '+rules.hp+' HP"><i style="width:'+a.hp/rules.hp*100+'%"></i></span>'
const looks=(a,on)=>'fighter'+(!a.hp?' down':a.compacting?' compacting':'')+(on?' on':'')
const wearTag=a=>a.hp&&a.compacted&&rules.wear?'<span class="wear">+'+Math.round((wearOf(a,rules)-1)*100)+'%</span>':''
// The small cards, always on screen: portrait, name, HP, context, and the extra damage it takes.
function card(a,i,side){
 return '<div class="'+looks(a,!side&&chosen===i&&a.hp)+'">'+mini(a.id,{asleep:!a.hp||a.compacting})+'<span class="info"><b>'+name(a.id)+'</b>'+
  '<span class="hp">'+hpBar(a)+'<span class="num">'+(a.hp||'KO')+'</span>'+wearTag(a)+'</span>'+blocks(a)+'</span></div>'
}
// The large ones are the buttons on the Change screen.
function choice(a,i){
 const on=chosen===i&&a.hp,status=!a.hp?'Knocked out':a.compacting?'Compacting':a.context?a.context+' of '+rules.blocks+' context':'Empty context'
 return '<button class="'+looks(a,on)+'" data-agent="'+i+'" aria-pressed="'+!!on+'"'+(ready(a)?'':' disabled')+'>'+mini(a.id,{asleep:!a.hp||a.compacting})+'<span class="info"><b><kbd>'+(i+1)+'</kbd> '+name(a.id)+'</b>'+
  '<span class="hp">'+hpBar(a)+a.hp+' HP</span>'+blocks(a)+'<small>'+status+(wearTag(a)?'<span class="wear">Takes +'+Math.round((wearOf(a,rules)-1)*100)+'% damage</span>':'')+'</small></span></button>'
}
const forkText=p=>p.fork?'<span class="fork-held">Fork ready: '+name(p.fork)+'’s '+agent(p.fork).moves[POWER].name+'</span>':''
function moveButton(m){
 const me=view.p[0],a=me.team[chosen]
 if(m===FORK&&!me.fork)return ''
 const off=busy||picking||!a||!ready(a),fill=fillOf(m,rules),title=m===FORK?name(me.fork)+'’s '+agent(me.fork).moves[POWER].name:a?agent(a.id).moves[m].name:''
 const filled=a&&a.context+fill>=rules.blocks,stays=alive(me).length===1&&rules.last==='stays'
 // The cost is drawn as the blocks it fills. A move that fills the last one says so.
 const cost=filled&&!stays?'<span class="cost full">Compacts</span>':fill?'<span class="cost" role="img" aria-label="Fills '+fill+' context">'+'<i></i>'.repeat(Math.min(fill,rules.blocks))+'</span>':''
 const hit=a?damageOf(a.id,m,rules,me.fork):0
 const beats=m===QUICK?(a?Math.round(hit*rules.smash)+' into Shield, '+Math.round(hit*rules.loser)+' into Power':'Beats Shield'):
  m===POWER?'Beats Quick, stopped by Shield':m===SHIELD?'Stops Power'+(rules.fork==='none'?'':', copies it')+(a?', hits back '+hit:'')+', loses to Quick':
  rules.fork==='pierces'?'Copied power: beats Quick and Shield':'Copied power: beats Quick'
 return '<button class="pick'+(m===FORK?' fork':m===POWER?' gold':'')+'" data-move="'+m+'" title="'+title+'"'+(off?' disabled':'')+'><span class="line"><kbd>'+'QWER'[m]+'</kbd> '+MOVES[m]+(a&&m!==SHIELD?' '+hit:'')+cost+'</span><small>'+beats+'</small></button>'
}
function history(){
 if(!log.length)return '<p>No rounds yet. Both sides’ picks will be listed here.</p>'
 const counts=s=>MOVES.map((m,i)=>[m,log.filter(r=>r.picks[s]?.move===i).length]).filter(x=>x[1]).map(([m,n])=>m+' '+n).join(' · ')
 const cell=(r,s)=>{const k=r.picks[s];return '<td class="m'+(k?k.move:'')+(r.won===s?' won':'')+'">'+(k?name(r.ids[s])+' <b>'+MOVES[k.move]+'</b>':name(r.ids[s])+' compacting')+'</td>'}
 return '<table><thead><tr><th>#</th><th>You<small>'+counts(0)+'</small></th><th>CPU<small>'+counts(1)+'</small></th><th>Result</th></tr></thead><tbody>'+
  log.toReversed().map(r=>'<tr><td>'+r.round+'</td>'+cell(r,0)+cell(r,1)+'<td>'+r.text+'</td></tr>').join('')+'</tbody></table>'
}
function render(){
 for(const s of [0,1]){
  $('#team'+s).innerHTML=view.p[s].team.map((a,i)=>card(a,i,s)).join('')
  $('#fork'+s).innerHTML=forkText(view.p[s])
 }
 $('#moves').innerHTML=view.winner!=null&&!busy?'<button class="pick gold" data-new>Play again <small>Enter</small></button>':[QUICK,POWER,SHIELD,FORK].map(moveButton).join('')+
  '<button class="pick change" data-change'+(busy||picking||options(view.p[0]).every(o=>o.agent===chosen)?' disabled':'')+'><span class="line"><kbd>C</kbd> Change</span><small>Free, hidden until the reveal</small></button>'
 $('#picker').hidden=!picking
 $('#picker').innerHTML=picking?'<b>'+picking+'</b><div class="team">'+view.p[0].team.map((a,i)=>choice(a,i)).join('')+'</div>'+(chosen!=null?'<button data-back>Keep '+name(view.p[0].team[chosen].id)+' <kbd>Esc</kbd></button>':''):''
 $('#history').innerHTML=history()
 if(!busy&&view.winner==null)$('#say').textContent='Round '+(view.round+1)+'. The CPU has locked in its pick. '+(picking?'Choose your agent.':chosen==null?'Your last agent is compacting.':name(view.p[0].team[chosen].id)+' is up: choose a move.')
}
// The last fighters shown stay on the field; yours changes as you choose.
const shown=[null,null]
function stand(guards=[false,false],drop=-1){
 if(chosen!=null)shown[0]=view.p[0].team[chosen].id
 for(const s of [0,1]){
  const team=view.p[s].team,up=team.find(a=>a.id===shown[s])
  if(!up?.hp||up.compacting)shown[s]=(team.find(ready)||team.find(a=>a.hp)||team[0]).id
 }
 place(guards,drop)
}
function place(guards,drop){
 arena.set(shown,guards,{drop})
 for(const s of [0,1])arena.bench(s,view.p[s].team.filter(a=>a.hp&&a.id!==shown[s]))
}
// The CPU commits before you choose, from the state and past rounds only. It never sees your pick.
function beginRound(){
 busy=false
 cpuPick=chooseCpu(game,1,log.flatMap(r=>r.picks[0]?[r.picks[0].move]:[]),{rules,level})
 const last=chosen==null?null:view.p[0].team[chosen]
 if(!last||!ready(last))chosen=null
 const open=view.p[0].team.map((a,i)=>i).filter(i=>ready(view.p[0].team[i]))
 if(open.length===1)chosen=open[0]
 picking=chosen!=null||!open.length?null:!last?'Choose who starts':name(last.id)+(last.hp?' is compacting. Who steps in?':' is out. Who steps in?')
 stand()
 render()
 $('#reveal').innerHTML='<span class="hidden-pick"><small>CPU pick</small>?</span>'
 $('#reveal').hidden=false
 $('#stand').hidden=true
 if(!options(game.p[0]).length)reveal(null)
 else if(picking)$('#picker button:not(:disabled)').focus({preventScroll:true})
}
function newGame(){
 serial++
 arena.release()
 game=newMatch(rules);view=structuredClone(game)
 log=[];chosen=null;picking=null;began=null
 $('#stand').hidden=true
 shown[0]=shown[1]=null
 for(const a of game.p[0].team)load(a.id).catch(()=>{$('#say').textContent='The art could not be loaded. Rebuild the page with npm run build:team.'})
 beginRound()
}
function describe(picks,events){
 const [a,b]=picks.map(k=>k?.move)
 if(a==null&&b==null)return {won:null,text:'Both sides are compacting.'}
 if(a==null||b==null){const s=a==null?1:0;return {won:s,text:(s?'You were':'The CPU was')+' compacting: '+(events[0]?.dmg?'a free hit for '+events[0].dmg+'.':'nothing lands.')}}
 if(!events.length)return {won:null,text:a===SHIELD&&b===SHIELD?'Two shields. Nothing happens.':'Nothing lands.'}
 const block=events.find(e=>e.shield)
 if(block)return {won:1-block.side,text:'Shield stops '+(block.fork?'Fork':'Power')+', hits back for '+block.counter.dmg+(rules.fork==='none'?'':' and earns a Fork')+'.'}
 if(events.length===2&&(a===b||Math.min(a,b)===POWER&&Math.max(a,b)===FORK))return {won:null,text:'Clash! Both land: '+events[0].dmg+' to the CPU, '+events[1].dmg+' to you.'}
 const best=events.toSorted((x,y)=>y.dmg-x.dmg)[0],loser=picks[1-best.side].move,mine=picks[best.side].move
 return {won:best.side,text:MOVES[mine]+(best.smash&&rules.smash>1?' smashes ':loser===SHIELD?' gets past ':' beats ')+MOVES[loser]+' for '+best.dmg+(events.length===2?' (and takes '+events.find(e=>e!==best).dmg+')':'')+'.'}
}
async function reveal(pick){
 if(busy||!isLegal(game.p[0],pick))return
 const mine=serial,picks=[pick,cpuPick],{next,events,active}=resolve(game,picks,rules)
 const ids=active.map((n,s)=>game.p[s].team[n].id),{won,text}=describe(picks,events)
 busy=true
 began??=Date.now()
 render()
 $('#say').textContent='Reveal!'
 const drop=shown[1]!==ids[1]?1:-1
 shown[0]=ids[0];shown[1]=ids[1]
 const guards=picks.map(k=>k?.move===SHIELD)
 place(guards,drop)
 $('#reveal').innerHTML=[0,1].map(s=>'<span class="m'+(picks[s]?.move??'')+'"><small>'+(s?'CPU':'You')+'</small>'+(picks[s]?MOVES[picks[s].move]:'Compacting')+'</span>').join('')
 $('#reveal').hidden=false
 await wait(1000)
 if(mine!==serial)return
 $('#say').textContent=text
 const hurt=(s,n)=>{const a=view.p[s].team[active[s]];a.hp=Math.max(0,a.hp-n);render()}
 // If a clash knocks someone out, that hit plays first, and the fallen fighter makes a last stand.
 const fatal=e=>view.p[1-e.side].team[active[1-e.side]].hp<=e.dmg
 for(const e of events.length>1&&!fatal(events[0])&&fatal(events[1])?events.toReversed():events){
  if(!view.p[e.side].team[active[e.side]].hp){
   $('#stand').className=e.side?'right':''
   $('#stand').hidden=false
   await arena.stagger(e.side,900/speed)
   if(mine!==serial)return
   $('#stand').hidden=true
  }
  // A shield that lost drops before the hit arrives.
  if(!e.shield)arena.set(ids,[false,false])
  try{
   await arena.play(e.side,e,{hit(last){if(last&&e.dmg)hurt(1-e.side,e.dmg)},counter(){hurt(e.side,e.counter.dmg)}},{slow:1/speed})
  }catch{hurt(1-e.side,e.dmg);if(e.counter)hurt(e.side,e.counter.dmg)}
  if(mine!==serial)return
 }
 log.push({round:next.round,picks,ids,won,text})
 game=next;view=structuredClone(next)
 const fallen=[0,1].filter(s=>!game.p[s].team[active[s]].hp)
 if(fallen.length){
  render()
  await Promise.all(fallen.map(s=>arena.knockOut(s)))
  if(mine!==serial)return
 }
 await wait(events.length?450:900)
 if(mine!==serial)return
 if(game.winner==null)return beginRound()
 $('#reveal').hidden=true
 busy=false
 const seconds=Math.round((Date.now()-began)/1000),time=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
 render()
 $('#say').textContent=text+' '+['You win!','The CPU wins.','It’s a draw.'][game.winner]+' '+game.round+' rounds in '+time+'.'
}
function select(i){
 if(busy||game.winner!=null||!game.p[0].team[i]||!ready(game.p[0].team[i]))return
 chosen=i;picking=null
 stand()
 render()
 $('#moves button').focus({preventScroll:true})
}
function change(){
 if(busy||picking||game.winner!=null||options(game.p[0]).every(o=>o.agent===chosen))return
 picking='Change agent'
 render()
 $('#picker button:not(:disabled)').focus({preventScroll:true})
}
function keep(){
 if(!picking||chosen==null)return
 picking=null
 render()
 $('[data-change]').focus({preventScroll:true})
}
const lock=move=>{if(chosen!=null&&!picking&&game.winner==null)reveal({agent:chosen,move})}

function settings(){
 $('#settings').innerHTML=SETTINGS.map(([key,label,min,max,step])=>'<label>'+label+(typeof min==='object'?
  '<select data-rule="'+key+'">'+Object.entries(min).map(([v,t])=>'<option value="'+v+'"'+(rules[key]===v?' selected':'')+'>'+t+'</option>').join('')+'</select>':
  '<input type="number" data-rule="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+rules[key]+'">')+'</label>').join('')
 $('#difficulty').value=level;$('#speed').value=speed
}
$('#settings').onchange=e=>{
 const key=e.target.dataset.rule,row=SETTINGS.find(s=>s[0]===key)
 if(typeof row[2]==='object')rules[key]=e.target.value
 else{
  const n=Number(e.target.value)
  if(e.target.value!==''&&Number.isFinite(n))rules[key]=Math.min(row[3],Math.max(row[2],row[4]===1?Math.round(n):n))
  e.target.value=rules[key]
 }
 save();newGame()
}
$('#difficulty').onchange=e=>{level=e.target.value;save();newGame()}
$('#speed').onchange=e=>{speed=+e.target.value;save()}
$('#reset').onclick=()=>{rules={...DEFAULTS};save();settings();newGame()}
$('#restart').onclick=newGame
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-agent],[data-move],[data-new],[data-change],[data-back]')
 if(!b||b.disabled||b.tagName!=='BUTTON')return
 if(b.dataset.agent)select(+b.dataset.agent)
 else if(b.dataset.move)lock(+b.dataset.move)
 else if('change' in b.dataset)change()
 else if('back' in b.dataset)keep()
 else newGame()
})
document.addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,select,summary'))return
 const n='123'.indexOf(e.key),m='qwer'.indexOf(e.key.toLowerCase())
 if(n>=0)select(n)
 else if(m>=0)lock(m)
 else if(e.key.toLowerCase()==='c')change()
 else if(e.key==='Escape')keep()
 else if(e.key==='Enter'&&game.winner!=null&&!e.target.closest('button'))newGame()
})
settings()
newGame()
