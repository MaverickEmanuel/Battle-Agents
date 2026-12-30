// Every dialog's text. Each is [title, html].
import {achievements} from '../shared/achievements.js'
import {agent,agents} from '../shared/agents.js'
import {fillOf,RULES} from '../shared/fight.js'
import {HARNESSES} from '../shared/harnesses.js'
import {leagueAt} from '../shared/league.js'
import {countryOpens} from '../shared/player.js'
import {COINS,COUNTRY,MATCH} from '../shared/settings.js'
import {unlockFor} from '../shared/unlocks.js'
import {coin} from './icons.js'
import {amount,btn,countries,dateOf,esc,mini,names,plural,tag,titleOf} from './ui.js'

const ERROR='<p class=error role=alert></p>'
const options=(list,now)=>list.map(([value,name])=>'<option value="'+value+'"'+(value===now?' selected':'')+'>'+name+'</option>').join('')
export function accountDialog(me,{first=false,online=false,now=Date.now()}={}){
 const titles=achievements.filter(a=>me.earned[a.id]),opens=countryOpens(me),locked=opens>now
 return [first?'Choose your name':'Your account',
  '<label class="field">Player name <input id="name" maxlength=16 autocomplete="off" value="'+esc(me.name)+'"></label><small>Other players see it. 2 to 16 letters, numbers, _ or -</small>'
  +'<label class="field">Country <select id="country"'+(locked?' disabled':'')+'><option value="">Rather not say</option>'+options(countries(),me.country)+'</select></label><small>'+(locked?'You can change it again on '+dateOf(opens)+'.':'For the country leaderboard. After your first choice, you can change it once every '+COUNTRY.days+' days.')+'</small>'
  +(titles.length?'<label class="field">Title <select id="title-sel"><option value="">None</option>'+options(titles.map(a=>[a.id,a.name]),me.title)+'</select></label>':'')
  +ERROR+btn('save','Save','gold')+(online&&!first?btn('logout','Log out'):'')]
}
// host: who waits in the room. fresh: this player hasn't learned the rules yet. closed: only invited testers can log in.
export function inviteDialog({host},{visitor,fresh,closed,team}){
 const them=host?esc(host):'Your friend'
 return [them+' wants to fight you','<p><b>Pick a move in secret.</b> Quick beats Shield, Shield beats Power, Power beats Quick. You have '+MATCH.pick+' seconds each round.</p>'
  +'<p>'+(visitor?closed?'SwarmBrawl is still being tested. For now, you can only log in if your GitHub name is on the list of testers.':'Log in with GitHub first. You come straight back here.':'You bring '+team+'. Everyone fights at level 1.')+'</p>'+ERROR
  +btn('joinroom',(visitor?'Log in to fight ':'Fight ')+them,'gold')+(fresh?btn('warmup','Practice first (2&nbsp;minutes)'):'')+btn('ok',visitor?'Not now':'Change my team first')]
}
export const roomGoneDialog=visitor=>['This room is closed','<p>Your friend has left, or the fight has already started. Ask for a new link.</p>'+btn(...visitor?['try','Play the computer']:['friend','Open your own room'],'gold')+btn('ok','Close')]
export const loginFailedDialog=()=>['Login didn’t work','<p>GitHub didn’t confirm who you are, so you are not logged in. You can still practice.</p>'+btn('login','Try again','gold')+btn('ok','Not now')]
export const loginClosedDialog=()=>['Not open to everyone yet','<p>SwarmBrawl isn’t open to everyone yet, and your GitHub account isn’t on the list. No account was made.</p><p>You can still practice against the computer without an account.</p>'+btn('try','Play now','gold')+btn('ok','Close')]
export const loginEndedDialog=()=>['You are logged out','<p>Your login has ended. Log in again to go on with your account.</p>'+btn('login','Log in with GitHub','gold')+btn('ok','Not now')]
export const shareDialog=(title,link)=>[title,'<p>Send this link to your opponent.</p><input readonly aria-label="Invite link" value="'+esc(link)+'">']

export function friendDialog(team,rooms){
 return ['Play a friend','<p>Everyone fights at level 1, so only skill counts. No trophies and no coins. You bring '+names(team)+'.</p>'
  +'<div class="rooms">'+roomList(rooms)+'</div><p class="or"><span>or join one</span></p><div class="row join"><input id="code" maxlength=6 autocomplete="off" placeholder="Room code" aria-label="Room code">'+btn('connect','Join')+'</div>'+ERROR]
}
// The part of it that changes while it is open.
export const roomList=rooms=>(rooms.length?'<div class="open-rooms"><p><b>Open rooms</b></p>'+rooms.map((r,i)=>btn('quickjoin:'+esc(r.code),'Fight '+esc(r.host)+titleOf(r.title),i?'':'gold')).join('')+'</div>':'')
 +btn('create','Create a room',rooms.length?'':'gold')
