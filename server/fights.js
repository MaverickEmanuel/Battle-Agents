// Rooms, fights in progress and the clock. It is told who does what, and knows nothing about HTTP.
import {randomBytes} from 'node:crypto'
import {award,hasAgent,recordWin} from '../shared/achievements.js'
import {isLegal,isTeam} from '../shared/fight.js'
import {knockoutsBy,lockIn,movesOf,newMatch,randomPick,viewFor} from '../shared/match.js'
import {chooseCpu,cpuTeam,isLevel} from '../shared/cpu.js'

// Picks against another player have a time limit. It starts once both pages have shown the last round, or after SHOW
// at the latest. LATE allows for a pick already on its way.
const PICK=20000,SHOW=15000,LATE=1000
// A fight or room that nobody comes back to for this long is left on their behalf.
const IDLE=3600000
// Online, a fight someone leaves before this many rounds earns nothing. Otherwise two accounts could trade wins in seconds.
const SHORT=3
// An error with a status is the player's to read. Any other error is ours.
export const check=(ok,msg,status=400)=>{if(!ok)throw Object.assign(Error(msg),{status})}
const level=(d,other)=>typeof d==='string'&&isLevel(d)?d:other
const waiting=g=>g.p.length===1
const running=g=>g?.p.length===2&&g.winner==null

