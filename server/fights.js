// Rooms, the search for a ranked fight, fights and their clock. It is told who does what, and knows nothing about HTTP.
import {randomBytes,randomInt} from 'node:crypto'
import {isLegal,isTeam} from '../shared/fight.js'
import {knockoutsBy,lockIn,movesOf,newMatch,randomPick,viewFor} from '../shared/match.js'
import {chooseCpu,cpuTeam,isLevel} from '../shared/cpu.js'
import {DAY} from '../shared/days.js'
import {cpuFor,worth} from '../shared/league.js'
import {levelOf} from '../shared/player.js'
import {settle} from '../shared/rewards.js'
import {COINS,MATCH} from '../shared/settings.js'
import {hasAgent} from '../shared/unlocks.js'

// Picks against another player have a time limit. It starts once both pages have shown the last round, or after SHOW
// at the latest. LATE allows for a pick already on its way.
const PICK=MATCH.pick*1000,SHOW=15000,LATE=1000
// A page without an event stream asks every 2 seconds while it waits. One that asked this recently is still there.
const ASKS=5000
// A room or a finished fight that nobody comes back to for this long is left on their behalf. Against the computer there is
// no clock, so there it is a day.
const IDLE=3600000
export const check=(ok,msg,status=400)=>{if(!ok)throw Object.assign(Error(msg),{status})}
const difficultyOf=(d,other)=>typeof d==='string'&&isLevel(d)?d:other
// Math.random can be worked out from what it gave before, and the other side's pick must stay a secret.
const CHANCES=2**47,rng=()=>randomInt(CHANCES)/CHANCES
const waiting=g=>g.p.length===1
const running=g=>g?.p.length===2&&g.winner==null
const idsOf=p=>p.team.map(a=>a.id)
const levelsOf=(u,team)=>team.map(a=>levelOf(u,a))
function each(list,fn){
 let failed
 for(const x of list)try{fn(x)}catch(e){failed=e}
 if(failed)throw failed
}
// What a player's page showed when they pressed a button that leaves. By now the fight may be over, or a new one may have
// begun, so the press counts only if it still means the same. Someone back from a result wants the arena, whatever their
// last press has started since. Only a fight with another player, or a ranked one, stays. The page then asks first.
const LEAVES={
 fight:(g,{code})=>running(g)&&g.code===code,
 wait:waiting,
 result:g=>!running(g)||g.kind==='practice'
}
const reach=({since},now)=>Math.min(MATCH.widest,MATCH.window+MATCH.widen*(now-since)/1000)

