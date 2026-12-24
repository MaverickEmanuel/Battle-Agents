// Every dialog's text. Each is [title, html].
import {achievements} from '../shared/achievements.js'
import {agent,agents} from '../shared/agents.js'
import {fillOf,RULES} from '../shared/fight.js'
import {countryOpens} from '../shared/player.js'
import {COINS,COUNTRY} from '../shared/settings.js'
import {coin} from './icons.js'
import {btn,countries,dateOf,esc,mini,names,plural,tag,titleOf} from './ui.js'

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
export const joinDialog=(room,team)=>['Join room '+room,'<p>You bring '+team+'. In a room, everyone fights at level 1.</p>'+ERROR+btn('joinroom','Join fight','gold')+btn('ok','Change my team first')]
export const inviteDialog=room=>['Join room '+room,'<p>You are invited to a fight. Log in with GitHub first, and you come straight back to it.</p>'+btn('login','Log in to join','gold')+btn('ok','Not now')]
export const loginFailedDialog=()=>['Login didn’t work','<p>GitHub didn’t confirm who you are, so you are not logged in. You can still practice.</p>'+btn('login','Try again','gold')+btn('ok','Not now')]
export const loginClosedDialog=()=>['Not open to everyone yet','<p>SwarmBrawl isn’t open to everyone yet, and your GitHub account isn’t on the list. No account was made.</p><p>You can still practice against the computer without an account.</p>'+btn('try','Try a fight','gold')+btn('ok','Close')]
export const loginEndedDialog=()=>['You are logged out','<p>Your login has ended. Log in again to go on with your account.</p>'+btn('login','Log in with GitHub','gold')+btn('ok','Not now')]
export const shareDialog=(title,link)=>[title,'<p>Send this link to your opponent.</p><input readonly aria-label="Invite link" value="'+esc(link)+'">']

export function friendDialog(team,rooms){
 return ['Play a friend','<p>Everyone fights at level 1, so only skill counts. No trophies and no coins. You bring '+names(team)+'.</p>'
  +(rooms.length?'<div class="open-rooms"><p><b>Open rooms</b></p>'+rooms.map((r,i)=>btn('quickjoin:'+esc(r.code),'Fight '+esc(r.host)+titleOf(r.title),i?'':'gold')).join('')+'</div>':'')
  +btn('create','Create a room',rooms.length?'':'gold')+'<p class="or"><span>or join one</span></p><div class="row join"><input id="code" maxlength=6 autocomplete="off" placeholder="Room code" aria-label="Room code">'+btn('connect','Join')+'</div>'+ERROR]
}
export const CPU_LEVELS={
 spar:{name:'Spar',text:'Easy. It guesses half of the time.'},
 rival:{name:'Rival',text:'It learns your habits, and slips now and then.'},
 boss:{name:'Boss',text:'It learns your habits and doesn’t slip.'}
}
// foes: the three agents the computer brings. chosen: the player picked them. pays: whether coins count here.
export function practiceDialog({difficulty,foes,chosen,pays}){
 const list=agents.map(a=>[a.id,a.name])
 return ['Practice','<p>Against the computer, at your team’s level. No trophies.</p><div class="levels">'
  +Object.entries(CPU_LEVELS).map(([k,l])=>'<button class="'+(k===difficulty?'gold':'')+'" data-do="solo:'+k+'"><span>'+l.name+(pays?'<span class="price">'+coin()+COINS.practice[k]+'</span>':'')+'</span><small>'+l.text+'</small></button>').join('')+'</div>'
  +(pays?'<small>The coins are for a win.</small>':'')
  +'<p class="brings"><b>The computer brings</b>'+(chosen?'<button class="plain" data-do="ladder">Surprise me</button>':'')+'</p><div class="foes">'+foes.map((id,i)=>'<label>'+mini(id)+'<select data-rival="'+i+'" aria-label="The computer’s agent '+(i+1)+'">'+options(list,id)+'</select></label>').join('')+'</div>']
}
export const newAgentsDialog=ids=>[ids.length>1?ids.length+' new agents':'New agent',
 ids.map(id=>'<div class="unlocked">'+mini(id)+'<b>'+agent(id).name+'</b>'+tag(id)+'<small>'+agent(id).type+'</small></div>').join('')+btn('agent:'+ids[0],'See '+agent(ids[0]).name+' in action','gold')+btn('ok','Close')]
export const badgeNews=list=>(list.length===1?'New badge: '+list[0].name:list.length+' new badges')+'. +'+plural(list.reduce((n,a)=>n+a.coins,0),'coin')
export const disconnectDialog=(n,online)=>['Disconnect all?','<p>'+(n===1?'Your computer stops':'Your '+n+' computers stop')+' counting until you paste the new line on '+(n===1?'it':'each of them')+'. The old key stops working at once.'+(online?' You are also logged out everywhere but here.':'')+'</p><p>You keep everything that has counted.</p>'+ERROR+btn('newkey','Disconnect all','gold')+btn('ok','Keep them connected')]
export const giveUpDialog=g=>['Give up?','<p>'+esc(g.p[1].name)+' wins. You lose '+(g.worth?.lose?plural(g.worth.lose,'trophy','trophies'):'no trophies')+'.</p>'+btn('ok','Keep fighting','gold')+btn('giveup','Give up')]
export const rulesDialog=canLearn=>['How fights work','<div class="guide"><div><b>Pick in secret</b><p>Both sides choose a move, then both are revealed together. Your agent stays in until you change it. Changing is free, and hidden until the reveal.</p></div>'
 +'<div><b>Attacks and shields</b><p>If both sides attack, both attacks land, and <span class="m1"><b class="m">Power</b></span> hits hardest. <span class="m2"><b class="m">Shield</b></span> stops Power and hits back, but <span class="m0"><b class="m">Quick</b></span> smashes it for '+Math.round((RULES.smash-1)*100)+'% more damage.</p></div>'
 +'<div><b>Context</b><p>Each agent has '+RULES.blocks+' blocks. Quick fills '+fillOf(0)+', Power and Shield fill '+fillOf(1)+', and a round of rest clears '+RULES.rest+'. A full agent compacts: it sits out a round, returns empty, and takes '+RULES.wear*100+'% more damage for the rest of the fight. This adds up each time. Your last agent never compacts.</p></div>'
 +'<div><b>Levels</b><p>Each level gives '+Math.round(RULES.growth*100)+'% more HP and damage. An agent starts with '+RULES.hp+' HP.</p></div>'
 +'<div><b>Winning</b><p>Knock out all three. In a ranked fight, that brings trophies and coins.</p></div></div>'+btn('ok','Got it','gold')+(canLearn?btn('view:guide','Read the whole guide'):'')]