// listed: waiting rooms are on everyone's screen. here(id): does this player have a page open?
// tell(ids,by): what these players see has changed, or what everyone sees if ids is null. by is the page that did it.
export function createFights({store,listed,here,tell}){
 // Everything unfinished, by its code. And what each player is looking at, which can be a fight that is over.
 const fights=new Map(),active=new Map()
 const startClock=g=>Object.assign(g,{seen:[false,false],deadline:Date.now()+SHOW+PICK})
 // After a restart both pages need time to come back, so the round gets its full time again.
 for(const g of store.fights()){
  g.touched=Date.now()
  if(running(g)&&!g.solo)startClock(g)
  fights.set(g.code,g)
  for(const id of g.keys)if(id)active.set(id,g)
 }
 function newCode(){
  let code
  do{code=randomBytes(3).toString('hex').toUpperCase()}while(fights.has(code))
  return code
 }
 function keep(g){
  g.touched=Date.now()
  store.saveFight(g)
 }
 const pointsFor=g=>g.solo?10:!listed&&g.ended&&g.log.length<SHORT?0:30
 function finish(g,w){
  g.winner=w
  const winner=g.keys[w],loser=w===2?null:g.keys[1-w]
  store.transaction(()=>{
   if(winner&&pointsFor(g))store.update(winner,u=>{
    u.score+=pointsFor(g);u.wins++;u.streak++
    u.bestStreak=Math.max(u.bestStreak,u.streak)
    recordWin(u,{solo:g.solo,difficulty:g.difficulty,foes:g.p[1-w].team.map(a=>a.id),knockouts:knockoutsBy(g,w)})
    award(u)
   })
   if(loser)store.update(loser,u=>{u.streak=0})
   store.dropFight(g.code)
  })
  fights.delete(g.code)
 }
 // Starts the next round. The CPU commits straight away, before the player has chosen.
 function openRound(g){
  if(g.solo)lockIn(g,1,chooseCpu(g,1,movesOf(g,0),{level:g.difficulty}))
  else startClock(g)
 }
 function afterPick(g,revealed){
  if(revealed&&g.winner==null)openRound(g)
  if(g.winner==null)keep(g)
  else finish(g,g.winner)
 }
 // The first miss plays a random move. A second in a row forfeits.
 function expire(g){
  if(Date.now()<g.deadline+LATE)return
  const late=[0,1].filter(s=>!g.picks[s]),out=late.filter(s=>g.missed[s])
  if(out.length){g.ended='time';finish(g,out.length===2?2:1-out[0])}
  else{
   let revealed=false
   for(const s of late){g.missed[s]=true;revealed=lockIn(g,s,randomPick(g,s),{auto:true})}
   afterPick(g,revealed)
  }
  tell(g.keys)
 }
 // Whose pages show this player's name: also the other side's, or everyone's while their room is listed.
 function audience(id){
  const g=active.get(id)
  return !g?[id]:listed&&waiting(g)?null:g.keys
 }
 function begin(g,by){
  keep(g)
  fights.set(g.code,g)
  active.set(g.keys[0],g)
  tell(audience(g.keys[0]),by)
 }
 function beginSolo(id,team,cpu,difficulty,by){
  const g={...newMatch([team,cpuTeam(cpu,store.player(id).progress.cpuWins,team)]),code:newCode(),keys:[id,null],solo:true,difficulty}
  openRound(g)
  begin(g,by)
 }
 const beginRoom=(id,team,quick,by)=>begin({...newMatch([team]),code:newCode(),keys:[id],solo:false,quick,missed:[false,false]},by)
 function join(g,id,team,by){
  Object.assign(g,newMatch([g.p[0].team.map(a=>a.id),team]),{keys:[g.keys[0],id]})
  openRound(g)
  keep(g)
  active.set(id,g)
  tell(listed?null:g.keys,by)
 }
 function leave(id,by){
  const g=active.get(id),others=running(g)||waiting(g)?audience(id):[id]
  if(running(g)){g.ended='left';finish(g,1-g.keys.indexOf(id))}
  else if(waiting(g)){
   store.dropFight(g.code)
   fights.delete(g.code)
  }
  active.delete(id)
  tell(others,by)
 }
 // Someone else who wants a fight now and has a page open. Private rooms are only for whoever has the code.
 const opponentFor=id=>[...fights.values()].find(g=>waiting(g)&&(g.quick||listed)&&g.keys[0]!==id&&here(g.keys[0]))
 // A page opened. If its player was waiting for a fight, someone may have started waiting while they were gone.
 function back(id){
  const mine=active.get(id)
  if(!mine?.quick||!waiting(mine))return
  const g=opponentFor(id)
  if(!g)return
  leave(id)
  join(g,id,mine.p[0].team.map(a=>a.id))
 }
 const checkFree=id=>check(!active.has(id),'Leave your current fight first')
 const checkTeam=(id,team)=>{
  const u=store.player(id)
  check(isTeam(team)&&team.every(a=>hasAgent(u,a)),'Choose three different agents you have unlocked')
  return team
 }
 const acts={
  solo(id,b,by){
   checkFree(id)
   beginSolo(id,checkTeam(id,b.team),b.cpu,level(b.difficulty,'rival'),by)
  },
  rematch(id,b,by){
   const g=active.get(id)
   if(g?.solo&&g.winner!=null)beginSolo(id,checkTeam(id,b.team??g.p[0].team.map(a=>a.id)),b.cpu,level(b.difficulty,g.difficulty),by)
  },
  create(id,b,by){
   checkFree(id)
   beginRoom(id,checkTeam(id,b.team),false,by)
  },
  quick(id,b,by){
   checkFree(id)
   const team=checkTeam(id,b.team),g=opponentFor(id)
   if(g)join(g,id,team,by)
   else beginRoom(id,team,true,by)
  },
  join(id,b,by){
   checkFree(id)
   const team=checkTeam(id,b.team),g=fights.get(b.code)
   check(g&&waiting(g),'Room unavailable')
   join(g,id,team,by)
  },
  pick(id,b,by){
   const g=active.get(id),i=g?.keys.indexOf(id),pick={agent:b.agent,move:b.move}
   check(running(g)&&g.code===b.code&&g.round===b.round&&!g.picks[i]&&isLegal(g.p[i],pick),'Move unavailable')
   const revealed=lockIn(g,i,pick)
   if(!g.solo)g.missed[i]=false
   afterPick(g,revealed)
   tell(g.keys,by)
  },
  leave(id,b,by){
   const g=active.get(id)
   if(!g)return
   check(!b.code||g.code===b.code,'Room changed')
   // Someone joined just as this player pressed Cancel. That isn't giving up a fight.
   if(b.waiting&&running(g))return
   leave(id,by)
  }
 }
 function act(id,b){
  const g=active.get(id),by={id,tab:b.tab}
  if(g)g.touched=Date.now()
  if(running(g)&&!g.solo){
   const i=g.keys.indexOf(id)
   if(b.seen===g.code+':'+g.round&&!g.seen[i]){
    g.seen[i]=true
    const deadline=Date.now()+PICK
    if(g.seen[1-i]&&deadline<g.deadline){g.deadline=deadline;tell(g.keys,by)}
   }
   expire(g)
  }
  if(Object.hasOwn(acts,b.act))acts[b.act](id,b,by)
 }
 // The clock also runs when nobody asks. Checking a fight again changes nothing.
 // A fight with a winner is only still here if saving the result failed.
 function tick(){
  for(const g of fights.values()){
   if(running(g)&&!g.solo)expire(g)
   else if(g.winner!=null)finish(g,g.winner)
  }
 }
 function sweep(){
  for(const [id,g] of active){
   // A solo fight keeps nobody waiting: at home it stays, and online it may take a day.
   const longest=!g.solo?IDLE:listed?Infinity:24*IDLE
   if(Date.now()-g.touched>=longest)leave(id)
  }
 }
 // Everything one player may see of a fight. Never the other side's pick, and never anyone's key.
 function gameFor(g,i){
  const view=viewFor(g,i)
  return {...view,code:g.code,solo:g.solo,quick:g.quick,difficulty:g.difficulty,ended:g.ended,points:pointsFor(g),
   p:view.p.map((p,s)=>{const k=g.keys[i?1-s:s],{name,title}=k?store.player(k):{name:'CPU',title:''};return {...p,name,title}})}
 }
 function view(id){
  const g=active.get(id)
  const openRooms=!listed?[]:[...fights.values()].filter(r=>waiting(r)&&r.keys[0]!==id).map(r=>{const {name,title}=store.player(r.keys[0]);return {code:r.code,host:name,title}})
  return {openRooms,game:g&&gameFor(g,g.keys.indexOf(id)),...(running(g)&&!g.solo&&{left:Math.max(0,g.deadline-Date.now())})}
 }
 return {act,view,audience,back,tick,sweep}
}
