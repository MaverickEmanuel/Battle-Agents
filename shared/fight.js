// The rules of a 3v3 team fight, one round at a time. Pure: resolve() never changes the state it is given.
// match.js runs a whole fight on top of this, including keeping picks secret.
import {agent,isAgent,STARTERS} from './agents.js'
import {LEVELS} from './settings.js'

export const QUICK=0,POWER=1,SHIELD=2
export const MOVES=['Quick','Power','Shield']
export const TEAM=3
// Every number in the rules. The tuning lab and tools/simulate-team-fights.js can try others.
export const RULES=Object.freeze({
 hp:100,blocks:4,quickFill:1,powerFill:2,shieldFill:2,rest:1,
 quickDamage:1,powerDamage:1,shieldDamage:1, // multiply the damage in agents.js
 smash:1.25, // a quick that hits a shield does this many times its damage
 growth:LEVELS.growth, // each level above 1 adds this share of HP and damage
 wear:.25, // each time an agent compacts, it takes this much more damage for the rest of the match
 clash:1, // share of the damage each side does when both attack
 last:'stays', // the last agent standing: 'stays' (never compacts) or 'compacts' (exposed for a round)
 doubleKo:'hp', // both teams fall in one round: more 'hp' before it wins, or it is a 'draw'
 maxRounds:60
})
export const isTeam=ids=>Array.isArray(ids)&&ids.length===TEAM&&new Set(ids).size===TEAM&&ids.every(isAgent)
export const alive=p=>p.team.filter(a=>a.hp>0)
export const ready=a=>a.hp>0&&!a.compacting
export const fillOf=(m,R=RULES)=>[R.quickFill,R.powerFill,R.shieldFill][m]
export const powerOf=(level=1,R=RULES)=>1+R.growth*(level-1)
export const hpOf=(level=1,R=RULES)=>Math.round(R.hp*powerOf(level,R))
// Nearly out: a quarter of its HP, or less.
export const isLow=a=>a.hp<=hpOf(a.level)*.25
// What a move does when it lands.
export const damageOf=(id,m,level=1,R=RULES)=>Math.round(agent(id).moves[m].d*[R.quickDamage,R.powerDamage,R.shieldDamage][m]*powerOf(level,R))
export const smashOf=(id,level=1,R=RULES)=>Math.round(damageOf(id,QUICK,level,R)*R.smash)
// How much harder an agent is hit because of the times it has compacted.
export const wearOf=(a,R=RULES)=>1+a.compacted*R.wear
// levels: for each side, the level of each agent in its team. Without them, everyone is level 1.
export function newFight(teams=[STARTERS,STARTERS],R=RULES,levels=[]){
 return {round:0,winner:null,p:teams.map((ids,s)=>({team:ids.map((id,i)=>{
  const level=levels[s]?.[i]??1
  return {id,level,hp:hpOf(level,R),context:0,compacting:false,compacted:0}
 })}))}
}
// Every pick a player could make: {agent: place in the team, move}. Empty if nobody is ready.
export const options=p=>p.team.flatMap((a,i)=>ready(a)?[QUICK,POWER,SHIELD].map(move=>({agent:i,move})):[])
export const isLegal=(p,pick)=>pick==null?!options(p).length:options(p).some(o=>o.agent===pick.agent&&o.move===pick.move)

// How well move a does against move b: win, lose, clash (two attacks, so both land) or none (two shields).
export function outcome(a,b){
 if(a!==SHIELD&&b!==SHIELD)return 'clash'
 if(a===b)return 'none'
 return a===QUICK||b===POWER?'win':'lose'
}
// Plays one round. Both picks are applied at the same moment. A side with nobody ready passes null.
// Returns the next state, the events to animate, who fought, and who fell to whom. An event's wear is the share of its
// damage that comes on top because the agent it hits has compacted.
// Agent abilities (#17) belong here: every number a round uses passes through this function.
export function resolve(g,picks,R=RULES){
 const n={round:g.round+1,winner:null,p:g.p.map(p=>({team:p.team.map(a=>({...a}))}))}
 const active=picks.map((k,s)=>k?k.agent:n.p[s].team.findIndex(a=>a.hp>0))
 const hurt=[0,0],events=[]
 for(const s of [0,1]){
  const mine=picks[s],theirs=picks[1-s]
  if(!mine||mine.move===SHIELD)continue
  const me=n.p[s].team[active[s]],target=n.p[1-s].team[active[1-s]]
  const result=theirs?outcome(mine.move,theirs.move):'win'
  const stopped=result==='lose'
  const smash=result==='win'&&mine.move===QUICK&&theirs?.move===SHIELD
  const share=stopped?0:result==='clash'?R.clash:smash?R.smash:1
  const dmg=Math.round(damageOf(me.id,mine.move,me.level,R)*share*wearOf(target,R))
  const event={side:s,source:me.id,move:mine.move,dmg}
  if(smash)event.smash=true
  if(dmg&&target.compacted)event.wear=wearOf(target,R)-1
  if(stopped){
   event.shield=target.id
   event.counter={dmg:Math.round(damageOf(target.id,SHIELD,target.level,R)*wearOf(me,R))}
   if(me.compacted)event.counter.wear=wearOf(me,R)-1
   hurt[s]+=event.counter.dmg
  }
  hurt[1-s]+=dmg
  if(dmg||stopped)events.push(event)
 }
 const fallen=[]
 n.p.forEach((p,s)=>{
  const pick=picks[s],lead=p.team[active[s]]
  lead.hp=Math.max(0,lead.hp-hurt[s])
  if(!lead.hp)fallen.push({side:s,id:lead.id,by:n.p[1-s].team[active[1-s]].id})
  const alone=alive(p).length===1
  p.team.forEach((a,i)=>{
   if(!a.hp||a.compacting){a.compacting=false;a.context=0}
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
 return {next:n,events,active,fallen}
}
