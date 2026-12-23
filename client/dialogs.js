// The dialogs about names, invites, logging in and the leaderboard. Each is [title, html].
import {achievements} from '../shared/achievements.js'
import {btn,titleOf} from './ui.js'

const ERROR='<p class=error role=alert></p>'
// first: right after someone's first login.
export function nameDialog(me,{first=false,online=false}={}){
 const titles=achievements.filter(a=>me.earned[a.id])
 return [first?'Choose your player name':'Player name',
  (first?'<p>Other players see this name. You can change it later: press it at the top of the page.</p>':'')
  +'<input aria-label="Player name" maxlength=16 value="'+me.name+'">'
  +(titles.length?'<label class="pick-title">Title <select id="title-sel"><option value="">None</option>'+titles.map(a=>'<option value="'+a.id+'"'+(a.id===me.title?' selected':'')+'>'+a.name+'</option>').join('')+'</select></label>':'')
  +ERROR+btn('save','Save','gold')+(online&&!first?btn('logout','Log out'):'')]
}
export const joinDialog=(room,team)=>['Join room '+room,'<p>You will bring '+team+'.</p>'+ERROR+btn('joinroom','Join fight','gold')+btn('ok','Change my team first')]
export const inviteDialog=room=>['Join room '+room,'<p>You are invited to a fight. Log in with GitHub first, and you come straight back to it.</p>'+btn('login','Log in to join','gold')+btn('ok','Not now')]
export const loginFailedDialog=()=>['Login didn’t work','<p>GitHub didn’t confirm who you are, so you are not logged in. You can still play solo.</p>'+btn('login','Try again','gold')+btn('ok','Not now')]
export const loginEndedDialog=()=>['You are logged out','<p>Your login has ended. Log in again to go on with your account.</p>'+btn('login','Log in with GitHub','gold')+btn('ok','Not now')]
export const boardDialog=(points,best)=>['Leaderboard','<p>'+points+(best?' · Best streak 🔥'+best:'')+'</p><div id=board-list role=status><p>Loading…</p></div>']
export const boardFailed='<p>The leaderboard didn’t load.</p>'+btn('board','Try again')
export const boardList=({board,rank})=>(rank?'<p>Your rank: <b>'+rank+'</b></p>':'')
 +(board.length?'<ol>'+board.map(x=>'<li>'+x.name+titleOf(x.title)+'<span>'+x.wins+(x.wins===1?' win':' wins')+' · '+x.score+' pts</span></li>').join('')+'</ol>':'<p>Nobody has won a fight yet. Be the first.</p>')
