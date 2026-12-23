import {createPractice} from './practice.js'
const practiceMode=typeof OFFLINE_BUILD!=='undefined'&&OFFLINE_BUILD
import {bindVolume,createMusic,cue,effect,quiet} from './audio/cues.js'
import {attackSounds} from './audio/attack-sounds.js'
const music=createMusic()
bindVolume()
import {agents,agent,FAMILIES,STARTERS} from '../shared/agents.js'
import {achievements,elementsLeft,hasAgent,owned,TOOLS} from '../shared/achievements.js'
import {amount,bar,progress,tag} from './ui.js'
import {createAgentsPage} from './agents-page.js'
import {createLanding} from './landing.js'
import {mini} from './art/minis.js'
import {createArena} from './art/arena.js'
import {draw} from './art/field.js'
import {createVfx} from './fx/vfx.js'
import {cpuTeam} from '../shared/cpu.js'
import {damageOf,fillOf,isTeam,RULES,TEAM} from '../shared/fight.js'
import {createFight,teamCard} from './fight.js'
import {store} from './store.js'
import {createTutorial} from './tutorial.js'
const $=s=>document.querySelector(s), dialog=$('dialog')
const icons={
board:'M3 2h18v8h-3v3h-4v4h4v4H6v-4h4v-4H6v-3H3zM5 4v4h2V4zm12 0v4h2V4z',
solo:'M2 2h5l10 11 3-3 2 2-4 4 4 4-2 2-4-4-4 4-2-2 3-3L2 7z',
create:'M10 2h4v8h8v4h-8v8h-4v-8H2v-4h8z',
join:'M13 2h9v20h-9v-3h6V5h-6zM8 5l8 7-8 7v-5H1v-4h7z',
sound:'M1 9h5l7-6v18l-7-6H1zm15-2h3v10h-3zm5-3h2v16h-2z',
track:'M2 3h20v18H2zm3 3v2l4 4-4 4v2h2l6-6-6-6zm8 10v2h6v-2z'}
const icon=k=>icons[k]?'<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="'+icons[k]+'"/></svg>':''
const btn=(act,label,cls='')=>'<button class="'+cls+'" data-do="'+act+'">'+icon(act)+label+'</button>'
let musicStarted=false,state,busy=false,sound=store.get('mute')!=='1',timer,offline=false
let difficulty=store.get('leagueDiff')||'rival'
// The teams for the next fight. rivals is null for the ladder. Saving a team between visits is issue #19.
let team=[...STARTERS],rivals=null,choosing='mine',room=null
if(!['spar','rival','boss'].includes(difficulty))difficulty='rival'
const scene=$('#arena-view .scene'),field=$('#arena-view canvas')
draw(field)
const vfx=createVfx(scene)
const arena=createArena(scene,field,{rows:92})
$('#board').innerHTML=icon('board')+'Leaderboard'
const has=(me,id)=>practiceMode||hasAgent(me,id)
const roster=me=>practiceMode?agents.map(a=>a.id):owned(me)
const titleOf=t=>{const a=achievements.find(x=>x.id===t);return a?' <i class="earned-title">'+a.name+'</i>':''}
function play(...args){if(sound)effect(...args)}
const soundsFor=(ev,answerType)=>attackSounds(ev,answerType,{effect:play,cue(...args){if(sound)cue(...args)}})
const fight=createFight($('#arena-view'),{arena,vfx,play,sounds:soundsFor})
const tutorial=createTutorial()
const landing=createLanding($('#home'))
const dex=createAgentsPage($('#agents-view'),{has,sounds:soundsFor})
if(practiceMode)$('.hero-note').textContent='Solo practice · All 18 agents unlocked'
function invite(g){return state.url+'/?room='+g.code}
function toast(msg){
 const el=$('output');el.textContent=msg;el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,3200)
}
function modal(title,html){
 $('#content').innerHTML='<h3>'+title+'</h3>'+html
 dialog.showModal()
}
const wins=me=>me.progress.cpuWins
const foes=me=>cpuTeam(rivals,wins(me),team)
const names=ids=>ids.map(id=>agent(id).name).join(', ').replace(/, ([^,]*)$/,' and $1')
const fighting=g=>!!g&&g.p.length===2&&g.winner==null
const fresh=id=>({id,hp:RULES.hp,context:0,compacting:false,compacted:0})
// Tapping an agent adds it, or takes it out. With three already in, the one chosen first makes room.
function toggle(id){
 const list=choosing==='mine'?team:rivals||[]
 const next=list.includes(id)?list.filter(x=>x!==id):[...list.slice(list.length===TEAM?1:0),id]
 if(choosing==='mine')team=next
 else rivals=next
}
function renderLobby(me){
 const mine=choosing==='mine',list=mine?team:rivals||[],pool=mine?roster(me):agents.map(a=>a.id)
 $('#tabs').innerHTML='<button data-do="tab:mine" aria-pressed="'+mine+'">Your team '+team.length+'/'+TEAM+'</button><button data-do="tab:cpu" aria-pressed="'+!mine+'">CPU’s team: '+(rivals?rivals.length+'/'+TEAM:'ladder')+'</button>'
  +(!mine&&rivals?'<button data-do="ladder">Use the ladder</button>':'')
 $('#scout').textContent=mine?'Tap an agent to bring it, or to leave it out. The first one stands in front, and you choose who starts when the fight begins.'
  :rivals?'Tap three agents to fight against.':'The ladder brings '+names(foes(me))+' next. Each win brings three other elements. Tap agents to choose the team yourself.'
 $('#cards').innerHTML=pool.map(agent).map(x=>{
  const at=list.indexOf(x.id)
  return '<button data-do="card:'+x.id+'" style="--tint:'+FAMILIES[x.family].tint+'" class="card'+(at<0?'':' selected place')+'"'+(at<0?'':' data-place="'+(at+1)+'"')+' aria-pressed="'+(at>=0)+'">'+mini(x.id)+'<b>'+x.name+'</b>'+tag(x.id)+'<small>'+x.type+'</small><span class="nums" title="Quick, power and shield hit-back damage">'+[0,1,2].map(m=>damageOf(x.id,m)).join(' / ')+'</span></button>'
 }).join('')+(pool.length<agents.length?'<button data-do="view:agents" class="card more"><b>'+(agents.length-pool.length)+' more</b><small>See every agent and how to unlock it</small></button>':'')
}
const resultText=(g,me)=>{
 if(g.tutorial)return g.winner===2?'Draw':g.winner?'Defeat':'Tutorial complete!'
 const why=g.ended==='left'?g.p[1].name+' left. ':g.ended==='time'?(g.winner===2?'Nobody picked. ':g.winner?'You ran out of time. ':g.p[1].name+' ran out of time. '):''
 return why+(g.winner===2?'Draw':g.winner?'Defeat':'Victory! +'+(g.solo?10:30)+(me.streak>1?' · 🔥'+me.streak:''))
}
const need=(list,who)=>list.length===TEAM?'':'Pick '+(TEAM-list.length)+' more'+who
// The button the keyboard was on when a round began. Its buttons are off while the round plays, which drops the focus.
let kept=null
function render(){
 const {me,game:g}=state,at=document.activeElement,held=at===document.body?kept:at?.dataset?.do
 kept=null
 $('#user').textContent=me.name+' · '+me.score+(me.streak>1?' · 🔥'+me.streak:'')
 $('#music').textContent='♫ Music '+(music.on?'on':'off')
 music.setBattle(fighting(g))
 $('#sound').innerHTML=icon('sound')+'Sound '+(sound?'on':'off')
 $('#count').textContent=roster(me).length+' / '+agents.length
 const done=g?.winner!=null,two=g?.p.length===2
 $('#lobby').hidden=!!g
 $('#turn').hidden=!fighting(g)
 if(two)fight.show(g)
 else{
  // The lobby, or a room nobody has joined yet: both teams stand ready.
  fight.clear()
  const sides=[g?g.p[0].team.map(a=>a.id):team,g?[]:rivals||foes(me)]
  const front=sides.map((ids,s)=>ids[0]||(s&&g?null:STARTERS[0]))
  arena.release()
  arena.set(front,[false,false])
  sides.forEach((ids,s)=>arena.bench(s,ids.slice(1).map(id=>({id}))))
  vfx.setMatchup(...front.map(id=>id&&agent(id).type))
  $('#teams').innerHTML=sides.map((ids,s)=>'<div class="side"><h2>'+(s?g?'…':'CPU':'You')+'</h2><div class="team">'+ids.map(id=>teamCard(fresh(id),false)).join('')+'</div></div>').join('')
 }
 $('#stage').innerHTML=done?'<div class=result>'+resultText(g,me)+'</div>':g&&!two?'<div class=vs>Waiting…</div>':two?'':'<div class=vs>VS</div>'
 const openCount=state.openRooms?.length||0,short=need(team,''),cpuShort=rivals?need(rivals,' for the CPU'):''
 const start=(act,label,cls,missing)=>missing?'<button disabled>'+missing+'</button>':btn(act,label,cls)
 let buttons=start('solo','Solo Battle','gold',short||cpuShort)+(room?btn('joinroom','Join room '+room,'gold'):'')+start('create','Create Room','',short)+btn('join','Join Room'+(openCount?' ('+openCount+')':''))
 if(practiceMode)buttons=start('solo','Solo Battle','gold',short||cpuShort)+btn('details','Wi-Fi setup')
 if(g){
  const leave=btn('leave',done?'Back to arena':g.tutorial?'Skip tutorial':two?'Forfeit':'Cancel',done?'gold':'exit')
  if(done&&g.tutorial)buttons=(g.winner?btn('tutorial','Try again','gold'):start('solo','Solo Battle','gold',short||cpuShort))+leave
  else if(done)buttons=(g.solo?btn('rematch',rivals?'Rematch':g.winner===0?'Next challengers':'Try again','gold'):'')+leave
  else if(!two)buttons='<span class=invite>Same Wi-Fi · Room <b>'+g.code+'</b><br><code>'+invite(g)+'</code></span>'+btn('copy','Copy invite','gold')+leave
  else buttons=fight.controls()+leave
 }
 $('#controls').innerHTML=buttons
 $('#arena-opts')?.remove()
 if(!g){
  const opts=document.createElement('div');opts.id='arena-opts';opts.className='arena-opts'
  opts.innerHTML='<label>CPU level <select id="diff-sel"><option value="spar">Spar</option><option value="rival">Rival</option><option value="boss">Boss</option></select></label>'
   +(me.streak?'<span class="streak-pill">🔥 Streak '+me.streak+(me.bestStreak>me.streak?' · Best '+me.bestStreak:'')+'</span>':'')
   +'<span class="hint">Keys: Q W E for moves, C to change, 1-3 for agents</span>'
  $('section').append(opts)
  $('#diff-sel').value=difficulty
  $('#diff-sel').onchange=e=>{difficulty=e.target.value;store.set('leagueDiff',difficulty);render()}
  renderLobby(me)
 }
 $('#history').innerHTML=two?fight.history():''
 tutorial.show($('#coach'),$('#arena-view'),fight)
 // Redrawing replaces the buttons, so put the keyboard back where it was, or on the agents if one has to be chosen.
 if(held&&!dialog.open){
  const same=document.querySelector('[data-do="'+held+'"]:not(:disabled)')
  ;(same?.offsetParent?same:$('#picker button:not(:disabled)')||$('.suggested'))?.focus({preventScroll:true})
 }
 renderProgress()
 dex.render(state)
}
const solo=()=>needsTutorial(state.me)?call('tutorial'):call('solo',soloPayload())
const soloPayload=()=>({team,difficulty,cpu:rivals||undefined})
// Tells the player about new achievements once, including any earned while the page was closed.
const news=[]
function seenNews(){
 let seen
 try{seen=JSON.parse(store.get('seenAchievements'))}catch{/* unreadable: treat as none */}
 return Array.isArray(seen)?seen:[]
}
function noticeEarned(me){
 const seen=seenNews()
 news.push(...achievements.filter(a=>me.earned[a.id]&&!seen.includes(a.id)&&!news.includes(a)))
}
function showNews(){
 const g=state?.game
 if(!news.length||dialog.open||busy||!shown||shown==='home'||fighting(g))return
 const items=news.splice(0),won=items.filter(a=>a.agent)
 store.set('seenAchievements',JSON.stringify([...seenNews(),...items.map(a=>a.id)]))
 play(won.length?'unlock':'badge');vfx.playUnlock()
 modal(won.length?(won.length>1?won.length+' new agents!':'New agent!'):'Achievement earned!',
  won.map(a=>'<div class="unlocked">'+mini(a.agent)+'<b>'+agent(a.agent).name+'</b>'+tag(a.agent)+'<small>'+a.name+'</small></div>').join('')
  +(won.length?btn('agent:'+won[0].agent,'See '+agent(won[0].agent).name+' in action'):'')
  +(items.length>won.length?'<p>'+items.filter(a=>!a.agent).map(a=>'<b>'+a.name+'</b> · '+a.rule).join('<br>')+'</p><p>Wear it as a title from your player badge.</p>':'')+btn('ok','Nice','gold'))
}
function renderProgress(){
 const {me}=state,items=achievements.map(a=>({a,...progress(me,a)}))
 const tile=({a,done,part,text})=>'<div class="tile'+(done?' done':'')+'">'+(a.agent?mini(a.agent,{asleep:!done}):'')+'<div><b>'+a.name+'</b><p>'+a.rule+'</p>'+(a.agent?'<p class="reward">Unlocks '+agent(a.agent).name+'</p>':'')
  +(a.id.endsWith('gauntlet')&&!done?'<p class="left">Still to beat: '+(elementsLeft(me.progress.gauntlet[a.family]).join(', ')||'none, send one prompt')+'</p>':'')+bar(part,text)+'<small>'+(done?'Earned ✓':text)+'</small></div></div>'
 const group=(name,list)=>'<h2>'+name+' <span>'+list.filter(x=>x.done).length+' / '+list.length+'</span></h2><div class="tiles">'+list.map(tile).join('')+'</div>'
 const next=items.filter(x=>!x.done).sort((x,y)=>y.part-x.part).slice(0,3)
 const html='<div class="row title"><h1>Progress</h1><span class="pill">'+items.filter(x=>x.done).length+' / '+items.length+' achievements</span><span class="pill">'+me.count+' prompts</span></div>'
  +(practiceMode?'<p class="note">Solo practice doesn\'t track anything, and all 18 agents are unlocked. Start the game with Play.command to earn them.</p>'
  :'<div class="tools">'+TOOLS.map(t=>{const x=me.progress.tools[t];return '<div class="tool" style="--tint:'+FAMILIES[t].tint+'"><b>'+FAMILIES[t].tool+'</b><strong>'+amount(x.tokens,'tokens')+' tokens</strong><small>'+x.prompts+' prompts · '+x.days.length+(x.days.length===1?' day':' days')+' used</small></div>'}).join('')+'</div>')
  +(next.length&&!practiceMode?group('Next up',next):'')
  +TOOLS.map(t=>group(FAMILIES[t].name,items.filter(x=>x.a.family===t))).join('')
  +[['tokens','All tools'],['habits','Habits'],['battles','Battles']].map(([k,n])=>group(n,items.filter(x=>x.a.track===k))).join('')
  +(practiceMode?'':'<div class="note"><p><b>What is counted:</b> prompts, tokens (cache reads included) and the days you used each tool, from when this version first ran. Prompt text is never saved or sent.</p>'
  +(state.local?'<p>Tracking runs with the game, and catches up on what you did while it was closed.</p>':'<p>To count your own tools, run this in your own Battle Agents folder:</p><p><code>node server/track.js '+location.origin+' '+me.tracker+'</code></p><p>It sends the host prompt counts, token counts and the days you used each tool. After the first run, it also catches up on what you did while it was closed. Keep this pairing key private.</p>')+'</div>')
 const page=$('#progress')
 if(page.shown!==html){page.innerHTML=html;page.shown=html}
}
// The address says which page is open, so Back, refresh and links to one agent all work.
const pages={home:'#home',arena:'#arena-view',agents:'#agents-view',progress:'#progress'}
let shown=null
function route(){
 const [name,id]=location.hash.slice(1).split('/'),view=Object.hasOwn(pages,name)?name:'home'
 if(view==='agents'&&id)dex.choose(id)
 if(view===shown){
  if(view==='agents')scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  return
 }
 if(shown==='home')landing.stop()
 if(shown==='agents')dex.stop()
 shown=view
 for(const [k,page] of Object.entries(pages))$(page).hidden=k!==view
 document.body.classList.toggle('at-home',view==='home')
 for(const k of ['arena','agents','progress'])$('[data-do="view:'+k+'"]').setAttribute('aria-pressed',k===view)
 if(view==='home')landing.start()
 if(view==='agents')dex.layout()
 arena.layout()
 scrollTo(0,0)
 showNews()
}
function go(view){
 if(location.hash.slice(1)===view)route()
 else location.hash=view
}
// Fights starting and rounds coming round.
function turnSounds(g,old){
 if(!g||g.p.length!==2)return
 const same=old?.code===g.code
 if(!same||old.p.length!==2){
  if(same)play('joined')
  return play('start',{delay:.2})
 }
 if(!g.solo&&g.round!==old.round)play('turn')
}
// Everything that needs an answer goes through here: the server, or the same rules inside this page.
const local=practiceMode?createPractice():null
async function reply(body){
 if(local)return local(body)
 const r=await fetch('/api',{signal:AbortSignal.timeout(5000),method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 return r.json()
}
// The tutorial fight never leaves this page. It ends when it is won, lost, skipped or left for another fight.
let hadTutorial=practiceMode&&store.get('tutored')==='1'
const needsTutorial=me=>!hadTutorial&&!me.tutored
async function ask(body){
 const {act}=body
 if(act==='tutorial')return {...state,game:tutorial.start()}
 if(tutorial.game&&act==='pick'){
  const game=tutorial.pick(body)
  return game.winner==null?{...state,game}:{...await sawTutorial(),game}
 }
 if(tutorial.game&&act==='leave'){tutorial.stop();return {...await sawTutorial(),game:undefined}}
 // An invite link comes before a tutorial left half done.
 if(!state)new URLSearchParams(location.search).has('room')?tutorial.stop():tutorial.resume()
 let v=await reply(body)
 // The first try to tell the server may have failed.
 if(hadTutorial&&!practiceMode&&!v.error&&!v.me.tutored)v=await reply({act:'tutored'})
 // Any other fight, here or in another tab, ends the tutorial.
 if(v.game)tutorial.stop()
 return tutorial.game?{...v,game:tutorial.game}:v
}
async function sawTutorial(){
 hadTutorial=true
 if(practiceMode){store.set('tutored','1');return state}
 return reply({act:'tutored'}).then(v=>v.error?state:v,()=>state)
}
// How long this player has left to pick, in Wi-Fi fights. Set from each reply, and counted down in between.
let deadline=null
async function call(act='state',data={}){
 if(busy){if(act!=='state')setTimeout(()=>call(act,data),120);return}
 busy=true
 let played=false
 try{
 // seen tells the server which round this page has finished showing, so the clock can start.
 const now=state?.game,{left,...v}=await ask({act,...data,...(fighting(now)&&!now.solo&&{seen:now.code+':'+now.round})})
 if(v.error)throw Error(v.error)
 deadline=left==null?null:performance.now()+left
 if(offline){offline=false;toast('Connected')}
 if(JSON.stringify(v)!==JSON.stringify(state)||act!=='state'){
 const g=v.game,old=state?.game
 if(g&&old?.code===g.code&&g.log.length>old.log.length){
  // Rounds missed while the page slept are skipped, apart from the last.
  $('#clock').hidden=true
  kept=document.activeElement?.dataset?.do
  tutorial.hush()
  await fight.round(g.log.at(-1))
  played=true
 }
 if(g&&g.winner!=null&&old?.winner==null){
  play(['win','lose','draw'][g.winner])
  setTimeout(()=>vfx.playVictory(g.winner),80)
 }
 if(state&&g?.winner==null)turnSounds(g,old)
 noticeEarned(v.me)
 const asked=new URLSearchParams(location.search).get('room')
 // Someone in a fight goes straight back to it.
 if(!state&&g&&!location.hash)history.replaceState(null,'','#arena')
 if(!state&&!g&&/^[0-9a-f]{6}$/i.test(asked)){
  room=asked.toUpperCase()
  modal('Join room '+room,'<p>You will bring '+names(team)+'.</p>'+btn('joinroom','Join fight','gold')+btn('ok','Change my team first')+'<p class=error></p>')
  history.replaceState(null,'','/#arena')
 }
 if(g)room=null
 state=v;render()
 }
 if(act!=='state')dialog.close()
 }catch(e){if(!offline)play('error');if(act==='state'){offline=true;toast('Reconnecting… Check that Play.command is running.')}else if(dialog.open&&$('#content p.error'))$('#content p.error').textContent=e.message;else toast(e.message)}
 finally{busy=false}
 if(!shown)route()
 showNews()
 if(played&&fighting(state.game)&&!state.game.solo)call()
}
function send(move){
 const g=state.game,pick=!busy&&fighting(g)&&fight.pick(move)
 if(pick)call('pick',{...pick,round:g.round,code:g.code})
}
// Buttons that commit to something. The rest just tap.
const CONFIRMS=/^(solo|tutorial|rematch|create|connect|save|joinroom|(quickjoin|move|agentin):.*)$/
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a[href^="#"]'),k=el?.dataset.do||(el?.href?'link':'')
 if(!state||!k||busy&&/^(move|agentin|change|keep)/.test(k))return
 const {me,board,game:g}=state
 if(k==='music'){music.toggle();render()}
 else if(music.on&&!musicStarted)music.start()
 musicStarted=true
 if(k==='sound'){sound=!sound;store.set('mute',sound?'0':'1');quiet();render()}
 play(k==='leave'?'back':CONFIRMS.test(k)?'confirm':'tap')
 if(k==='copy'){
 const fallback=()=>modal('Share on Wi-Fi','<p>Send this link to your opponent.</p><input readonly value="'+invite(g)+'">')
 if(navigator.clipboard)navigator.clipboard.writeText(invite(g)).then(()=>toast('Invite copied'),fallback)
 else fallback()
 }
 if(k.startsWith('view:'))go(k.slice(5))
 if(k.startsWith('agent:')){dialog.close();go('agents/'+k.slice(6))}
 if(k.startsWith('dexmove:'))dex.play(+k.slice(8))
 if(k.startsWith('dexmode:'))dex.setMode(k.slice(8))
 if(k.startsWith('use:')&&!g){
  const id=k.slice(4)
  choosing='mine'
  if(!team.includes(id))toggle(id)
  render();go('arena');toast(agent(id).name+' is on your team')
 }
 if(k.startsWith('versus:')&&!g){
  const id=k.slice(7)
  // The rest of the CPU's team comes from the ladder, so it is ready to fight.
  rivals=[id,...foes(me).filter(x=>x!==id)].slice(0,TEAM)
  choosing='cpu';render();go('arena');toast('The CPU will bring '+names(rivals))
 }
 if(k.startsWith('tab:')){choosing=k.slice(4);render()}
 if(k==='ladder'){rivals=null;render()}
 if(k.startsWith('card:')&&!g){toggle(k.slice(5));render()}
 if(k==='joinroom'&&room)isTeam(team)?call('join',{code:room,team}):toast('Pick three agents first')
 if(k.startsWith('quickjoin:'))call('join',{code:k.slice(10),team})
 if(k==='rules')modal('How fights work','<div class="guide"><div><b>Pick in secret</b><p>Both sides choose a move, then both are revealed together. Your agent stays in until you change it. Changing is free, and hidden until the reveal.</p></div>'
  +'<div><b>Attacks and shields</b><p>If both sides attack, both attacks land, and <span class="m1"><b class="m">Power</b></span> hits hardest. <span class="m2"><b class="m">Shield</b></span> stops Power and hits back, but <span class="m0"><b class="m">Quick</b></span> smashes it for '+Math.round((RULES.smash-1)*100)+'% more damage.</p></div>'
  +'<div><b>Context</b><p>Each agent has '+RULES.blocks+' blocks. Quick fills '+fillOf(0)+', Power and Shield fill '+fillOf(1)+', and a round of rest clears '+RULES.rest+'. A full agent compacts: it sits out a round, returns empty, and takes '+RULES.wear*100+'% more damage for the rest of the fight. This adds up each time. Your last agent never compacts.</p></div>'
  +'<div><b>Winning</b><p>Knock out all three. Each agent has '+RULES.hp+' HP.</p></div></div>'+btn('ok','Got it','gold'))
 if(practiceMode&&k==='board')return modal('Practice record','<p>'+me.wins+' wins · '+me.score+' points this session</p>')
 if(k==='board')modal('Leaderboard','<p>Solo +10 · Wi-Fi +30 · This host'+(me.bestStreak?' · Best streak 🔥'+me.bestStreak:'')+'</p><ol>'+board.map(x=>'<li>'+x.name+titleOf(x.title)+'<span>'+x.wins+' wins · '+x.score+' pts</span></li>').join('')+'</ol>')
 if(k==='profile')modal('Player name','<input aria-label="Player name" maxlength=16 value="'+me.name+'">'+(Object.keys(me.earned).length?'<label class="pick-title">Title <select id="title-sel"><option value="">None</option>'+achievements.filter(a=>me.earned[a.id]).map(a=>'<option value="'+a.id+'"'+(a.id===me.title?' selected':'')+'>'+a.name+'</option>').join('')+'</select></label>':'')+btn('save','Save','gold')+'<p class=error></p>')
 if(k==='save')call('name',{name:$('#content input').value.trim(),title:$('#title-sel')?.value||''})
 if(practiceMode&&k==='details')return modal('Solo practice','<p>All 18 agents are available here. For Wi-Fi duels, achievements and saved scores, open Play.command in the Battle Agents folder.</p>')
 if(k==='join'){
  const open=state.openRooms||[]
  const openHtml=open.length?'<div class="open-rooms"><p><b>Open Wi-Fi rooms</b></p>'+open.map(r=>btn('quickjoin:'+r.code,r.host+titleOf(r.title),'gold')).join('')+'</div>':''
  modal('Join a room','<p>You will bring '+(team.length?names(team):'nobody yet')+'.</p>'+openHtml+'<input maxlength=6 placeholder="Room code" aria-label="Room code">'+btn('connect','Join fight',open.length?'':'gold')+'<p class=error></p>')
 }
 if(k==='connect')call('join',{code:$('#content input').value.trim().toUpperCase(),team})
 if(k==='solo')solo()
 if(k==='tutorial')call('tutorial')
 if(k==='rematch')call('rematch',soloPayload())
 if(k==='create')call('create',{team})
 if(k==='leave')call('leave',{code:g.code})
 if(k.startsWith('move:'))send(+k.slice(5))
 if(k.startsWith('agentin:')&&fight.select(+k.slice(8))||k==='change'&&fight.change()||k==='keep'&&fight.keep())redraw()
 if(k==='ok')dialog.close()
})
// After choosing an agent or opening the Change screen: new buttons, and the keyboard goes where it is needed.
function redraw(){
 render()
 $(fight.picking?'#picker button:not(:disabled)':'#controls .pick:not(:disabled)')?.focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{
 if(!state||dialog.open||e.metaKey||e.ctrlKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName))return
 if(shown==='home'&&e.key==='Enter'&&!/^(A|BUTTON)$/.test(document.activeElement?.tagName)){
  e.preventDefault()
  return $('#play').click()
 }
 if(shown==='agents'){
  if(['1','2','3'].includes(e.key))dex.play(+e.key-1)
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')go('agents/'+dex.step(e.key==='ArrowLeft'?-1:1))
 }
 if(shown!=='arena')return
 const g=state.game
 if(fighting(g)&&!busy&&!e.repeat){
  const m='qwe'.indexOf(e.key.toLowerCase()),n='123'.indexOf(e.key)
  if(!tutorial.allows(m>=0?'move:'+m:n>=0?'agentin:'+n:e.key==='Escape'?'keep':'change'))return
  if(m>=0){if(fight.pick(m))play('confirm');send(m)}
  else if(n>=0){if(fight.select(n)){play('confirm');redraw()}}
  else if(e.key.toLowerCase()==='c'){if(fight.change()){play('tap');redraw()}}
  else if(e.key==='Escape'&&fight.keep()){play('back');redraw()}
 }else if(e.key==='Enter'&&document.activeElement?.tagName!=='BUTTON'){
  if(!g&&isTeam(team)&&(!rivals||isTeam(rivals)))solo()
  else if(g?.tutorial&&g.winner!=null)$('#controls button:not(:disabled)').click()
  else if(g?.solo&&g.winner!=null)call('rematch',soloPayload())
 }
})
$('#close').onclick=()=>{play('back');dialog.close()}
dialog.addEventListener('cancel',()=>play('back'))
dialog.addEventListener('close',showNews)
addEventListener('hashchange',route)
call()
// How often to ask for news: often while waiting for the other player, sometimes while they wait for us.
setInterval(()=>{
 const g=state?.game
 if(g&&g.winner==null&&(g.p.length===1||!g.solo&&g.mine))call()
},300)
setInterval(()=>{
 const g=state?.game
 if(fighting(g)&&!g.solo&&!g.mine)call()
},1000)
setInterval(()=>{if(!fighting(state?.game))call()},2000)
setInterval(()=>{
 const g=state?.game,el=$('#clock'),left=deadline==null?null:Math.ceil((deadline-performance.now())/1000)
 el.hidden=busy&&!el.textContent||left==null||left>20||!fighting(g)||!!g.mine
 if(!el.hidden){el.textContent=Math.max(0,left)+' seconds to pick';el.className=left<=5?'short':''}
},200)
