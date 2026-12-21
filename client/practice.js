import {agents} from '../shared/agents.js'
import {startTurns,strike,switchAgent} from '../shared/turns.js'
import {chooseCpuMove} from '../shared/cpu.js'

const me={name:'Player',score:0,count:0,wins:0,streak:0,bestStreak:0,unlocked:[0,1,2,3,4,5,6,7],recentCatches:[]}
let g,seq=0
function take(m){
 strike(g,g.turn,m)
 if(g.winner===0){
  me.score+=10;me.wins++;me.streak++
  me.bestStreak=Math.max(me.streak,me.bestStreak)
 }else if(g.winner===1)me.streak=0
 else if(g.turn===1)g.cpuAt=Date.now()+1550
}
export function practice(b){
 if(b.act==='name'){
  if(!/^[a-zA-Z0-9_-]{2,16}$/.test(b.name))throw Error('Use a short name with letters or numbers.')
  me.name=b.name
 }
 if(b.act==='leave')g=null
 if(b.act==='solo'||b.act==='rematch'){
  const p=[b.a,b.cpu??(b.a===0?1:0)].map((a,i)=>({name:i?'CPU':me.name,a,hp:100,cd:[0,0,0]}))
  g={p,i:0,code:String(++seq),solo:true,round:0,difficulty:b.difficulty,cpuAt:Date.now()+1500}
  startTurns(g)
 }
 if(b.act==='switch'&&g.round===b.round&&g.code===b.code)switchAgent(g,0,b.a)
 if(b.act==='attack'&&g.turn===0&&g.round===b.round&&g.code===b.code)take(b.m)
 if(b.act==='state'&&g?.turn===1&&g.winner==null&&Date.now()>=g.cpuAt){
  take(g.p[1].fork!=null?3:chooseCpuMove(g.p[1],g.p[0],agents,{difficulty:g.difficulty}))
 }
 return structuredClone({local:true,game:g,me,board:[me],openRooms:[]})
}