// Badges use the names, so the words that say how hard it is stand before them.
const CPU_LEVELS={
 spar:{hard:'Easy',name:'Spar',text:'It picks at random half of the time.'},
 rival:{hard:'Medium',name:'Rival',text:'It learns your habits, but makes mistakes.'},
 boss:{hard:'Hard',name:'Boss',text:'It learns your habits and makes no mistakes.'}
}
export const levelName=k=>CPU_LEVELS[k].hard+' · '+CPU_LEVELS[k].name
const RULES_BUTTON='Learn the rules (2 minutes)'
// me: the gold button is the first thing this player hasn't done yet. foes: the three agents the computer brings.
// chosen: the player picked them. pays: whether coins count here.
export function practiceDialog(me,{foes,chosen,pays}){
 const list=agents.map(a=>[a.id,a.name]),next=!me.tutored?'':Object.keys(CPU_LEVELS).find(k=>!me.progress.cleared[k].length)??'boss'
 return ['Practice',btn('tutorial',RULES_BUTTON,me.tutored?'plain':'gold')+'<p>Or fight the computer. Losing costs nothing.</p><div class="levels">'
  +Object.entries(CPU_LEVELS).map(([k,l])=>'<button class="'+(k===next?'gold':'')+'" data-do="solo:'+k+'"><span>'+levelName(k)+(pays?'<span class="price">'+coin()+COINS.practice[k]+'</span>':'')+'</span><small>'+l.text+'</small></button>').join('')+'</div>'
  +(pays?'<small>The coins are for a win.</small>':'')
  +'<details'+(chosen?' open':'')+'><summary>Choose the opponents</summary><div class="foes">'+foes.map((id,i)=>'<label>'+mini(id)+'<select data-rival="'+i+'" aria-label="The computer’s agent '+(i+1)+'">'+options(list,id)+'</select></label>').join('')+'</div>'+(chosen?'<button class="plain" data-do="ladder">Surprise me</button>':'')+'</details>']
}
function earnedBy(id){
 const {harness,league,tokens,trophies}=unlockFor(id)
 return 'You used '+amount(tokens)+' new tokens in '+HARNESSES[harness].name+(trophies?' and reached '+leagueAt(league).name:'')+'.'
}
export const newAgentsDialog=ids=>[ids.length>1?ids.length+' new agents':'New agent',
 ids.map(id=>'<div class="unlocked">'+mini(id)+'<b>'+agent(id).name+'</b>'+tag(id)+'<small>'+earnedBy(id)+'</small></div>').join('')
 +btn('use:'+ids[0],ids.length>1?'Add '+agent(ids[0]).name+' to my team':'Add to my team','gold')+btn('agent:'+ids[0],'See '+agent(ids[0]).name+' in action')]
export const badgeNews=list=>(list.length===1?'New badge: '+list[0].name:list.length+' new badges')+'. +'+plural(list.reduce((n,a)=>n+a.coins,0),'coin')
// An online game also offers this to a player without a computer, because it ends their other logins.
export const disconnectDialog=(n,online)=>[n?'Disconnect all?':'Log out elsewhere?','<p>'
 +(n?(n===1?'Your computer stops':'Your '+n+' computers stop')+' counting until you paste the new line on '+(n===1?'it':'each of them')+'. The old key stops working at once.'+(online?' You are also logged out everywhere but here.':'')
  :'You stay logged in here. Every other browser has to log in again. You also get a new connection key, and the old one stops working at once.')
 +'</p><p>You keep everything that has counted.</p>'+ERROR+btn('ok',n?'Stay connected':'Keep my logins','gold')+btn('newkey',n?'Disconnect all':'Log out elsewhere')]
export const giveUpDialog=g=>['Give up?','<p>'+esc(g.p[1].name)+' wins.'+(g.kind==='ranked'?' You lose '+(g.worth?.lose?plural(g.worth.lose,'trophy','trophies'):'no trophies')+'.':'')+'</p>'+btn('ok','Keep fighting','gold')+btn('giveup','Give up')]
// name: of the volume, as in audio/volume.js. sound-settings.js fills in what can change.
const soundRow=(name,label)=>'<div class="sound-row"><button class="flip" role="switch" data-do="flip:'+name+'" aria-label="'+label+'"></button><label for="'+name+'">'+label+'<span class="sr"> volume</span></label><span class="level" aria-hidden="true"></span><input class="slider" id="'+name+'" data-volume="'+name+'" type="range" min="0" max="100"></div>'
export const settingsDialog=()=>['Settings',soundRow('music','Music')+soundRow('effects','Sound effects')]
export const rulesDialog=canLearn=>['How fights work','<div class="guide"><div><b>Pick in secret</b><p>Both sides choose a move, then both are revealed together. Your agent stays in until you change it. Changing is free, and hidden until the reveal. The other side can do it too.</p></div>'
 +'<div><b>Attacks and shields</b><p>If both sides attack, both attacks land, and <span class="m1"><b class="m">Power</b></span> hits hardest. <span class="m2"><b class="m">Shield</b></span> stops Power and hits back, but <span class="m0"><b class="m">Quick</b></span> smashes it for '+Math.round((RULES.smash-1)*100)+'% more damage.</p></div>'
 +'<div><b>Purple blocks</b><p>Each agent has '+RULES.blocks+'. Quick fills '+fillOf(0)+', Power and Shield fill '+fillOf(1)+', and a round of rest clears '+RULES.rest+'. A full agent sits out a round, comes back empty, and takes '+RULES.wear*100+'% more damage for the rest of the fight. This adds up each time. Your last agent never sits out.</p></div>'
 +'<div><b>Levels</b><p>Each level gives '+Math.round(RULES.growth*100)+'% more HP and damage. An agent starts with '+RULES.hp+' HP.</p></div>'
 +'<div><b>Winning</b><p>Knock out all three. If the last two agents fall in the same round, the one that had more HP before that round wins. A ranked win brings trophies and coins.</p></div>'
 +'<div><b>Time</b><p>Against another player you have '+MATCH.pick+' seconds to pick. Miss two rounds in a row, and you lose.</p></div></div>'+btn('ok','Got it','gold')+(canLearn?btn('view:guide','Read the whole guide'):'')]
