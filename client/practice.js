// Fights against the computer inside the browser: the offline build, the tutorial, and an online game before logging in.
// Answers the same calls as play() in server/app.js.
import {agents,STARTERS} from '../shared/agents.js'
import {noteWin} from '../shared/achievements.js'
import {chooseCpu,cpuTeam,isLevel} from '../shared/cpu.js'
import {isTeam} from '../shared/fight.js'
import {knockoutsBy,lockIn,movesOf,newMatch,viewFor} from '../shared/match.js'
import {newPlayer} from '../shared/player.js'

// cpu(match, level) returns the computer's next pick. The tutorial passes its own, and sets up its match.
// everyone: all agents are unlocked. storage: where the fight waits while the page reloads.
export const SAVED='practiceFight'
export function createPractice({cpu=(g,level)=>chooseCpu(g,1,movesOf(g,0),{level}),setUp,foe='Computer',everyone=false,storage}={}){
 const me={...newPlayer(),name:'Player'}
 if(everyone)me.unlocked=Object.fromEntries(agents.map(a=>[a.id,1]))
 // The code also picks the place, so it must not be the same each time the page opens.
 const run=Math.random().toString(36).slice(2,8)
 let g=null,seq=0
 // A newer version of the game may not know the agents of an older one, or miss something in its fights.
 const fits=({p,code,difficulty})=>code&&isLevel(difficulty)&&p.every(({team})=>isTeam(team.map(a=>a.id)))
 try{const old=JSON.parse(storage?.get(SAVED)??null);if(old&&fits(old)&&viewFor(old,0))g=old}catch{/* unreadable: dropped */}
 return function practice(b){
  // Giving up a fight that its last round has just decided does nothing, so the result shows.
  if(b.act==='leave'&&!(b.from==='fight'&&g?.winner!=null)){
   if(g&&g.winner==null)me.streak=0
   g=null
  }
  if(b.act==='solo'||b.act==='rematch'){
   const team=isTeam(b.team)?b.team:STARTERS
   g={...newMatch([team,cpuTeam(b.cpu,me.progress.cpuWins,team)]),code:run+'-'+ ++seq,difficulty:isLevel(b.difficulty)?b.difficulty:g?.difficulty??'rival'}
   setUp?.(g)
   lockIn(g,1,cpu(g,g.difficulty))
  }
  if(b.act==='pick'&&g&&g.round===b.round&&g.code===b.code){
   lockIn(g,0,{agent:b.agent,move:b.move})
   if(g.winner==null)lockIn(g,1,cpu(g,g.difficulty))
   if(g.winner===0)noteWin(me,{kind:'practice',cpu:true,difficulty:g.difficulty,foes:g.p[1].team.map(a=>a.id),knockouts:knockoutsBy(g,0)})
   else if(g.winner===1)me.streak=0
  }
  storage?.set(SAVED,JSON.stringify(g))
  let game=null
  if(g){
   game={...viewFor(g,0),code:g.code,kind:'practice',solo:true,difficulty:g.difficulty}
   game.p=game.p.map((p,i)=>({...p,name:i?foe:me.name,title:'',trophies:null,country:''}))
  }
  return structuredClone({game,me,openRooms:[]})
 }
}
