// The 37 achievements: how each is measured, and which 15 unlock a fighter. Pure rules, no storage.
import {agent,agents,FAMILIES,STARTERS,isAgent,TYPES} from './agents.js'

export const TOOLS=Object.freeze(Object.keys(FAMILIES))
const DAY=/^\d{4}-\d\d-\d\d$/
export const isDay=d=>typeof d==='string'&&DAY.test(d)&&!Number.isNaN(Date.parse(d+'T00:00Z'))
const num=dayText=>Date.parse(dayText+'T00:00Z')/864e5
export const newProgress=()=>({
 tools:Object.fromEntries(TOOLS.map(t=>[t,{tokens:0,prompts:0,days:[]}])),
 nights:[],
 gauntlet:Object.fromEntries(TOOLS.map(t=>[t,[]])),
 cleared:{spar:[],rival:[],boss:[]},
 cpuWins:0,lanWins:0,bestRun:0
})

export const allDays=p=>[...new Set(TOOLS.flatMap(t=>p.tools[t].days))].sort()
export function longestStreak(days){
 let best=0,run=0,last=null
 for(const d of days){run=last!=null&&num(d)-last===1?run+1:1;last=num(d);best=Math.max(best,run)}
 return best
}
// A Saturday and the Sunday after it are one weekend. Day 0 of the epoch was a Thursday.
const weekends=days=>new Set(days.map(num).filter(n=>[2,3].includes(n%7)).map(n=>Math.floor((n-2)/7))).size
const M=1e6
const total=p=>TOOLS.reduce((n,t)=>n+p.tools[t].tokens,0)

const list=[]
const add=(id,track,name,rule,goal,value,extra={})=>list.push(Object.freeze({id,track,name,rule,goal,value,...extra}))
const unlocks={
 claude:['headphones','detective','hardhat','rocket','scholar'],
 codex:['gamer','nightshift','janitor','courier','scientist'],
 antigravity:['boombox','probe','gardener','pilot','matcha']
}
for(const f of TOOLS){
 const {name,tool}=FAMILIES[f],[small,week,mid,gauntlet,big]=unlocks[f],tokens=p=>p.tools[f].tokens
 add(f+'-first','family',name+' Hello','Send a prompt to '+tool,1,p=>p.tools[f].days.length?1:0,{family:f})
 add(f+'-25m','family',name+' 25M','Use 25M tokens in '+tool,25*M,tokens,{family:f,agent:small,unit:'tokens'})
 add(f+'-days','family',name+' Regular','Use '+tool+' on 7 different days',7,p=>p.tools[f].days.length,{family:f,agent:week})
 add(f+'-100m','family',name+' 100M','Use 100M tokens in '+tool,100*M,tokens,{family:f,agent:mid,unit:'tokens'})
 add(f+'-gauntlet','family',name+' Gauntlet','Knock out all 6 elements with '+name+' agents, in fights you win on Rival or Boss. Needs one '+tool+' prompt',6,
  p=>Math.min(p.gauntlet[f].length,p.tools[f].days.length?6:5),{family:f,agent:gauntlet})
 add(f+'-300m','family',name+' 300M','Use 300M tokens in '+tool,300*M,tokens,{family:f,agent:big,unit:'tokens'})
}
for(const [n,name] of [[100,'Warm Cache'],[250,'Quarter Billion'],[500,'Halfway There'],[1000,'Billionaire'],[5000,'Five Alarm'],[10000,'Ten Billion Club']])
 add('total-'+n+'m','tokens',name,'Use '+(n<1000?n+'M':n/1000+'B')+' tokens across all tools',n*M,total,{unit:'tokens'})
const streak=p=>longestStreak(allDays(p))
add('warm-up','habits','Warm-up','Use any tool 3 days in a row',3,streak)
add('week-one','habits','Week One','Use any tool 7 days in a row',7,streak)
add('habit-loop','habits','Habit Loop','Use any tool 30 days in a row',30,streak)
add('centurion','habits','Centurion','Use any tool 100 days in a row',100,streak)
add('night-owl','habits','Night Owl','Send a prompt between midnight and 4 am on 10 different days',10,p=>p.nights.length)
add('weekend-warrior','habits','Weekend Warrior','Use any tool on 8 different weekends',8,p=>weekends(allDays(p)))
add('polyglot','habits','Polyglot','Use all three tools on the same day',3,p=>Math.max(0,...allDays(p).map(d=>TOOLS.filter(t=>p.tools[t].days.includes(d)).length)))
add('first-blood','battles','First Blood','Win any CPU battle',1,p=>p.cpuWins)
for(const [k,label] of [['spar','Spar'],['rival','Rival'],['boss','Boss']])
 add(k+'-cleared','battles',label+' Cleared','Beat CPU teams of all 6 elements on '+label,6,p=>p.cleared[k].length)
add('lan-champion','battles','LAN Champion','Win a duel against another player',1,p=>p.lanWins)
add('unbroken','battles','Unbroken','Win 10 battles in a row',10,p=>p.bestRun)
export const achievements=Object.freeze(list)
export const unlockFor=id=>achievements.find(a=>a.agent===id)

// Everyone owns the starters. The rest follow from what has been earned, so the two can't disagree.
export function owned(user){
 const won=new Set(achievements.filter(a=>a.agent&&user.earned?.[a.id]).map(a=>a.agent))
 return agents.map(a=>a.id).filter(id=>STARTERS.includes(id)||won.has(id))
}
export const hasAgent=(user,id)=>isAgent(id)&&owned(user).includes(id)

// Marks everything newly completed and returns those achievements.
export function award(user,now=Date.now()){
 const fresh=achievements.filter(a=>!user.earned[a.id]&&a.value(user.progress)>=a.goal)
 for(const a of fresh)user.earned[a.id]=now
 return fresh
}
const put=(list,x)=>{if(!list.includes(x)){list.push(x);list.sort()}}

// One line of tracker news: {tool, day, night, prompts, tokens}. Never any prompt text.
export function validReport(r){
 const count=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 return !!r&&TOOLS.includes(r.tool)&&isDay(r.day)&&count(r.prompts,1e4)&&count(r.tokens,1e10)
}
export function recordReport(user,r){
 const p=user.progress,t=p.tools[r.tool]
 t.tokens+=r.tokens
 t.prompts+=r.prompts
 user.count+=r.prompts
 if(r.prompts){
  put(t.days,r.day)
  if(r.night)put(p.nights,r.day)
 }
}
// foes: the team that was beaten. knockouts: [{id, by}], everyone the winner knocked out and which of their agents did it.
export function recordWin(user,{solo,difficulty,foes,knockouts}){
 const p=user.progress
 p.bestRun=Math.max(p.bestRun,user.streak)
 if(!solo){p.lanWins++;return}
 p.cpuWins++
 for(const id of foes)put(p.cleared[difficulty],agent(id).type)
 if(difficulty!=='spar')for(const {id,by} of knockouts)put(p.gauntlet[agent(by).family],agent(id).type)
}
export const elementsLeft=beaten=>TYPES.filter(t=>!beaten.includes(t))
