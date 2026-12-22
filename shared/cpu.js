import {agents} from './agents.js'
import {TYPES} from './matchups.js'
import {apply,canUse} from './turns.js'

// How many turns each difficulty reads ahead, and how far (in HP) its judgement can be off.
export const LEVELS=Object.freeze({spar:{depth:1,noise:25,slip:.45},rival:{depth:2,noise:10},boss:{depth:4,noise:3}})
const copy=p=>({...p,cd:[...p.cd]})
const options=p=>[0,1,2,3].filter(m=>canUse(p,m))
const value=p=>p.hp+(p.guard?8:0)+(p.fork!=null?6:0)-2*p.cd[1]

function score(a,b,m,depth){
 const me=copy(a),foe=copy(b)
 apply(me,foe,m)
 // Prefer the quicker win.
 if(!foe.hp)return 1000+depth
 if(!me.hp)return -1000-depth
 return depth<=1?value(me)-value(foe):-Math.max(...options(foe).map(r=>score(foe,me,r,depth-1)))
}
export function chooseCpuMove(bot,foe,{difficulty='rival',rng=Math.random}={}){
 // Spar often forgets its plan and throws a basic attack, so beginners can win.
 if(rng()<(LEVELS[difficulty]?.slip||0))return 0
 const {depth,noise}=LEVELS[difficulty]||LEVELS.rival
 let best=-Infinity,pick=0
 for(const m of options(bot)){
  const v=score(bot,foe,m,depth)+(rng()*2-1)*noise
  if(v>best){best=v;pick=m}
 }
 return pick
}

// The ladder meets a new element every fight, so six wins can finish a Gauntlet.
function ladder(playerId){
 const lanes=TYPES.map((t,i)=>{const l=agents.filter(a=>a.type===t);return [...l.slice(i%3),...l.slice(0,i%3)].map(a=>a.id).filter(id=>id!==playerId)})
 return [0,1,2].flatMap(round=>lanes.map(l=>l[round]).filter(Boolean))
}
export function pickSoloOpponent(playerId,{requestedCpu,streak=0}={}){
 if(agents.some(a=>a.id===requestedCpu))return requestedCpu
 const rungs=ladder(playerId)
 return rungs[(Number.isFinite(streak)&&streak>0?Math.floor(streak):0)%rungs.length]
}
