// Prototype rules for 3v3 team fights (issue #15). Not used by the live game.
import {agent,STARTERS} from '../../../shared/agents.js'

export const QUICK=0,POWER=1,SHIELD=2,FORK=3
export const MOVES=['Quick','Power','Shield','Fork']
// Every number worth trying. The settings panel and tools/simulate-team-fights.js read this list.
export const DEFAULTS=Object.freeze({
 hp:60,blocks:4,quickFill:1,powerFill:2,shieldFill:2,rest:1,
 quickDamage:1,powerDamage:1,shieldDamage:1, // multiply the damage in shared/agents.js
 smash:1.25, // a quick that hits a shield does this many times its damage
 wear:.25, // each time an agent compacts, it takes this much more damage for the rest of the match
 clash:1, // share of the damage each side does when both pick the same attack
 loser:0, // share of its damage a losing quick still does
 last:'stays', // the last agent standing: 'stays' (never compacts) or 'compacts' (exposed for a round)
 fork:'none', // no Forks. Or a blocked power is copied for one use: it 'pierces' shields, or is 'blocked' by them
 doubleKo:'hp', // both teams fall in one round: more 'hp' before it wins, or it is a 'draw'
 maxRounds:60
})
export const alive=p=>p.team.filter(a=>a.hp>0)
export const ready=a=>a.hp>0&&!a.compacting
export const fillOf=(m,R)=>[R.quickFill,R.powerFill,R.shieldFill,0][m]
// What a move does if it wins. A Fork is the copied agent's power.
export function damageOf(id,m,R,fork=null){
 if(m===FORK){id=fork;m=POWER}
 return Math.round(agent(id).moves[m].d*[R.quickDamage,R.powerDamage,R.shieldDamage][m])
}
// How much harder an agent is hit because of the times it has compacted.
export const wearOf=(a,R)=>1+a.compacted*R.wear
export function newMatch(R=DEFAULTS,teams=[STARTERS,STARTERS]){
 return {round:0,winner:null,p:teams.map(ids=>({fork:null,team:ids.map(id=>({id,hp:R.hp,context:0,compacting:false,compacted:0}))}))}
}
// Every pick a player could make: {agent: place in the team, move}. Empty if nobody is ready.
export const options=p=>p.team.flatMap((a,i)=>ready(a)?[QUICK,POWER,SHIELD,...(p.fork?[FORK]:[])].map(move=>({agent:i,move})):[])
export const isLegal=(p,pick)=>pick==null?!options(p).length:options(p).some(o=>o.agent===pick.agent&&o.move===pick.move)

// How well move a does against move b: win, lose, clash or none (two shields).
export function outcome(a,b,R){
 if(a===SHIELD&&b===SHIELD)return 'none'
 if(b===FORK&&a!==FORK){const o=outcome(b,a,R);return {win:'lose',lose:'win'}[o]||o}
 if(a===FORK){
  if(b===SHIELD)return R.fork==='pierces'?'win':'lose'
  return b===QUICK?'win':'clash'
 }
 if(a===b)return 'clash'
 return (a+2)%3===b?'win':'lose'
}
// Plays one round. Both picks are applied at the same moment. A side with nobody ready passes null.
// Returns the next state and the events to animate; the state passed in is not changed.
export function resolve(g,picks,R=DEFAULTS){
 const n={round:g.round+1,winner:null,p:g.p.map(p=>({fork:p.fork,team:p.team.map(a=>({...a}))}))}
 const active=picks.map((k,s)=>k?k.agent:n.p[s].team.findIndex(a=>a.hp>0))
 const hurt=[0,0],earned=[null,null],events=[]
 for(const s of [0,1]){
  const mine=picks[s],theirs=picks[1-s]
  if(!mine||mine.move===SHIELD)continue
  const me=n.p[s].team[active[s]],fork=mine.move===FORK?g.p[s].fork:null
  const result=theirs?outcome(mine.move,theirs.move,R):'win'
  const full=damageOf(me.id,mine.move,R,fork)
  const stopped=result==='lose'&&theirs.move===SHIELD
  const target=n.p[1-s].team[active[1-s]]
  const smash=result==='win'&&mine.move===QUICK&&theirs?.move===SHIELD
  const share=result==='win'?(smash?R.smash:1):result==='clash'?R.clash:mine.move===QUICK?R.loser:0
  const dmg=Math.round(full*share*wearOf(target,R))
  const event={side:s,source:fork||me.id,move:fork?POWER:mine.move,dmg}
  if(fork)event.fork=true
  if(smash)event.smash=true
  if(stopped){
   event.shield=target.id
   event.counter={dmg:Math.round(damageOf(target.id,SHIELD,R)*wearOf(me,R))}
   hurt[s]+=event.counter.dmg
   earned[1-s]=event.source
  }
  hurt[1-s]+=dmg
  if(dmg||stopped)events.push(event)
 }
 n.p.forEach((p,s)=>{
  const pick=picks[s],lead=p.team[active[s]]
  if(pick?.move===FORK)p.fork=null
  if(earned[s]&&R.fork!=='none')p.fork=earned[s]
  lead.hp=Math.max(0,lead.hp-hurt[s])
  const alone=alive(p).length===1
  p.team.forEach((a,i)=>{
   if(!a.hp){a.compacting=false;a.context=0}
   else if(a.compacting){a.compacting=false;a.context=0}
   else if(pick&&i===active[s]){
    a.context=Math.min(R.blocks,a.context+fillOf(pick.move,R))
    if(a.context===R.blocks){
     if(alone&&R.last==='stays')a.context=R.blocks-1
     else{a.compacting=true;a.compacted++}
    }
   }else a.context=Math.max(0,a.context-R.rest)
  })
 })
 const out=n.p.map(p=>!alive(p).length)
 if(out[0]||out[1]){
  const lead=g.p[0].team[active[0]].hp-g.p[1].team[active[1]].hp
  n.winner=out[0]&&out[1]?R.doubleKo==='hp'&&lead?+(lead<0):2:out[0]?1:0
 }
 else if(n.round>=R.maxRounds)n.winner=2
 return {next:n,events,active}
}
