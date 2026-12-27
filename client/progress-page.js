// The Progress page: what counted in each coding tool, the player's computers, and badges.
import {achievements,elementsLeft} from '../shared/achievements.js'
import {agent,agents,FAMILIES} from '../shared/agents.js'
import {DAY} from '../shared/days.js'
import {HARNESSES,TOOLS} from '../shared/harnesses.js'
import {codeCoins} from '../shared/rewards.js'
import {BADGES,COINS,KEEP,LEAGUES,USAGE} from '../shared/settings.js'
import {hasAgent} from '../shared/unlocks.js'
import {closeness,connected,cutOff,goalRows,seen,silent,sorted} from './goals.js'
import {coin,crown,icon,medal} from './icons.js'
import {ago,amount,bar,btn,count,localDay,mini,nextLocalDay,timeTo,write} from './ui.js'
import {isPlayer,WORDS} from './words.js'

const SYSTEMS={darwin:'Mac',linux:'Linux',win32:'Windows'}
export const lastDays=(recent,now)=>Array.from({length:KEEP.recent},(_,i)=>localDay(now-(KEEP.recent-1-i)*DAY)).map(day=>({day,tokens:recent[day]??0}))
const shortDay=day=>new Date(day+'T00:00Z').toLocaleDateString('en',{day:'numeric',month:'short',timeZone:'UTC'})
function chart(recent,now){
 const days=lastDays(recent,now),used=days.filter(d=>d.tokens),best=Math.max(...days.map(d=>d.tokens)),sum=used.length?'Used on '+used.length+' of the last '+days.length+' days. The most in a day: '+amount(best)+'.':'Nothing in the last '+days.length+' days.'
 return '<div class="days" role="img" aria-label="'+sum+'">'+days.map(d=>'<i data-day="'+shortDay(d.day)+': '+amount(d.tokens)+'"><b style="height:'+Math.round(d.tokens/USAGE.tokensADay*100)+'%"'+(d.tokens?'':' class="none"')+'></b></i>').join('')+'</div>'
  +'<small class="days-key"><span>'+shortDay(days[0].day)+'</span><span>Today</span></small>'
}
function toolCard(state,t,now){
 const {me,local}=state,x=me.progress.tools[t],{name,family}=HARNESSES[t],day=x.recent[localDay(now)]??0,max=amount(USAGE.tokensADay)
 const head='<div class="tool" style="--tint:'+(FAMILIES[family]?.tint??'#fffef4')+'"><h3>'+name+'</h3>'
 if(!seen(me,t))return head+'<p>Nothing counted yet.'+(local||connected(me)?' Use '+name+' on '+(local?'this':'a connected')+' computer, and it counts by itself.':'')+'</p>'+(local||connected(me)?'':'<a class="link" href="#connect/'+t+'">Connect '+name+' ▸</a>')+'</div>'
 return head+'<p class="today"><span><b>Today</b><span>'+amount(day)+' of '+max+'</span></span>'+bar(day/USAGE.tokensADay,amount(day)+' of '+max+' new tokens today')+'<small>'+(day>=USAGE.tokensADay?'That is the most that counts in a day.':'')+'</small></p>'
  +chart(x.recent,now)+'<dl><div><dt>Counted in total</dt><dd>'+amount(x.tokens)+'</dd></div><div><dt>Prompts</dt><dd>'+count(x.prompts)+'</dd></div><div><dt>Days used</dt><dd>'+count(x.days.length)+'</dd></div></dl></div>'
}
const whatCounts=(me,now)=>'<div class="note"><h3>What counts</h3><ul><li><b>New tokens only:</b> what you send and what the agent writes. When it reads the same conversation again, that is not new work, so it doesn’t count.</li>'
 +'<li><b>At most '+amount(USAGE.tokensADay)+' a day for each tool.</b> More than that is fine, it just doesn’t count.</li>'
 +'<li><b>Coding pays coins:</b> 1 for every '+amount(COINS.tokensPerCoin)+' new tokens, up to '+COINS.codeADay+' a day. Today: '+codeCoins(me,localDay(now))+' of '+COINS.codeADay+'. It starts again in '+timeTo(nextLocalDay(now),now)+'.</li>'
 +'<li><b>Your prompts stay private.</b> They never leave your computer.</li></ul></div>'
export function computers({me,mode,local},now){
 const list=Object.values(me.computers).sort((a,b)=>b.at-a.at)
 return '<h3>Your computers</h3>'+(local?'<p>This computer is counted while the game runs.</p>':'')+(list.length?'<ul class="computers">'+list.map(c=>'<li><b>'+(SYSTEMS[c.os]??'Computer')+'</b><span>'+(c.batch?'Last seen ':'Connected ')+ago(c.at,now)+'</span></li>').join('')+'</ul>'+(silent(me,now)?'<p>Coded since then? Do step 3 on the <a href="#connect">Connect page</a> again.</p>':''):local?'':'<p>'+(cutOff({me,mode,local})?'None connected, so your coding doesn’t count.':'None connected yet.')+'</p>')
  +'<div class="row wrap-row">'+(local&&!list.length?'':'<a class="button" href="#connect">'+(list.length?'Connect another computer':'Connect a computer')+'</a>')+(list.length||mode==='online'?btn('disconnect',(list.length?'Disconnect all':'Log out elsewhere')+' and get a new key'):'')+'</div>'
}
export function progressOf(me,a,today=localDay(Date.now())){
 const done=!!me.earned[a.id],best=done?a.goal:Math.min(a.goal,a.value(me)),value=done||!a.now?best:Math.min(best,a.now(me,today))
 return {done,part:value/a.goal,text:(best>value?'Now ':'')+amount(value,a.unit)+' of '+amount(a.goal,a.unit)+(best>value?'. Best: '+amount(best,a.unit):'')}
}
// What is drawn on a badge, by the start of its id, or by its end for the six of a family. The metal goes by what it pays.
const SIGNS=Object.entries({first:'wave',days:'calendar',gauntlet:'fist','5m':'chip','25m':'chip','100m':'chip','300m':'star',total:'chip','total-10000m':'star','second-tool':'swap',
 'warm-up':'flame','week-one':'flame','habit-loop':'flame',centurion:'star','night-owl':'moon','weekend-warrior':'calendar',polyglot:'code',
 'first-blood':'fist','first-ranked':'arena',spar:'agents',rival:'agents',boss:'agents','lan-champion':'arena',unbroken:'flame',reach:'leaderboard','first-upgrade':'progress','max-level':'star'})
