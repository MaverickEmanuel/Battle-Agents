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
// An error with a status is the player's to read. Any other error is ours.
export const check=(ok,msg,status=400)=>{if(!ok)throw Object.assign(Error(msg),{status})}
const level=(d,other)=>typeof d==='string'&&isLevel(d)?d:other
const waiting=g=>g.p.length===1
const running=g=>g?.p.length===2&&g.winner==null

export function createFights({store}){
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
 function finish(g,w){
  g.winner=w
  const winner=g.keys[w],loser=w===2?null:g.keys[1-w]
  store.transaction(()=>{
   if(winner)store.update(winner,u=>{
    u.score+=g.solo?10:30;u.wins++;u.streak++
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
  if(out.length){g.ended='time';return finish(g,out.length===2?2:1-out[0])}
  let revealed=false
  for(const s of late){g.missed[s]=true;revealed=lockIn(g,s,randomPick(g,s),{auto:true})}
  afterPick(g,revealed)
 }
 function begin(g){
  keep(g)
  fights.set(g.code,g)
  active.set(g.keys[0],g)
 }
 function beginSolo(id,team,cpu,difficulty){
  const g={...newMatch([team,cpuTeam(cpu,store.player(id).progress.cpuWins,team)]),code:newCode(),keys:[id,null],solo:true,difficulty}
  openRound(g)
  begin(g)
 }
 function join(g,id,team){
  Object.assign(g,newMatch([g.p[0].team.map(a=>a.id),team]),{keys:[g.keys[0],id]})
  openRound(g)
  keep(g)
  active.set(id,g)
 }
 function leave(id){
  const g=active.get(id)
  if(running(g)){g.ended='left';finish(g,1-g.keys.indexOf(id))}
  else if(waiting(g)){
   store.dropFight(g.code)
   fights.delete(g.code)
  }
  active.delete(id)
 }
 const checkFree=id=>check(!active.has(id),'Leave your current fight first')
 const checkTeam=(id,team)=>{
  const u=store.player(id)
  check(isTeam(team)&&team.every(a=>hasAgent(u,a)),'Choose three different agents you have unlocked')
  return team
 }
 const acts={
  solo(id,b){
   checkFree(id)
   beginSolo(id,checkTeam(id,b.team),b.cpu,level(b.difficulty,'rival'))
  },
  rematch(id,b){
   const g=active.get(id)
   if(g?.solo&&g.winner!=null)beginSolo(id,checkTeam(id,b.team??g.p[0].team.map(a=>a.id)),b.cpu,level(b.difficulty,g.difficulty))
  },
  create(id,b){
   checkFree(id)
   begin({...newMatch([checkTeam(id,b.team)]),code:newCode(),keys:[id],solo:false,missed:[false,false]})
  },
  join(id,b){
   checkFree(id)
   const team=checkTeam(id,b.team),g=fights.get(b.code)
   check(g&&waiting(g),'Room unavailable')
   join(g,id,team)
  },
  pick(id,b){
   const g=active.get(id),i=g?.keys.indexOf(id),pick={agent:b.agent,move:b.move}
   check(running(g)&&g.code===b.code&&g.round===b.round&&!g.picks[i]&&isLegal(g.p[i],pick),'Move unavailable')
   const revealed=lockIn(g,i,pick)
   if(!g.solo)g.missed[i]=false
   afterPick(g,revealed)
  },
  leave(id,b){
   const g=active.get(id)
   if(!g)return
   check(!b.code||g.code===b.code,'Room changed')
   leave(id)
  }
 }
 function act(id,b){
  const g=active.get(id)
  if(g)g.touched=Date.now()
  if(running(g)&&!g.solo){
   const i=g.keys.indexOf(id)
   if(b.seen===g.code+':'+g.round&&!g.seen[i]){
    g.seen[i]=true
    if(g.seen[1-i])g.deadline=Math.min(g.deadline,Date.now()+PICK)
   }
   expire(g)
  }
  if(Object.hasOwn(acts,b.act))acts[b.act](id,b)
 }
 // The clock also runs when nobody asks. Checking a fight again changes nothing.
 function tick(){
  for(const g of fights.values())if(running(g)&&!g.solo)expire(g)
 }
 function sweep(){
  for(const [id,g] of active)if(Date.now()-g.touched>=IDLE)leave(id)
 }
 // Everything one player may see of a fight. Never the other side's pick, and never anyone's key.
 function gameFor(g,i){
  const view=viewFor(g,i)
  return {...view,code:g.code,solo:g.solo,difficulty:g.difficulty,ended:g.ended,
   p:view.p.map((p,s)=>{const k=g.keys[i?1-s:s],{name,title}=k?store.player(k):{name:'CPU',title:''};return {...p,name,title}})}
 }
 function view(id){
  const g=active.get(id)
  const openRooms=[...fights.values()].filter(r=>waiting(r)&&r.keys[0]!==id).map(r=>{const {name,title}=store.player(r.keys[0]);return {code:r.code,host:name,title}})
  return {openRooms,game:g&&gameFor(g,g.keys.indexOf(id)),...(running(g)&&!g.solo&&{left:Math.max(0,g.deadline-Date.now())})}
 }
 return {act,view,tick,sweep}
}
