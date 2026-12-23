// Solo fights inside the browser: the offline build, the tutorial, and an online game before logging in.
// Answers the same calls as play() in server/app.js.
import {newProgress} from '../shared/achievements.js'
import {STARTERS} from '../shared/agents.js'
import {chooseCpu,cpuTeam,isLevel} from '../shared/cpu.js'
import {isTeam} from '../shared/fight.js'
import {lockIn,movesOf,newMatch,viewFor} from '../shared/match.js'

// cpu(match, level) returns the CPU's next pick. The tutorial passes its own, and sets up its match.
export function createPractice({cpu=(g,level)=>chooseCpu(g,1,movesOf(g,0),{level}),setUp,foe='CPU'}={}){
 const me={name:'Player',score:0,count:0,wins:0,streak:0,bestStreak:0,title:'',earned:{},progress:newProgress()}
 let g=null,seq=0
 return function practice(b){
  if(b.act==='name'){
   if(!/^[a-zA-Z0-9_-]{2,16}$/.test(b.name))throw Error('Use a short name with letters or numbers.')
   me.name=b.name
  }
  if(b.act==='leave'){
   if(g&&g.winner==null)me.streak=0
   g=null
  }
  if(b.act==='solo'||b.act==='rematch'){
   const team=isTeam(b.team)?b.team:STARTERS
   g={...newMatch([team,cpuTeam(b.cpu,me.progress.cpuWins,team)]),code:String(++seq),difficulty:isLevel(b.difficulty)?b.difficulty:'rival'}
   setUp?.(g)
   lockIn(g,1,cpu(g,g.difficulty))
  }
  if(b.act==='pick'&&g&&g.round===b.round&&g.code===b.code){
   lockIn(g,0,{agent:b.agent,move:b.move})
   if(g.winner==null)lockIn(g,1,cpu(g,g.difficulty))
   if(g.winner===0){
    me.score+=10;me.wins++;me.streak++;me.progress.cpuWins++
    me.bestStreak=Math.max(me.streak,me.bestStreak)
   }else if(g.winner===1)me.streak=0
  }
  let game=null
  if(g){
   game={...viewFor(g,0),code:g.code,solo:true,difficulty:g.difficulty}
   game.p=game.p.map((p,i)=>({...p,name:i?foe:me.name,title:''}))
  }
  return structuredClone({local:true,game,me,openRooms:[]})
 }
}
