// Badges. Each gives a title to wear, and coins once. Pure rules: rewards.js pays them.
import {agent,FAMILIES,TYPES} from './agents.js'
import {dayNumber,longestStreak,streakAt} from './days.js'
import {HARNESSES,TOOLS} from './harnesses.js'
import {leagueAt} from './league.js'
import {BADGES,LEVELS} from './settings.js'

const M=1e6
const short=n=>n<1000*M?n/M+'M':n/M/1000+'B'
const usedTools=u=>TOOLS.filter(t=>u.progress.tools[t].days.length)
const best=u=>Math.max(1,...Object.values(u.levels))
export const allDays=p=>[...new Set(TOOLS.flatMap(t=>p.tools[t].days))].sort()
// A Saturday and the Sunday after it are one weekend. Day 0 of the epoch was a Thursday.
const weekends=days=>new Set(days.map(dayNumber).filter(n=>[2,3].includes(n%7)).map(n=>Math.floor((n-2)/7))).size

// value: what has been reached at best, which earns the badge. now: where the player stands today, if that can fall back.
const list=[]
const add=(id,track,name,rule,effort,goal,value,extra={})=>list.push(Object.freeze({id,track,name,rule,coins:BADGES.coins[effort],goal,value,...extra}))
// Saves refer to the ids, so they stay the same although the goals behind them have changed.
for(const [f,{name,harness}] of Object.entries(FAMILIES)){
 const tool=HARNESSES[harness].name,used=u=>u.progress.tools[harness],[small,mid,big]=BADGES.family
 const tokens=(id,effort,goal)=>add(f+id,'family',name+' '+short(goal),'Use '+short(goal)+' new tokens in '+tool,effort,goal,u=>used(u).tokens,{family:f,unit:'tokens'})
 add(f+'-first','family',name+' Hello','Send a prompt to '+tool,'easy',1,u=>used(u).days.length?1:0,{family:f})
 tokens('-25m','fair',small)
 add(f+'-days','family',name+' Regular','Use '+tool+' on 7 different days','fair',7,u=>used(u).days.length,{family:f})
 tokens('-100m','hard',mid)
 add(f+'-gauntlet','family',name+' Gauntlet','Knock out agents of all 6 elements with '+name+' agents, in fights you win against the computer on Rival or Boss','hard',6,u=>u.progress.gauntlet[f].length,{family:f})
 tokens('-300m','epic',big)
}
const total=u=>TOOLS.reduce((n,t)=>n+u.progress.tools[t].tokens,0)
for(const [i,[id,name,effort]] of [['100m','Warm Cache','easy'],['250m','Long Context','fair'],['500m','Nine Figures','hard'],['1000m','Quarter Billion','hard'],['5000m','Halfway There','long'],['10000m','Billionaire','epic']].entries())
 add('total-'+id,'tokens',name,'Use '+short(BADGES.total[i])+' new tokens across all tools',effort,BADGES.total[i],total,{unit:'tokens'})
add('second-tool','tokens','Second Opinion','Use a second coding tool','fair',2,u=>usedTools(u).length)
const streak=u=>longestStreak(allDays(u.progress)),running={now:(u,today)=>streakAt(allDays(u.progress),today)}
const toolsOn=(p,d)=>TOOLS.filter(t=>p.tools[t].days.includes(d)).length
add('warm-up','habits','Warm-up','Use any tool 3 days in a row','easy',3,streak,running)
add('week-one','habits','Week One','Use any tool 7 days in a row','fair',7,streak,running)
add('habit-loop','habits','Habit Loop','Use any tool 30 days in a row','long',30,streak,running)
add('centurion','habits','Centurion','Use any tool 100 days in a row','epic',100,streak,running)
add('night-owl','habits','Night Owl','Send a prompt between midnight and 4 am on 10 different days','fair',10,u=>u.progress.nights.length)
add('weekend-warrior','habits','Weekend Warrior','Use any tool on 8 different weekends','hard',8,u=>weekends(allDays(u.progress)))
add('polyglot','habits','Polyglot','Use three tools on the same day','fair',3,({progress:p})=>Math.max(0,...allDays(p).map(d=>toolsOn(p,d))),{now:(u,today)=>toolsOn(u.progress,today)})
add('first-blood','battles','First Blood','Win a fight against the computer','easy',1,u=>u.progress.cpuWins)
add('first-ranked','battles','On the Ladder','Win a ranked fight','fair',1,u=>u.progress.rankedWins)
for(const [k,label,effort] of [['spar','Spar','easy'],['rival','Rival','fair'],['boss','Boss','hard']])
 add(k+'-cleared','battles',label+' Cleared','Beat computer teams of all 6 elements on '+label,effort,6,u=>u.progress.cleared[k].length)
add('lan-champion','battles','Head to Head','Win a fight against another player','fair',1,u=>u.progress.lanWins)
add('unbroken','battles','Unbroken','Win 10 fights in a row','hard',10,u=>u.progress.bestRun,{now:u=>u.streak})
for(const [id,name,league,effort] of [['reach-gold','Gold Standard','gold','hard'],['reach-champion','Top of the Swarm','champion','epic']])
 add(id,'battles',name,'Reach '+leagueAt(league).name,effort,leagueAt(league).from,u=>u.trophies,{unit:'trophies'})
add('first-upgrade','battles','Patch Notes','Upgrade an agent','easy',1,u=>Object.keys(u.levels).length)
add('max-level','battles','Fully Optimized','Bring an agent to level '+LEVELS.max,'epic',LEVELS.max,best)
export const achievements=Object.freeze(list)

export function award(user,now){
 const fresh=achievements.filter(a=>!user.earned[a.id]&&a.value(user)>=a.goal)
 for(const a of fresh)user.earned[a.id]=now
 return fresh
}
const put=(list,x)=>{if(!list.includes(x)){list.push(x);list.sort()}}
export function noteDay(progress,tool,day,night){
 put(progress.tools[tool].days,day)
 if(night)put(progress.nights,day)
}
// foes: the team that was beaten. knockouts: [{id, by}], everyone the winner knocked out and which of their agents did it.
export function noteWin(user,{kind,cpu,difficulty,foes,knockouts}){
 const p=user.progress
 user.streak++
 user.bestStreak=Math.max(user.bestStreak,user.streak)
 p.bestRun=Math.max(p.bestRun,user.streak)
 if(kind==='ranked'){user.wins++;p.rankedWins++}
 if(!cpu){p.lanWins++;return}
 p.cpuWins++
 for(const id of foes)put(p.cleared[difficulty],agent(id).type)
 if(difficulty!=='spar')for(const {id,by} of knockouts)put(p.gauntlet[agent(by).family],agent(id).type)
}
export const elementsLeft=beaten=>TYPES.filter(t=>!beaten.includes(t))
