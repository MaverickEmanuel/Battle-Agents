import {createPractice,SAVED} from './practice.js'
import {bindVolume,createMusic,cue,effect,quiet} from './audio/cues.js'
import {attackSounds} from './audio/attack-sounds.js'
import {songFor} from './audio/soundtrack.js'
import './art/minis.js'
import {hangBackdrop} from './art/backdrop.js'
import {agent} from '../shared/agents.js'
import {isTeam} from '../shared/fight.js'
import {NAME_RULE,validName} from '../shared/player.js'
import {MATCH} from '../shared/settings.js'
import {createAgentsPage} from './agents-page.js'
import {createArenaPage} from './arena-page.js'
import {createConnectPage} from './connect-page.js'
import {createGuidePage} from './guide-page.js'
import {createLanding} from './landing.js'
import {createLeaderboardPage} from './leaderboard-page.js'
import {createLeaguesPage} from './leagues-page.js'
import {createProgressPage} from './progress-page.js'
import {accountDialog,badgeNews,disconnectDialog,friendDialog,giveUpDialog,inviteDialog,loginClosedDialog,loginEndedDialog,loginFailedDialog,newAgentsDialog,practiceDialog,roomGoneDialog,roomList,rulesDialog,shareDialog} from './dialogs.js'
import {copy,dialog,modal,onClose,placeOf,refocus,toast} from './overlay.js'
import {countDown,markPage,renderHeader,showMusic} from './header.js'
import {icon} from './icons.js'
import {createNews} from './news.js'
import {isPlayer,tabTitle,WORDS} from './words.js'
import {createArena} from './art/arena.js'
import {drawArena} from './art/arenas.js'
import {createStage} from './art/stage.js'
import {createVfx} from './fx/vfx.js'
import {clockOf,createFight} from './fight.js'
import {gaveUp} from './result.js'
import {store,tabStore} from './store.js'
import {write} from './ui.js'
import {post,stream} from './api.js'
import {createKeeper} from './keeper.js'
import {createLive} from './live.js'
import {createTutorial} from './tutorial.js'
import {createEmotes} from './emotes.js'

const practiceMode=typeof OFFLINE_BUILD!=='undefined'&&OFFLINE_BUILD
const $=s=>document.querySelector(s),scene=$('#arena-view .scene'),field=$('#arena-view canvas')
// Whoever has switched the other sounds off wants no music either, until they say so.
const music=createMusic({unless:store.get('mute')==='1'})
bindVolume()
showMusic(music.on)
hangBackdrop()
let state,sound=store.get('mute')!=='1',lost=false,say=null
function play(...args){if(sound)effect(...args)}
const sounds=(ev,answerType)=>attackSounds(ev,answerType,{effect:play,cue(...args){if(sound)cue(...args)}})
drawArena(field)
const vfx=createVfx(scene),arena=createArena(scene,field,{rows:92}),goTo=createStage(scene,{onPlace:on=>vfx.inValley(!on)})
const fight=createFight($('#arena-view'),{arena,vfx,play,sounds}),tutorial=createTutorial(),news=createNews()
const emotes=createEmotes($('#arena-view'),{arena,play,send:emote=>post({act:'emote',emote,code:state.game.code}).catch(()=>{/* only the other player misses something */})})
const lobby=createArenaPage($('#arena-view'),{arena,vfx,fight,goTo})
const landing=createLanding($('#home')),dex=createAgentsPage($('#agents-view'),{team:()=>lobby.team,sounds})
const leagues=createLeaguesPage($('#leagues-view'),{ask:post}),leaderboard=createLeaderboardPage($('#leaderboard-view'),{ask:post}),progress=createProgressPage($('#progress-view')),connect=createConnectPage($('#connect-view'),{copy,toast}),guide=createGuidePage($('#guide-view'),{sounds})
// The address says which page is open, so Back, refresh and links to one agent or one tool all work.
const pages={
 home:{root:$('#home'),render:s=>landing.render(s,loginUrl()),start:landing.start,stop:landing.stop},
 arena:{root:$('#arena-view'),render(s){lobby.render(s);tutorial.show($('#coach'),$('#arena-view'),fight);emotes.render(s.game)},start:tutorial.reveal,stop:emotes.close},
 agents:{root:$('#agents-view'),render:dex.render,start(id){if(id)dex.choose(id);dex.layout()},stop:dex.stop},
 leagues:{root:$('#leagues-view'),...leagues},
 leaderboard:{root:$('#leaderboard-view'),...leaderboard},
 progress:{root:$('#progress-view'),...progress},
 connect:{root:$('#connect-view'),...connect},
 guide:{root:$('#guide-view'),...guide}
}
const fighting=g=>!!g&&g.p.length===2&&g.winner==null
const duelling=g=>fighting(g)&&!g.solo
// On phones, the bar with the pages makes room for a fight.
const markFight=()=>document.body.classList.toggle('fighting',shown==='arena'&&fighting(state?.game))
const nameTab=()=>{document.title=tabTitle(shown,duelling(state.game)&&!state.game.mine)}
const playMusic=()=>{if(shown)music.play(songFor({page:shown,game:state.game,attack:fight.attacking,invite:lobby.room?.code}))}
const loginUrl=()=>'/login'+(lobby.room?'?room='+lobby.room.code:'')

