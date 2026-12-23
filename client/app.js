import {createPractice} from './practice.js'
const practiceMode=typeof OFFLINE_BUILD!=='undefined'&&OFFLINE_BUILD
import {bindVolume,createMusic,cue,effect,quiet} from './audio/cues.js'
import {attackSounds} from './audio/attack-sounds.js'
const music=createMusic()
bindVolume()
import {agents,agent,FAMILIES,STARTERS} from '../shared/agents.js'
import {achievements,elementsLeft,hasAgent,owned,TOOLS} from '../shared/achievements.js'
import {amount,bar,btn,icon,progress,tag,titleOf} from './ui.js'
import {boardDialog,boardFailed,boardList,inviteDialog,joinDialog,loginEndedDialog,loginFailedDialog,nameDialog} from './dialogs.js'
import {WORDS} from './words.js'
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
import {post,stream} from './api.js'
import {createLive} from './live.js'
import {createTutorial} from './tutorial.js'
const $=s=>document.querySelector(s), dialog=$('dialog')
let musicStarted=false,state,sound=store.get('mute')!=='1',timer,lost=false
let difficulty=store.get('leagueDiff')||'rival'
// The teams for the next fight. rivals is null for the ladder. Saving a team between visits is issue #19.
let team=[...STARTERS],rivals=null,choosing='mine',room=null
// The words for this way to play. Known from the first answer on.
let say=null
if(!['spar','rival','boss'].includes(difficulty))difficulty='rival'
const scene=$('#arena-view .scene'),field=$('#arena-view canvas')
draw(field)
const vfx=createVfx(scene)
const arena=createArena(scene,field,{rows:92})
$('#board').innerHTML=icon('board')+'Leaderboard'
const has=(me,id)=>practiceMode||hasAgent(me,id)
const roster=me=>practiceMode?agents.map(a=>a.id):owned(me)
function play(...args){if(sound)effect(...args)}
const soundsFor=(ev,answerType)=>attackSounds(ev,answerType,{effect:play,cue(...args){if(sound)cue(...args)}})
const fight=createFight($('#arena-view'),{arena,vfx,play,sounds:soundsFor})
const tutorial=createTutorial()
const landing=createLanding($('#home'))
const dex=createAgentsPage($('#agents-view'),{has,sounds:soundsFor})
function invite(g){return state.url+'/?room='+g.code}
function toast(msg,{stay=false}={}){
 const el=$('output');el.textContent=msg;el.hidden=false;clearTimeout(timer)
 if(!stay)timer=setTimeout(()=>el.hidden=true,3200)
}
function modal(title,html){
 if(!dialog.open)opener=placeOf(document.activeElement)
 $('#content').innerHTML='<h3>'+title+'</h3>'+html
 if(!dialog.open)dialog.showModal()
 $('#content input,#content .gold')?.focus()
}
// Redrawing replaces buttons, and takes the keyboard's place with them. This gives it back, or moves it to the agents if
// one has to be chosen. kept: the place when a round began, as its buttons are off while it plays. opener: the button that
// opened the dialog.
let kept=null,opener=null
const placeOf=el=>el?.dataset?.do?'[data-do="'+el.dataset.do+'"]':el?.id?'#'+el.id:null
function refocus(place){
 const at=document.activeElement
 if(!place||dialog.open||at!==document.body&&!at.disabled&&at.offsetParent)return
 const same=[...document.querySelectorAll(place)].findLast(el=>!el.disabled&&el.offsetParent)
 ;(same||$('#picker button:not(:disabled)')||$('.suggested'))?.focus({preventScroll:true})
}
const wins=me=>me.progress.cpuWins
const foes=me=>cpuTeam(rivals,wins(me),team)
const names=ids=>ids.map(id=>agent(id).name).join(', ').replace(/, ([^,]*)$/,' and $1')
const fighting=g=>!!g&&g.p.length===2&&g.winner==null
const duelling=g=>fighting(g)&&!g.solo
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
 // Fights inside this page come without points. An online one that someone left early is worth none.
 const points=g.points??10
 return why+(g.winner===2?'Draw':g.winner?'Defeat':'Victory! '+(points?'+'+points+(me.streak>1?' · 🔥'+me.streak:''):'Too short to count'))
}
const need=(list,who)=>list.length===TEAM?'':'Pick '+(TEAM-list.length)+' more'+who
function render(){
 const {me,mode,game:g}=state,at=document.activeElement,place=at===document.body?kept:placeOf(at)
 kept=null
 $('#user').hidden=mode==='visitor'
 $('#login').hidden=mode!=='visitor'
 $('#login').href=loginUrl()
 $('#user').textContent=me.name+' · '+me.score+(me.streak>1?' · 🔥'+me.streak:'')
 document.title=(duelling(g)&&!g.mine?'Your turn · ':'')+'Battle Agents'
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
 $('#stage').innerHTML=done?'<div class=result>'+resultText(g,me)+'</div>':g&&!two?'<div class=vs>'+(g.quick?'Looking…':'Waiting…')+'</div>':two?'':'<div class=vs>VS</div>'
 const openCount=state.openRooms?.length||0,short=need(team,''),cpuShort=rivals?need(rivals,' for the CPU'):''
 const start=(act,label,cls,missing)=>missing?'<button disabled>'+missing+'</button>':btn(act,label,cls)
 const hosted=mode==='online'||mode==='visitor',fightCpu=cls=>start('solo','Solo Battle',cls,short||cpuShort)
 let buttons=practiceMode?fightCpu('gold')+btn('details','Wi-Fi setup')
  :(hosted?start('quick','Find a fight',mode==='online'?'gold':'',short):'')+fightCpu(mode==='online'?'':'gold')+(room?btn('joinroom','Join room '+room,'gold'):'')
   +start('create','Create Room','',short)+btn('join','Join Room'+(openCount?' ('+openCount+')':''))
   +(mode==='visitor'?'<small class=why>Log in to fight other players.</small>':'')
 if(g){
  const leave=btn('leave',done?'Back to arena':g.tutorial?'Skip tutorial':two?'Forfeit':'Cancel',done?'gold':'exit')
  if(done&&g.tutorial)buttons=(g.winner?btn('tutorial','Try again','gold'):fightCpu('gold'))+leave
  else if(done)buttons=(g.solo?btn('rematch',rivals?'Rematch':g.winner===0?'Next challengers':'Try again','gold'):'')+leave
  else if(g.quick&&!two)buttons='<span class=invite>Looking for someone to fight…<br><small>Keep this page open. The fight starts as soon as someone is found.</small></span>'+leave
  else if(!two)buttons='<span class=invite>'+say.room+' <b>'+g.code+'</b><br><code>'+invite(g)+'</code></span>'+btn('copy','Copy invite','gold')+leave
  else buttons=fight.controls()+leave
 }
 $('#controls').innerHTML=buttons
 $('#arena-opts').hidden=!!g
 $('#diff-sel').value=difficulty
 $('#streak').hidden=!me.streak
 $('#streak').textContent='🔥 Streak '+me.streak+(me.bestStreak>me.streak?' · Best '+me.bestStreak:'')
 if(!g)renderLobby(me)
 $('#history').innerHTML=two?fight.history():''
 tutorial.show($('#coach'),$('#arena-view'),fight)
 renderProgress()
 dex.render(state)
 refocus(place)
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
// Dialogs that open by themselves come one at a time, and never over a fight. due: the ones about names and invites.
const due=[]
function showNext(){
 const g=state?.game
 if(live.busy||!shown||shown==='home'||fighting(g))return
 while(due.length&&!dialog.open)due.shift()()
 if(!news.length||dialog.open)return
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
  +(inPage?say.progress()
  :'<div class="tools">'+TOOLS.map(t=>{const x=me.progress.tools[t];return '<div class="tool" style="--tint:'+FAMILIES[t].tint+'"><b>'+FAMILIES[t].tool+'</b><strong>'+amount(x.tokens,'tokens')+' tokens</strong><small>'+x.prompts+' prompts · '+x.days.length+(x.days.length===1?' day':' days')+' used</small></div>'}).join('')+'</div>')
  +(next.length&&!inPage?group('Next up',next):'')
  +TOOLS.map(t=>group(FAMILIES[t].name,items.filter(x=>x.a.family===t))).join('')
  +[['tokens','All tools'],['habits','Habits'],['battles','Battles']].map(([k,n])=>group(n,items.filter(x=>x.a.track===k))).join('')
  +(inPage?'':say.progress(state,location.origin))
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
 showNext()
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
// Everything that needs an answer goes through here: the server, or the same rules inside this page. The second is for the
// offline build, and for people who have not logged in to an online game.
let inPage=practiceMode?createPractice():null
async function reply(body){
 if(!inPage){
  const v=await post(body)
  if(lost){lost=false;toast('Connected')}
  if(!v.signedOut)return {...v,mode:v.online?'online':'local',streamed:true}
  inPage=createPractice()
  body={act:'state'}
 }
 return {...inPage(body),mode:practiceMode?'practice':'visitor'}
}
const loginUrl=()=>'/login'+(room?'?room='+room:'')
// The tutorial fight never leaves this page. It ends when it is won, lost, skipped or left for another fight.
let hadTutorial=store.get('tutored')==='1'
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
 if(hadTutorial&&!inPage&&!v.me.tutored)v=await reply({act:'tutored'})
 // Any other fight, here or in another tab, ends the tutorial.
 if(v.game)tutorial.stop()
 return tutorial.game?{...v,game:tutorial.game}:v
}
async function sawTutorial(){
 hadTutorial=true
 if(inPage){store.set('tutored','1');return state}
 return reply({act:'tutored'}).catch(()=>state)
}
const live=createLive({ask,show,failed,free,stream}),{call}=live
// The first answer, or logged out since the last one.
function enter(v,act){
 say=WORDS[v.mode]
 for(const el of document.querySelectorAll('[data-say]'))el.textContent=say[el.dataset.say]
 if(!team.every(id=>has(v.me,id)))team=[...STARTERS]
 if(state){
  if(state.me.tutored){hadTutorial=true;store.set('tutored','1')}
  due.length=0
  return act==='logout'?toast('You are logged out'):modal(...loginEndedDialog())
 }
 const asked=new URLSearchParams(location.search),code=asked.get('room')?.toUpperCase(),visitor=v.mode==='visitor'
 const refused=visitor&&asked.get('login')==='failed'
 if(refused)modal(...loginFailedDialog())
 if(v.me.named===false)due.push(()=>modal(...nameDialog(state.me,{first:true})))
 // Someone in a fight goes straight back to it, whatever the link says.
 if(!fighting(v.game)&&v.game?.code!==code&&/^[0-9A-F]{6}$/.test(code)){
  room=code
  if(!refused)due.push(()=>room&&modal(...visitor?inviteDialog(room):joinDialog(room,names(team))))
 }
 const to=room||asked.has('login')||duelling(v.game)?'/#arena':v.game&&!location.hash?'#arena':''
 if(to)history.replaceState(null,'',to)
 // The first try may have failed, and then a page is open already.
 if(shown)route()
}
async function show(v,act){
 if(v.mode!==state?.mode)enter(v,act)
 if(JSON.stringify(v)!==JSON.stringify(state)||act!=='state'){
 const g=v.game,old=state?.game
 if(g&&old?.code===g.code&&g.log.length>old.log.length){
  // Rounds missed while the page slept are skipped, apart from the last.
  $('#clock').hidden=true
  kept=placeOf(document.activeElement)
  tutorial.hush()
  await fight.round(g.log.at(-1))
 }
 if(g&&g.winner!=null&&old?.winner==null){
  play(['win','lose','draw'][g.winner])
  setTimeout(()=>vfx.playVictory(g.winner),80)
 }
 if(state&&g?.winner==null)turnSounds(g,old)
 // The clock is running, whatever the player was looking at.
 if(duelling(g)&&!duelling(old)){
  room=null
  dialog.close()
  if(shown&&shown!=='arena')go('arena')
 }
 noticeEarned(v.me)
 state=v;render()
 }
 // Only what is done in a dialog closes one. The player may have opened another since.
 if(/^(join|name|logout)$/.test(act))dialog.close()
}
function failed(e,act){
 if(!lost)play('error')
 if(act==='state'){lost=true;toast(say?.lost?.(state)??'Reconnecting…',{stay:true})}
 else if(dialog.open&&$('#content p.error'))$('#content p.error').textContent=e.message
 else toast(e.message)
}
function free(){
 if(!shown)route()
 showNext()
}
// Looking for news doesn't keep the player from choosing. What they choose is sent right after it.
const occupied=()=>live.busy&&live.busy!=='state'
function send(move){
 const g=state.game,pick=!occupied()&&fighting(g)&&fight.pick(move)
 if(pick)call('pick',{...pick,round:g.round,code:g.code})
}
// Buttons that commit to something. The rest just tap.
const CONFIRMS=/^(solo|tutorial|rematch|quick|create|connect|save|joinroom|login|(quickjoin|move|agentin):.*)$/
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a[href^="#"]'),k=el?.dataset.do||(el?.href?'link':'')
 if(!state||!k||occupied()&&/^(move|agentin|change|keep)/.test(k))return
 const {me,mode,game:g}=state
 if(k==='music'){music.toggle();render()}
 else if(music.on&&!musicStarted)music.start()
 musicStarted=true
 if(k==='sound'){sound=!sound;store.set('mute',sound?'0':'1');quiet();render()}
 play(k==='leave'?'back':CONFIRMS.test(k)?'confirm':'tap')
 if(k==='login'||mode==='visitor'&&/^(quick|create|join|joinroom)$/.test(k))return location.assign(loginUrl())
 if(k==='copy'){
 const fallback=()=>modal(say.share,'<p>Send this link to your opponent.</p><input readonly value="'+invite(g)+'">')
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
 if(k==='joinroom'&&room){
  if(!isTeam(team))return toast('Pick three agents first')
  if(g)leave(g)
  call('join',{code:room,team})
 }
 if(k.startsWith('quickjoin:'))call('join',{code:k.slice(10),team})
 if(k==='rules')modal('How fights work','<div class="guide"><div><b>Pick in secret</b><p>Both sides choose a move, then both are revealed together. Your agent stays in until you change it. Changing is free, and hidden until the reveal.</p></div>'
  +'<div><b>Attacks and shields</b><p>If both sides attack, both attacks land, and <span class="m1"><b class="m">Power</b></span> hits hardest. <span class="m2"><b class="m">Shield</b></span> stops Power and hits back, but <span class="m0"><b class="m">Quick</b></span> smashes it for '+Math.round((RULES.smash-1)*100)+'% more damage.</p></div>'
  +'<div><b>Context</b><p>Each agent has '+RULES.blocks+' blocks. Quick fills '+fillOf(0)+', Power and Shield fill '+fillOf(1)+', and a round of rest clears '+RULES.rest+'. A full agent compacts: it sits out a round, returns empty, and takes '+RULES.wear*100+'% more damage for the rest of the fight. This adds up each time. Your last agent never compacts.</p></div>'
  +'<div><b>Winning</b><p>Knock out all three. Each agent has '+RULES.hp+' HP.</p></div></div>'+btn('ok','Got it','gold'))
 if(practiceMode&&k==='board')return modal('Practice record','<p>'+me.wins+' wins · '+me.score+' points this session</p>')
 if(k==='board')openBoard()
 if(k==='profile')modal(...nameDialog(me,{online:mode==='online'}))
 if(k==='logout')call('logout')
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
 if(k==='quick')call('quick',{team})
 if(k==='create')call('create',{team})
 if(k==='leave')leave(g)
 if(k.startsWith('move:'))send(+k.slice(5))
 if(k.startsWith('agentin:')&&fight.select(+k.slice(8))||k==='change'&&fight.change()||k==='keep'&&fight.keep())redraw()
 if(k==='ok')dialog.close()
})
// waiting: what this page shows. Someone may have joined since.
function leave(g){call('leave',{code:g.code,waiting:g.p.length===1})}
async function openBoard(){
 modal(...boardDialog(say.points,!inPage&&state.me.bestStreak))
 const list=$('#board-list')
 list.innerHTML=await post({act:'board'}).then(boardList,()=>boardFailed)
}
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
 if(fighting(g)&&!occupied()&&!e.repeat){
  const m='qwe'.indexOf(e.key.toLowerCase()),n='123'.indexOf(e.key)
  if(!tutorial.allows(m>=0?'move:'+m:n>=0?'agentin:'+n:e.key==='Escape'?'keep':'change'))return
  if(m>=0){if(fight.pick(m))play('confirm');send(m)}
  else if(n>=0){if(fight.select(n)){play('confirm');redraw()}}
  else if(e.key.toLowerCase()==='c'){if(fight.change()){play('tap');redraw()}}
  else if(e.key==='Escape'&&fight.keep()){play('back');redraw()}
 }else if(e.key==='Enter'&&!/^(A|BUTTON)$/.test(document.activeElement?.tagName)){
  if(!g&&isTeam(team)&&(!rivals||isTeam(rivals)))solo()
  else if(g?.tutorial&&g.winner!=null)$('#controls button:not(:disabled)').click()
  else if(g?.solo&&g.winner!=null)call('rematch',soloPayload())
 }
})
$('#close').onclick=()=>{play('back');dialog.close()}
dialog.addEventListener('cancel',()=>play('back'))
dialog.addEventListener('keydown',e=>{
 if(e.key!=='Enter'||!e.target.matches('input'))return
 // The dialog may be gone at once. This press must not also reach the button that gets the keyboard back.
 e.preventDefault()
 if(!e.repeat)$('#content [data-do=save],#content [data-do=connect]')?.click()
})
dialog.addEventListener('close',()=>{refocus(opener);showNext()})
$('#diff-sel').onchange=e=>{difficulty=e.target.value;store.set('leagueDiff',difficulty);render()}
addEventListener('hashchange',route)
call()
document.addEventListener('visibilitychange',()=>{if(!document.hidden)live.wake()})
addEventListener('online',live.wake)
addEventListener('pagehide',live.rest)
addEventListener('pageshow',e=>{if(e.persisted)live.wake()})
setInterval(()=>{
 const g=state?.game,el=$('#clock'),left=live.left==null?null:Math.ceil(live.left/1000)
 el.hidden=live.busy&&!el.textContent||left==null||left>20||!fighting(g)||!!g.mine
 if(!el.hidden){el.textContent=Math.max(0,left)+' seconds to pick';el.className=left<=5?'short':''}
},200)
