// An agent's numbers as bars on one scale, so two agents can be compared by eye. All damage shares a scale, and HP has
// its own. No DOM in here.
import {agents} from '../shared/agents.js'
import {damageOf,hpOf,POWER,QUICK,SHIELD,smashOf} from '../shared/fight.js'
import {LEVELS} from '../shared/settings.js'

const HARDEST=Math.max(...agents.map(a=>damageOf(a.id,POWER,LEVELS.max)))
const STATS=[
 {key:'hp',label:'HP',most:hpOf(LEVELS.max),of:(id,level)=>hpOf(level)},
 {key:'quick',label:'Quick',most:HARDEST,of:(id,level)=>damageOf(id,QUICK,level)},
 {key:'smash',label:'Quick into a shield',most:HARDEST,of:smashOf},
 {key:'power',label:'Power',most:HARDEST,of:(id,level)=>damageOf(id,POWER,level)},
 {key:'shield',label:'Shield hits back',most:HARDEST,of:(id,level)=>damageOf(id,SHIELD,level)}
]
// gain: what the next level adds, or 0 at the highest. average: over all 18 agents at this level. Parts are of the scale.
export const statsOf=(id,level)=>STATS.map(({key,label,most,of})=>{
 const value=of(id,level),next=of(id,Math.min(LEVELS.max,level+1)),average=agents.reduce((n,a)=>n+of(a.id,level),0)/agents.length
 return {key,label,value,gain:next-value,part:value/most,nextPart:next/most,averagePart:average/most}
})