const METALS=Object.entries(BADGES.coins).map(([,coins],i)=>[coins,LEAGUES[i].id])
export function signOf({id,family}){
 const key=family?id.slice(family.length+1):id
 return SIGNS.find(([k])=>k===key)?.[1]??SIGNS.find(([k])=>key.startsWith(k+'-'))?.[1]
}
const metalOf=a=>METALS.find(([coins])=>coins===a.coins)[1]
function badge(me,a,cls=''){
 const {done,part,text}=progressOf(me,a)
 return '<div class="tile badge'+(done?' done':'')+cls+'">'+medal(signOf(a),done?metalOf(a):null)+'<div><b>'+a.name+'</b><p>'+a.rule+'</p>'
  +(part>0&&!done&&a.id.endsWith('gauntlet')?'<p class="left">Still to beat: '+elementsLeft(me.progress.gauntlet[a.family]).join(', ')+'</p>':'')+bar(part,text)+'<small><span>'+(done?icon('tick')+'Earned':text)+'</span><span class="pay">'+coin()+a.coins+'</span></small></div></div>'
}
const unlockTile=(me,id)=>'<a class="tile" href="#agents/'+id+'">'+mini(id,{asleep:true})+'<div><b>'+agent(id).name+'</b>'+goalRows(me,id).map(r=>'<p>'+r.label+'</p>'+bar(r.part,r.label+': '+r.text)+'<small><span>'+(r.done?icon('tick'):'')+r.text+'</span></small>').join('')+'</div></a>'
// A badge that has barely begun is no nearer than one that hasn't, and then the easy ones come first.
const BEGUN=.1
export function nextUp(me){
 const locked=sorted(me,'close').filter(id=>!hasAgent(me,id)).slice(0,2).map(id=>({id,part:closeness(me,id)}))
 const open=achievements.filter(a=>!me.earned[a.id]).map(a=>({a,part:progressOf(me,a).part})).map(x=>x.part>BEGUN?x:{...x,part:0}).sort((x,y)=>y.part-x.part||x.a.coins-y.a.coins)
 return {agents:locked.map(x=>x.id),badges:open.slice(0,3-locked.length).map(x=>x.a)}
}
// What a phone shows of a group before "Show all": the badges the player has, and the next ones, in full rows of two.
export function firstBadges(list,earned){
 const have=list.filter(a=>earned[a.id]).length,room=Math.max(2,have+have%2)-have
 return new Set([...list.filter(a=>earned[a.id]),...list.filter(a=>!earned[a.id]).slice(0,room)])
}
export function createProgressPage(root){
 let state=null,all=false
 function render(next){
  state=next
  if(root.hidden)return
  const {me,mode}=state,now=Date.now()
  function group(name,list){
   const first=firstBadges(list,me.earned)
   return '<h3 class="group">'+name+' <span class="pill">'+list.filter(a=>me.earned[a.id]).length+' of '+list.length+'</span></h3><div class="tiles">'+list.map(a=>badge(me,a,first.has(a)?'':' later')).join('')+'</div>'
  }
  const badges='<section class="badges'+(all?' all':'')+'"><h2>Badges <span class="pill">'+Object.keys(me.earned).length+' of '+achievements.length+'</span></h2><p class="lead">Each one pays coins once, and gives you a title to wear. Press your name at the top to choose one.</p>'
   +Object.entries(FAMILIES).map(([f,{name}])=>group(name,achievements.filter(a=>a.family===f))).join('')+[['tokens','All tools'],['habits','Habits'],['battles','Fights']].map(([k,n])=>group(n,achievements.filter(a=>a.track===k))).join('')
   +(Object.keys(me.earned).length<achievements.length?'<button class="more" data-do="allbadges">'+(all?'Show fewer':'Show all '+achievements.length+' badges')+'</button>':'')+'</section>'
  if(!isPlayer(mode))return write(root,'<h1 class="title">Progress</h1><div class="note">'+WORDS[mode].progress+(mode==='visitor'?btn('login','Log in with GitHub','gold'):'')+'</div>'+badges)
  const next3=nextUp(me),left=[...next3.agents.map(id=>unlockTile(me,id)),...next3.badges.map(a=>badge(me,a))]
  write(root,'<div class="row title"><h1>Progress</h1><span class="pill">'+agents.filter(a=>hasAgent(me,a.id)).length+' of '+agents.length+' agents</span></div>'
   +'<h2>Next up</h2>'+(left.length?'<div class="tiles">'+left.join('')+'</div>':'<div class="tile done finished">'+crown()+'<b>You have everything.</b></div>')
   +'<h2>New tokens</h2><div class="tools">'+TOOLS.map(t=>toolCard(state,t,now)).join('')+'</div>'
   +'<div class="halves">'+whatCounts(me,now)+'<div class="box">'+computers(state,now)+'</div></div>'+badges)
 }
 return {render,start(){render(state)},stop(){all=false},toggleAll(){all=!all;render(state)}}
}