// A fight is ranked, room or practice. A room that waits has one side, and so does someone looking for a ranked fight, who
// also has `search`. A search is never saved, so a restart ends it. A room opened to fight the same player again has
// `meant`: the id of that player, who sees it on the result of their last fight.
// listed: waiting rooms are on everyone's screen. here(id): does this player have a page open?
// tell(ids,by): what these players see has changed, or what everyone sees if ids is null. by is the page that did it.
export function createFights({store,listed,here,tell}){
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
 // Both players, the result and the end of the fight are saved together, or not at all. tick() tries again.
 function finish(g,w){
  g.winner=w
  const now=Date.now()
  g.results=store.transaction(()=>{
   const results=g.keys.map((k,s)=>{
    let result=null
    if(k)store.update(k,u=>{
     result=settle(u,{kind:g.kind,cpu:g.solo,difficulty:g.difficulty,won:w===2?null:s===w,worth:g.worth?.[s],rounds:g.round,ended:g.ended,foes:idsOf(g.p[1-s]),knockouts:knockoutsBy(g,s)},now)
    })
    return result
   })
   // Someone who starts a fight for nothing and leaves it, over and over, leaves no trace.
   if(g.kind==='ranked'||!g.ended||g.round>=COINS.fullFight)store.addResult({at:now,keys:g.keys,winner:w,kind:g.kind,rounds:g.round,ended:g.ended,trophies:results.map(r=>r?.trophies??0)})
   store.dropFight(g.code)
   return results
  })
  fights.delete(g.code)
 }
 // Starts the next round. The CPU commits straight away, before the player has chosen.
 function openRound(g){
  if(g.solo)lockIn(g,1,chooseCpu(g,1,movesOf(g,0),{level:g.difficulty,rng}))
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
   for(const s of late){g.missed[s]=true;revealed=lockIn(g,s,randomPick(g,s,rng),{auto:true})}
   afterPick(g,revealed)
  }
  tell(g.keys)
 }
 // Who sees it when something about this player changes. null is everyone.
 const listedRoom=g=>listed&&g.kind==='room'
 const watching=g=>g.meant?[...g.keys,g.meant]:g.keys
 function audience(id){
  const g=active.get(id)
  return !g?[id]:listedRoom(g)&&waiting(g)?null:watching(g)
 }
 const otherOf=(g,id)=>g.keys.find(k=>k!==id)
 // The room where the other player of a finished fight waits for this one again, if there is one.
 function askedAgain(g,id){
  const room=active.get(otherOf(g,id))
  return room?.meant===id&&waiting(room)?room:null
 }
 // The fight is saved before anything else changes, so if that fails nobody is left halfway into it.
 function open(g,by){
  keep(g)
  fights.set(g.code,g)
  for(const id of g.keys)if(id)active.set(id,g)
  tell(listedRoom(g)?null:watching(g),by)
 }
 function begin({code=newCode(),keys,teams,levels,...rest},by){
  const g={...newMatch(teams,levels),code,keys,solo:keys[1]==null,missed:[false,false],...rest}
  openRound(g)
  open(g,by)
 }
 function practise(id,team,cpu,difficulty,by){
  const u=store.player(id),levels=levelsOf(u,team),level=Math.round(levels.reduce((a,b)=>a+b)/levels.length)
  begin({kind:'practice',keys:[id,null],teams:[team,cpuTeam(cpu,u.progress.cpuWins,team)],levels:[levels,team.map(()=>level)],difficulty},by)
 }
 // Ranked fights against each other today, or with the computer if there is no b.
 const metToday=(a,b)=>store.met(a,b,Date.now()-Date.now()%DAY)
 const computerLeft=id=>Math.max(0,MATCH.computerADay-metToday(id))
 function meet(first,second,by){
  const both=[first,second],keys=both.map(g=>g.keys[0]),teams=both.map(g=>idsOf(g.p[0])),users=keys.map(store.player),[a,b]=users.map(u=>u.trophies)
  begin({code:first.code,kind:'ranked',keys,teams,levels:teams.map((team,s)=>levelsOf(users[s],team)),worth:[worth(a,b),worth(b,a)]},by)
  fights.delete(second.code)
 }
 function meetComputer({code,keys:[id],p:[side]}){
  const u=store.player(id),team=idsOf(side),{level,difficulty}=cpuFor(u.trophies)
  const stake=computerLeft(id)?worth(u.trophies,u.trophies,{cpu:true}):{win:0,lose:0}
  begin({code,kind:'ranked',keys:[id,null],teams:[team,cpuTeam(null,u.progress.cpuWins,team)],levels:[levelsOf(u,team),team.map(()=>level)],difficulty,worth:[stake,null]})
 }
 const present=({keys:[id],search})=>here(id)||Date.now()-search.asked<ASKS
 // Who else is looking, near enough for one of the two, with a page open, and not met too often today. The closest first,
 // then whoever has waited longest.
 function opponentFor(g){
  const now=Date.now(),gap=o=>Math.abs(o.search.trophies-g.search.trophies)
  return [...fights.values()]
   .filter(o=>o.search&&o!==g&&present(o)&&gap(o)<=Math.max(reach(o.search,now),reach(g.search,now)))
   .sort((a,b)=>gap(a)-gap(b)||a.search.since-b.search.since)
   .find(o=>metToday(g.keys[0],o.keys[0])<MATCH.sameFoeADay)
 }
 // Someone whose page is gone can't be put into a fight. A reload gets a few seconds.
 function look(g){
  const now=Date.now(),{search,keys:[id]}=g
  if(!present(g)){
   if(now-search.there>=MATCH.away*1000)leave(id)
   return
  }
  search.there=now
  const other=opponentFor(g)
  if(other)meet(other,g)
  else if(now-search.since>=MATCH.wait*1000)meetComputer(g)
 }
 function leave(id,by){
  const g=active.get(id),others=running(g)||waiting(g)?audience(id):[id]
  if(running(g)){g.ended='left';finish(g,1-g.keys.indexOf(id))}
  else if(waiting(g)){
   if(!g.search)store.dropFight(g.code)
   fights.delete(g.code)
  }
  active.delete(id)
  tell(others,by)
 }
 function checkFree(id){
  const g=active.get(id)
  check(!g||g.winner!=null,'Leave your current fight first')
 }
 function bring(id,team){
  const u=store.player(id)
  check(isTeam(team)&&team.every(a=>hasAgent(u,a)),'Choose three different agents you have unlocked')
  if(team.join()!==u.team.join())store.update(id,u=>{u.team=[...team]})
  return [...team]
 }
 const acts={
  team(id,b){
   check(b.created===store.player(id).created,'Someone else is logged in now')
   bring(id,b.team)
  },
  solo(id,b,by){
   checkFree(id)
   practise(id,bring(id,b.team),b.cpu,difficultyOf(b.difficulty,'rival'),by)
  },
  rematch(id,b,by){
   const g=active.get(id)
   if(g?.winner==null)return
   if(g.kind==='practice')practise(id,bring(id,b.team??idsOf(g.p[0])),b.cpu,difficultyOf(b.difficulty,g.difficulty),by)
   if(g.kind==='room'){
    const theirs=askedAgain(g,id)
    if(theirs)acts.join(id,{...b,code:theirs.code},by)
    else acts.create(id,b,by,otherOf(g,id))
   }
  },
  create(id,b,by,meant){
   checkFree(id)
   open({...newMatch([bring(id,b.team)]),code:newCode(),kind:'room',keys:[id],solo:false,meant},by)
  },
  join(id,b,by){
   checkFree(id)
   const g=fights.get(b.code)
   check(g?.kind==='room'&&waiting(g),b.typed?'No open room has this code. Check it, or ask for a new one.':'This room isn’t open any more. Ask for a new link.')
   begin({code:g.code,kind:'room',keys:[g.keys[0],id],teams:[idsOf(g.p[0]),bring(id,b.team)]},by)
  },
  ranked(id,b,by){
   const g=active.get(id)
   if(g?.kind==='ranked'&&g.winner==null)return
   checkFree(id)
   const now=Date.now(),mine={...newMatch([bring(id,b.team)]),code:newCode(),kind:'ranked',keys:[id],solo:false,search:{trophies:store.player(id).trophies,since:now,there:now,asked:here(id)?0:now}}
   const other=opponentFor(mine)
   if(other)return meet(other,mine,by)
   fights.set(mine.code,mine)
   active.set(id,mine)
   tell([id],by)
  },
  pick(id,b,by){
   const g=active.get(id),i=g?.keys.indexOf(id),pick={agent:b.agent,move:b.move}
   // Picked in another tab, or sent again because the answer got lost. The first pick stays.
   if(g?.code===b.code&&(g.picks[i]||b.round<g.round))return
   check(running(g)&&g.code===b.code&&g.round===b.round&&isLegal(g.p[i],pick),'Move unavailable')
   const revealed=lockIn(g,i,pick)
   if(!g.solo)g.missed[i]=false
   afterPick(g,revealed)
   tell(g.keys,by)
  },
  leave(id,b,by){
   // An older page that is still open says no more than whether it was waiting.
   const g=active.get(id),from=b.waiting?'wait':b.from
   if(g&&(from?Object.hasOwn(LEAVES,from)&&LEAVES[from](g,b):!b.code||g.code===b.code))leave(id,by)
  }
 }
 function act(id,b){
  const g=active.get(id),by={id,tab:b.tab}
  if(g)g.touched=Date.now()
  if(g?.search&&!here(id))g.search.asked=Date.now()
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
 const tick=()=>each(fights.values(),g=>{
  if(g.search)look(g)
  else if(running(g)&&!g.solo)expire(g)
  else if(g.winner!=null){finish(g,g.winner);tell(g.keys)}
 })
 // A page that waits in a room asks for nothing, so its silence doesn't mean it is gone.
 const sweep=()=>each(active,([id,g])=>{
  if(!g.search&&Date.now()-g.touched>=(g.solo?DAY:IDLE)&&!(waiting(g)&&here(id)))leave(id)
 })
 // Everything one player may see of a fight. Never the other side's pick, and never anyone's key.
 function gameFor(g,i){
  const {code,kind,solo,difficulty,ended,search}=g,view=viewFor(g,i)
  return {...view,code,kind,solo,difficulty,ended,worth:g.worth?.[i],result:g.results?.[i],
   ...(search&&{looking:Math.max(0,search.since+MATCH.wait*1000-Date.now())}),
   ...(g.meant&&{meant:store.player(g.meant).name}),
   ...(kind==='room'&&g.winner!=null&&{again:!!askedAgain(g,g.keys[i])}),
   p:view.p.map((p,s)=>{
    const k=g.keys[i?1-s:s],{name,title,trophies,country}=k?store.player(k):{name:'Computer',title:'',trophies:null,country:''}
    return {...p,name,title,trophies,country}
   })}
 }
 function view(id){
  const g=active.get(id)
  const openRooms=!listed?[]:[...fights.values()].filter(r=>listedRoom(r)&&waiting(r)&&r.keys[0]!==id&&(!r.meant||r.meant===id)).map(r=>{const {name,title}=store.player(r.keys[0]);return {code:r.code,host:name,title}})
  return {openRooms,computerLeft:computerLeft(id),game:g&&gameFor(g,g.keys.indexOf(id)),...(running(g)&&!g.solo&&{left:Math.max(0,g.deadline-Date.now())})}
 }
 // Who sees this player's emote: the other one, for as long as both are in this fight or look at its result.
 function facing(id,code){
  const g=active.get(id),other=g&&otherOf(g,id)
  check(other&&g.code===code&&active.get(other)===g,'Nobody is there to see it')
  return other
 }
 // The name of whoever waits in this room, for someone with the link to it. null: nobody waits there any more.
 function hostOf(code){
  const g=fights.get(code)
  return g?.kind==='room'&&waiting(g)?store.player(g.keys[0]).name:null
 }
 return {act,view,facing,hostOf,audience,tick,sweep}
}
