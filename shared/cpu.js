// The CPU. It is given only what a player can see: the state before the round and past moves, never the pick.
// It works out a mix of picks that can't be exploited, then leans towards beating the player's habits.
import {agents,agent,TYPES} from './agents.js'
import {isTeam,options,resolve,RULES,wearOf} from './fight.js'

// slip: how often it picks at random. habits: whether it studies the player.
export const LEVELS=Object.freeze({spar:{slip:.5},rival:{slip:.25,habits:true},boss:{habits:true}})
export const isLevel=d=>Object.hasOwn(LEVELS,d)
const worth=(p,R)=>p.team.reduce((v,a)=>v+(a.hp?a.hp/wearOf(a,R)+18-(a.compacting?5:a.context*6/R.blocks):0),0)
const orPass=list=>list.length?list:[null]
function value(g,s,R){
 if(g.winner!=null)return g.winner===2?0:g.winner===s?300:-300
 return worth(g.p[s],R)-worth(g.p[1-s],R)
}
// Fictitious play: each side keeps answering the other's average so far.
function balance(M,turns=120){
 const rows=M.length,cols=M[0].length,mine=Array(rows).fill(0),theirs=Array(cols).fill(0)
 const gain=Array(rows).fill(0),loss=Array(cols).fill(0)
 let i=0,j=0
 for(let t=0;t<turns;t++){
  mine[i]++;theirs[j]++
  for(let x=0;x<rows;x++)gain[x]+=M[x][j]
  for(let y=0;y<cols;y++)loss[y]+=M[i][y]
  i=gain.indexOf(Math.max(...gain));j=loss.indexOf(Math.min(...loss))
 }
 return [mine.map(n=>n/turns),theirs.map(n=>n/turns)]
}
function draw(list,weights,rng){
 let r=rng()*weights.reduce((a,b)=>a+b,0)
 for(let i=0;i<list.length;i++)if((r-=weights[i])<0)return list[i]
 return list.at(-1)
}
// seen: the other side's past moves (0-2), oldest first.
export function chooseCpu(g,side,seen,{rules:R=RULES,level='rival',rng=Math.random}={}){
 const {slip=0,habits=false}=LEVELS[level]||LEVELS.rival
 const mine=orPass(options(g.p[side])),theirs=orPass(options(g.p[1-side]))
 if(mine.length===1)return mine[0]
 if(slip&&rng()<slip)return mine[Math.floor(rng()*mine.length)]
 const M=mine.map(a=>theirs.map(b=>value(resolve(g,side?[b,a]:[a,b],R).next,side,R))),[mix,expected]=balance(M)
 if(!habits||theirs[0]===null)return draw(mine,mix,rng)
 // How often each move came up lately, the newest counting most.
 const recent=seen.slice(-8),habit=[1,1,1]
 recent.forEach((m,i)=>{habit[m]+=1.5*(i+1)/recent.length})
 const total=habit.reduce((a,b)=>a+b),trust=Math.min(.6,seen.length*.12),perMove=[0,0,0]
 theirs.forEach((b,j)=>{perMove[b.move]+=expected[j]+.02})
 const guess=theirs.map((b,j)=>(1-trust)*expected[j]+trust*habit[b.move]/total*(expected[j]+.02)/perMove[b.move])
 const scores=M.map(row=>row.reduce((v,x,j)=>v+x*guess[j],0)),top=Math.max(...scores)
 return draw(mine,scores.map((v,i)=>Math.exp((v-top)/4)*(mix[i]+.05)),rng)
}

// The ladder's teams have three different elements, and each win brings the other three. So two wins can meet all six.
// Agents the player has brought are skipped, so nobody fights a twin.
export function ladderTeam(wins=0,avoid=[]){
 return [0,2,4].map((t,i)=>{
  const lane=agents.filter(a=>a.type===TYPES[t+wins%2]).map(a=>a.id),free=lane.filter(id=>!avoid.includes(id)),list=free.length?free:lane
  return list[(Math.floor(wins/2)+i)%list.length]
 })
}
export const cpuTeam=(requested,wins,avoid)=>isTeam(requested)?[...requested]:ladderTeam(wins,avoid)
export const elementsOf=team=>team.map(id=>agent(id).type)