// The clock keeps its room for the whole fight, so nothing moves when it has something to say.
// There is more time left than a pick has while the other page still plays the last round.
function tellTime(){
 const g=state.game,left=live.left==null||fight.playing||!duelling(g)?null:Math.max(0,Math.min(Math.ceil(live.left/1000),MATCH.pick)),el=$('#clock')
 write(el,left==null?'':clockOf(g,left))
 el.className=left!=null&&left<=5&&!g.mine?'short':''
 countDown(shown==='arena'||left==null||g.mine?null:left)
}
// kept: the keyboard's place when a round began, as its buttons are off while it plays.
let kept=null,shown=null
function render(){
 const at=document.activeElement,place=at===document.body?kept:placeOf(at)
 kept=null
 renderHeader(state,loginUrl())
 markFight()
 nameTab()
 playMusic()
 $('#sound').innerHTML=icon('sound')+'Sound '+(sound?'on':'off')
 pages.arena.render(state)
 if(shown&&shown!=='arena')pages[shown].render(state)
 tellTime()
 drawRooms()
 refocus(place)
}
// Rooms open and close while the dialog is open. What is typed next to them stays, and so does the keyboard's place.
function drawRooms(){
 const box=$('#content .rooms'),at=document.activeElement
 if(!box)return
 const {do:act}=box.contains(at)?at.dataset:{}
 write(box,roomList(state.openRooms??[]))
 if(act&&!box.contains(at))(box.querySelector('[data-do="'+act+'"]')??box.querySelector('[data-do=create]')).focus()
}
const due=[]
// The second press of a double-click lands on whatever has just appeared in the same place.
let upgradedAt=0,startedAt=0,emotesAt=0,openedAt=0
const settled=since=>Date.now()-since>700
function showNext(){
 if(live.busy||!shown||shown==='home'||fighting(state?.game))return
 while(due.length&&!dialog.open)due.shift()()
 if(dialog.open)return
 const agents=news.take('agent')
 if(agents.length){
  play('unlock');vfx.playUnlock()
  return modal(...newAgentsDialog(agents))
 }
 const badges=news.take('badge')
 if(badges.length){play('badge');toast(badgeNews(badges),{ms:5000,wait:true})}
}
function route(){
 const [name,id]=location.hash.slice(1).split('/'),view=Object.hasOwn(pages,name)?name:'home',same=view===shown,place=same&&placeOf(document.activeElement)
 // The landing page is there before the scripts, so someone may have scrolled it already.
 const read=!shown&&view==='home'
 if(!same){
  if(shown){pages[shown].stop?.();dialog.close()}
  else for(const id of ['loading','broken'])$('#'+id).remove()
  shown=view;away=null
  for(const [k,{root}] of Object.entries(pages))root.hidden=k!==view
  document.body.classList.toggle('at-home',view==='home')
  markPage(view)
  markFight()
  nameTab()
 }
 pages[view].render(state)
 playMusic()
 if(!same&&!read)scrollTo(0,0)
 pages[view].start?.(id)
 if(view==='arena')arena.layout()
 if(same&&view==='agents')scrollTo({top:0,behavior:glide()})
 if(same)refocus(place)
 else showNext()
}
// Another agent on the same page is not one more press of Back.
function go(view){
 if(view.split('/')[0]!==shown)location.hash=view
 else{history.replaceState(null,'','#'+view);route()}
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

let inPage=practiceMode?createPractice({everyone:true,storage:tabStore}):null,closed=false
async function reply(body){
 if(!inPage){
  const v=await post(body)
  if(lost){lost=false;toast('Connected')}
  if(!v.signedOut)return {...v,mode:v.online?'online':'local',streamed:true}
  inPage=createPractice({storage:tabStore});closed=v.closed
  body={act:'state'}
 }
 return {...inPage(body),...(practiceMode?{mode:'practice'}:{mode:'visitor',closed})}
}
// The tutorial fight never leaves this page. It ends when it is won, lost, skipped or left for another fight.
let hadTutorial=store.get('tutored')==='1'
const needsTutorial=me=>!hadTutorial&&!me.tutored
// Someone without an account keeps the flag in this browser, and the Arena looks for it on the player.
const marked=v=>inPage&&hadTutorial?{...v,me:{...v.me,tutored:true}}:v
async function ask(body){
 const {act}=body
 if(act==='tutorial')return {...state,game:tutorial.start()}
 if(tutorial.game&&act==='pick'){
  const game=tutorial.pick(body)
  return game.winner==null?{...state,game}:{...await sawTutorial(),game}
 }
 if(tutorial.game&&act==='leave'){
  if(body.from==='fight'&&tutorial.game.winner!=null)return {...state,game:tutorial.game}
  tutorial.stop()
  return {...await sawTutorial(),game:undefined}
 }
 // An invite link comes before a tutorial left half done.
 if(!state)new URLSearchParams(location.search).has('room')?tutorial.stop():tutorial.resume()
 let v=marked(await reply(body))
 // The first try to tell the server may have failed.
 if(hadTutorial&&!inPage&&!v.me.tutored)v=await reply({act:'tutored'})
 // Any other fight, here or in another tab, ends the tutorial.
 if(v.game)tutorial.stop()
 if(tutorial.game)return {...v,game:tutorial.game}
 // A game that restarts forgets the fights that are over. Whoever reads a result keeps it until they leave, or someone else
 // has logged in.
 const over=!v.game&&act!=='leave'&&v.mode===state?.mode&&v.me.created===state.me.created&&state.game?.winner!=null
 return over?{...v,game:{...state.game,again:false,forgotten:true}}:v
}
async function sawTutorial(){
 hadTutorial=true
 if(inPage){store.set('tutored','1');return marked(state)}
 return reply({act:'tutored'}).catch(()=>state)
}
const live=createLive({ask,show,failed,free,stream,missed,emote:emotes.hear}),{call}=live
// created: whose team it is. Another tab may have logged in someone else. The game then refuses, and its state says who.
const keeper=createKeeper(async({team,created})=>{
 await post({act:'team',team,created}).catch(e=>{if(e.refused)call();throw e})
 if(state.me.created!==created||state.me.team.join()===team.join())return
 state.me.team=team;render()
})
const REFUSED={failed:loginFailedDialog,closed:loginClosedDialog}
const invitation=()=>lobby.room&&modal(...inviteDialog(lobby.room,{visitor:state.mode==='visitor',fresh:needsTutorial(state.me),closed,team:lobby.names()}))
// Someone came with a link to a room. Whoever waits there may be gone, and that is better heard before logging in.
async function invited(code,refused){
 lobby.room={code}
 const {host}=await post({act:'invite',code}).catch(()=>({}))
 if(lobby.room?.code!==code)return
 lobby.room=host===null?null:{code,host}
 // The result and the lobby then have a button for it.
 if(fighting(state?.game))return toast(host===null?'The room of your invite is closed.':(host??'Your friend')+' wants to fight you. You can join after this fight.',{ms:6000})
 if(!refused)due.push(host===null?()=>modal(...roomGoneDialog(state.mode==='visitor')):invitation)
 if(state)render()
 showNext()
}
// The game refused to let this player into the room. If nobody waits there any more, the button could only fail again.
async function askRoom(){
 const {room}=lobby,{host}=await post({act:'invite',code:room.code}).catch(()=>({}))
 if(host!==null||lobby.room!==room)return
 lobby.room=null;render()
 if(dialog.open&&$('#content [data-do=joinroom]'))modal(...roomGoneDialog(false))
}
function arrive({me,mode}){keeper.forget();lobby.enter(me,mode)}
function enter(v,act){
 say=WORDS[v.mode]
 store.set('mode',v.mode)
 for(const el of document.querySelectorAll('[data-say]'))el.textContent=say[el.dataset.say]
 arrive(v)
 if(isPlayer(v.mode))tabStore.remove(SAVED)
 if(state){
  if(state.me.tutored){hadTutorial=true;store.set('tutored','1')}
  due.length=0
  return act==='logout'?toast('You are logged out'):modal(...loginEndedDialog())
 }
 const asked=new URLSearchParams(location.search),code=asked.get('room')?.toUpperCase(),visitor=v.mode==='visitor'
 const why=asked.get('login'),refused=visitor&&Object.hasOwn(REFUSED,why)&&REFUSED[why]
 if(refused)modal(...refused())
 if(v.me.named===false)due.push(()=>modal(...accountDialog(state.me,{first:true})))
 if(v.game?.code!==code&&/^[0-9A-F]{6}$/.test(code))invited(code,refused)
 const to=lobby.room||asked.has('login')||duelling(v.game)?'/#arena':v.game&&!location.hash?'#arena':''
 if(to)history.replaceState(null,'',to)
 if(shown)route()
}
const glide=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'
// On a phone the buttons can be so far down that the top of the fight is off the screen, where the cards show both picks.
// away: {from, to}, from the buttons to the fight, until the page has gone back.
let away=null
function watchFight(){
 const {top,height}=scene.getBoundingClientRect()
 if(top>-height*.08)return
 away={from:scrollY,to:scrollY+top}
 scrollTo({top:away.to,behavior:glide()})
}
// The agent cards open over the fight, so the page stays there until one is chosen. A player who has scrolled past either
// end in the meantime is left where they are.
function followTurn(){
 if(state.game.tutorial)return tutorial.reveal()
 if(fight.picking)return away||watchFight()
 if(away&&scrollY>away.to-5&&scrollY<away.from+5)scrollTo({top:away.from,behavior:glide()})
 away=null
}
async function show(v,act){
 if(v.mode!==state?.mode)enter(v,act)
 // Someone else has logged in, in another tab.
 else if(v.me.created!==state.me.created)arrive(v)
 if(JSON.stringify(v)!==JSON.stringify(state)||act!=='state'){
  const g=v.game,old=state?.game
  let played=false
  if(g&&old?.code===g.code&&g.log.length>old.log.length){
   // Rounds missed while the page slept are skipped, apart from the last.
   kept=placeOf(document.activeElement)
   tutorial.hush()
   watchFight()
   const round=fight.round(g.log.at(-1))
   playMusic()
   await round
   played=true
  }
  if(g&&g.winner!=null&&old?.winner==null){
   play(['win','lose','draw'][g.winner])
   setTimeout(()=>vfx.playVictory(g.winner),80)
  }
  if(state&&g?.winner==null)turnSounds(g,old)
  if(state&&fighting(g)&&!fighting(old)&&g.kind!=='practice'&&!g.tutorial){
   lobby.room=null
   dialog.close()
   if(shown&&shown!=='arena')go('arena')
  }
  if(isPlayer(v.mode)){
   if(g?.result)news.shown(v.me,g.result)
   news.notice(v.me)
  }
  const stirred=state&&(played||fighting(g)&&!fighting(old))
  state=v;render()
  // The result is shown over the fight.
  if(!fighting(g)||g.tutorial)away=null
  if(fighting(g)&&played)followTurn()
  if(stirred)emotes.react()
  if(fighting(g)&&!fighting(old)){
   startedAt=Date.now()
   if(!g.tutorial)scene.scrollIntoView({block:'nearest',behavior:glide()})
   if(!dialog.open)$('#picker button:not(:disabled)')?.focus({preventScroll:true})
  }
  if(act==='leave'&&!g&&parting)toast(parting,{ms:5000})
  // A search lives in the game's memory, and ends when the game restarts or this page was away for too long.
  if(act==='state'&&old?.looking!=null&&!g)toast('Your search has ended. Press Ranked fight to search again.',{ms:6000})
  // The fight began before the game heard that this player wanted to go. Now leaving has a price, so it asks.
  if(act==='leave'&&fighting(g))actions.askgiveup()
  if(act==='upgrade'){upgradedAt=Date.now();play('unlock');dex.celebrate()}
  if(act==='newkey'){go('connect');toast('Done. These lines have your new key.',{ms:5000})}
 }
 // Only what is done in a dialog closes one. The player may have opened another since.
 if(/^(join|create|solo|name|logout|newkey)$/.test(act))dialog.close()
}
function missed(open){toast(open?'Your pick didn’t arrive, so pick again.':'Your pick didn’t arrive in time.',{ms:5000})}
function failed(e,act){
 // It is sent again, and what comes of that is said then.
 if(act==='pick'&&!e.refused)return
 if(!lost)play('error')
 if(act==='join'&&e.refused&&lobby.room)askRoom()
 if(act==='state'){
  if(lost&&!state)dispatchEvent(new Event('stuck'))
  lost=true
  toast(say?.lost?.(state)??'Connecting…',{stay:true})
 }
 else complain(e.message)
}
function complain(text){
 const line=dialog.open&&$('#content p.error')
 if(line)line.textContent=text
 else toast(text)
}
// Something in the dialog that the game would refuse, so it isn't asked.
function refuse(input,text){play('error');complain(text);input.focus()}
function free(){
 if(!live.sending)pressed?.removeAttribute('aria-busy')
 if(!state)return
 if(!shown){
  const {early}=$('#loading').dataset
  for(const el of document.querySelectorAll('[aria-busy]'))el.removeAttribute('aria-busy')
  route()
  if(early)$('[data-do="'+early+'"]')?.click()
 }
 if(!lost)keeper.again()
 showNext()
}
// The button whose answer is on its way.
let pressed=null
// Looking for news doesn't keep the player from choosing. What they choose is sent right after it.
const occupied=()=>live.busy&&live.busy!=='state'
function send(move){
 const g=state.game,pick=!occupied()&&fighting(g)&&fight.pick(move)
 if(pick)call('pick',{...pick,round:g.round,code:g.code})
}
// After choosing an agent or opening the Change screen: new buttons, and the keyboard goes where it is needed.
function redraw(){
 live.forget()
 render()
 $(fight.picking?'#picker button:not(:disabled)':'#controls .pick:not(:disabled)')?.focus({preventScroll:true})
 followTurn()
}
const openPractice=()=>modal(...practiceDialog(state.me,{foes:lobby.foes(),chosen:!!lobby.rivals,pays:isPlayer(state.mode)}))
// Whoever joins a full team pushes someone out, and the player should hear who.
// Without an account, the page keeps the team itself.
function keepTeam(){
 if(!isPlayer(state.mode)||!isTeam(lobby.team))return
 state.me.team=lobby.team
 keeper.keep({team:lobby.team,created:state.me.created})
}
function joined(id,out){
 const {name}=agent(id)
 toast(out?name+' is in. '+agent(out).name+' steps out.':name+' is on your team')
}
// from: what this page shows. The game may be further by the time it hears of the press.
let parting=''
function leave(){
 const g=state.game,from=g.p.length===1?'wait':g.winner==null?'fight':'result'
 parting=from==='fight'?gaveUp(g):''
 call('leave',{code:g.code,from})
}
const actions={
 login(){location.assign(loginUrl())},
 music(){music.toggle();showMusic(music.on)},
 sound(){sound=!sound;store.set('mute',sound?'0':'1');music.keep();quiet();render()},
 view:(...at)=>go(at.join('/')),
 ok(){dialog.close()},
 // Past the header. The place is only there while the keyboard is on it, so a click elsewhere behaves as before.
 skip(){
  const to=$(shown==='home'?'#home':'main')
  to.tabIndex=-1;to.focus()
  to.addEventListener('blur',()=>to.removeAttribute('tabindex'),{once:true})
 },
 agent(id){dialog.close();go('agents/'+id)},
 profile(){modal(...accountDialog(state.me,{online:state.mode==='online'}))},
 logout(){call('logout')},
 save(){
  const country=$('#country'),input=$('#name'),name=input.value.trim()
  if(!validName(name))return refuse(input,NAME_RULE)
  call('name',{name,title:$('#title-sel')?.value??'',...(!country.disabled&&{country:country.value})})
 },
 hidesteps(){lobby.hideSteps();render()},
 rules(){modal(...rulesDialog(!state.game))},
 try(){
  dialog.close();go('arena')
  if(!state.game)needsTutorial(state.me)?call('tutorial'):openPractice()
 },
 practice:openPractice,
 tutorial(){dialog.close();go('arena');if(state.game)leave();call('tutorial')},
 // The invitation comes back once the tutorial is over.
 warmup(){actions.tutorial();due.push(invitation)},
 solo(level){call('solo',{...lobby.payload(),difficulty:level})},
 // forgotten: the game no longer knows who the friend was, so this opens a room with an invite to send.
 rematch(){
  const {kind,difficulty,forgotten}=state.game
  if(kind==='practice')call('solo',{...lobby.payload(),difficulty})
  else call(forgotten?'create':'rematch',lobby.payload())
 },
 ranked(){call('ranked',{team:lobby.team})},
 friend(){modal(...friendDialog(lobby.team,state.openRooms??[]))},
 create(){call('create',{team:lobby.team})},
 connect(){
  const input=$('#code'),code=input.value.trim().toUpperCase()
  if(code.length!==6)return refuse(input,'A code has 6 characters.')
  call('join',{code,typed:true,team:lobby.team})
 },
 quickjoin(code){call('join',{code,team:lobby.team})},
 joinroom(){
  if(state.mode==='visitor')return actions.login()
  if(!isTeam(lobby.team))return toast('Pick three agents first')
  if(state.game)leave()
  call('join',{code:lobby.room.code,team:lobby.team})
 },
 leave,
 giveup(){dialog.close();if(fighting(state.game))leave()},
 askgiveup(){modal(...giveUpDialog(state.game))},
 async copy(){
  const link=lobby.link(state.game)
  if(await copy(link))toast('Invite copied')
  else modal(...shareDialog(say.share,link))
 },
 move(m){send(+m)},
 agentin(i){if(fight.select(+i))redraw()},
 change(){if(fight.change())redraw()},
 keep(){if(fight.keep())redraw()},
 emotes(){openedAt=Date.now();emotes.toggle()},
 emote(id){emotesAt=Date.now();emotes.say(id)},
 mutefoe(){emotes.mute()},
 card(id){
  if(state.game)return
  const out=lobby.toggle(id)
  keepTeam();render()
  if(out)joined(id,out)
 },
 use(id){
  const out=lobby.bring(id)
  dialog.close();keepTeam();render();go('arena')
  joined(id,out)
 },
 versus(id){lobby.against(id);due.push(openPractice);go('arena')},
 ladder(){lobby.ladder();openPractice()},
 upgrade(id,to){if(settled(upgradedAt))call('upgrade',{agent:id,to:+to})},
 dexmove(i){dex.play(+i)},
 dexmode(mode){dex.setMode(mode)},
 tryout(side,m){guide.choose(+side,+m)},
 board(code=''){leaderboard.show(code)},
 retry(){leaderboard.retry()},
 refights(){leagues.retry()},
 allranks(){leaderboard.toggleAll()},
 allbadges(){progress.toggleAll()},
 showkey(){connect.toggleKey()},
 copycommand(which){connect.copyCommand(which)},
 disconnect(){modal(...disconnectDialog(Object.keys(state.me.computers).length,state.online))},
 newkey(){call('newkey')}
}
const CONFIRMS=/^(solo|giveup|try|tutorial|warmup|rematch|ranked|create|connect|save|joinroom|login|quickjoin|move|agentin|upgrade)$/
document.addEventListener('click',e=>{
 // A press beside the open emotes closes them. Neither that one nor a second one right after may reach what is under them.
 if(emotes.open&&!e.target.closest('#emotes')){e.preventDefault();emotesAt=Date.now();return emotes.close()}
 const el=e.target.closest('button,a[href^="#"]'),[act,...rest]=(el?.dataset.do??'').split(':'),place=placeOf(el),idle=!live.sending&&!fighting(state?.game)
 if(!state||!el||occupied()&&/^(move|agentin|change|keep)$/.test(act)||!settled(startedAt)&&fighting(state.game)&&el.closest('#picker,#controls'))return
 if(!settled(emotesAt)&&!el.closest('#emotes'))return e.preventDefault()
 // In a small window the emotes open right over their button. A press with the keyboard has no detail.
 if(act==='emote'&&e.detail&&Date.now()-openedAt<250)return
 play(act==='leave'?'back':CONFIRMS.test(act)?'confirm':'tap')
 if(Object.hasOwn(actions,act))actions[act](...rest)
 if(idle&&live.sending){
  pressed=el;el.setAttribute('aria-busy','true')
  $('#content p.error')?.replaceChildren()
 }
 refocus(place)
})
document.addEventListener('change',e=>refocus(placeOf(e.target)))
dialog.addEventListener('change',e=>{
 const place=e.target.dataset.rival
 if(place==null)return
 lobby.setRival(+place,e.target.value)
 openPractice()
 $('[data-rival="'+place+'"]').focus()
})
document.addEventListener('keydown',e=>{
 if(!state||dialog.open||e.metaKey||e.ctrlKey||e.altKey||document.activeElement?.matches('input:not([type=range]),select,textarea'))return
 const g=state.game,main=e.key==='Enter'&&!/^(A|BUTTON)$/.test(document.activeElement?.tagName)
 if(shown==='home'&&main){
  e.preventDefault()
  return $('#play').click()
 }
 if(shown==='agents'){
  if(['1','2','3'].includes(e.key))dex.play(+e.key-1)
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')go('agents/'+dex.step(e.key==='ArrowLeft'?-1:1))
 }
 if(shown!=='arena')return
 if(emotes.open)return emotes.key(e)
 if(e.key.toLowerCase()==='t'&&!e.repeat)return emotes.toggle()
 if(fighting(g)&&!occupied()&&!e.repeat){
  const m='qwe'.indexOf(e.key.toLowerCase()),n='123'.indexOf(e.key)
  if(!tutorial.allows(m>=0?'move:'+m:n>=0?'agentin:'+n:e.key==='Escape'?'keep':'change'))return
  if(m>=0){if(fight.pick(m))play('confirm');send(m)}
  else if(n>=0){if(fight.select(n)){play('confirm');redraw()}}
  else if(e.key.toLowerCase()==='c'){if(fight.change()){play('tap');redraw()}}
  else if(e.key==='Escape'&&fight.keep()){play('back');redraw()}
 }else if(main&&!fighting(g)){
  e.preventDefault()
  if(!e.repeat)[...document.querySelectorAll('#arena-view .gold:not(:disabled)')].find(b=>b.offsetParent)?.click()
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
onClose(showNext)
addEventListener('hashchange',()=>{if(state)route()})
call()
document.addEventListener('visibilitychange',()=>{if(!document.hidden)live.wake()})
addEventListener('online',live.wake)
addEventListener('pagehide',live.rest)
addEventListener('pageshow',e=>{if(e.persisted)live.wake()})
setInterval(()=>{if(state){lobby.tick();tellTime()}},200)
// "Last seen 2 minutes ago" and "again in 5 hours" go out of date while the page is open.
const dated={arena:lobby.redate,progress:progress.render,connect:connect.render}
setInterval(()=>{if(state&&dated[shown]&&!document.hidden){const place=placeOf(document.activeElement);dated[shown](state);refocus(place)}},30000)
