// Reads save.json, where players were kept before the database, and what a player looks like. Never changes save.json.
import {readFileSync,renameSync,writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {achievements} from '../shared/achievements.js'
import {agents,TYPES} from '../shared/agents.js'
import {isDay} from '../shared/days.js'
import {TOOLS} from '../shared/harnesses.js'
import {newPlayer} from '../shared/player.js'
import {unlockFor} from '../shared/unlocks.js'

export const VERSION=2
export const id=()=>randomBytes(16).toString('hex')
export const isId=x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x)
export const validName=n=>typeof n==='string'&&/^[a-zA-Z0-9_-]{2,16}$/.test(n)
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}
// Before the leagues, these badges of a family unlocked its agents, in this order.
const UNLOCKING=['25m','days','100m','gauntlet','300m']
const count=n=>Number.isSafeInteger(n)&&n>0?n:0
const listOf=(x,ok)=>Array.isArray(x)?[...new Set(x.filter(ok))].sort():[]

export function newUser(key){
 return {...newPlayer(),name:'Scout'+key.slice(0,4),tracker:id(),score:0,count:0,batches:{}}
}
// Copies the known fields and repairs anything missing or of the wrong type.
export function cleanUser(key,raw){
 const u=obj(raw),out=newUser(key),p=obj(u.progress)
 if(validName(u.name))out.name=u.name
 if(typeof u.tracker==='string'&&/^[a-f0-9]{32}$/.test(u.tracker))out.tracker=u.tracker
 for(const k of ['score','wins','count','streak','bestStreak'])out[k]=count(u[k])
 out.bestStreak=Math.max(out.bestStreak,out.streak)
 out.tutored=u.tutored===true
 for(const a of achievements)if(count(obj(u.earned)[a.id]))out.earned[a.id]=u.earned[a.id]
 if(out.earned[u.title])out.title=u.title
 for(const {id:agent} of agents){
  const goal=unlockFor(agent),at=goal&&out.earned[goal.harness+'-'+UNLOCKING[goal.step-1]]
  if(at)out.unlocked[agent]=at
 }
 const type=t=>TYPES.includes(t),q=out.progress
 for(const t of TOOLS){
  const old=obj(obj(p.tools)[t])
  q.tools[t]={...q.tools[t],tokens:count(old.tokens),prompts:count(old.prompts),days:listOf(old.days,isDay)}
  q.gauntlet[t]=listOf(obj(p.gauntlet)[t],type)
 }
 for(const k of Object.keys(q.cleared))q.cleared[k]=listOf(obj(p.cleared)[k],type)
 for(const k of ['cpuWins','lanWins','bestRun'])q[k]=count(p[k])
 q.nights=listOf(p.nights,isDay)
 // The last batch counted from each guest tracker, so one that is sent again doesn't count twice.
 out.batches=Object.fromEntries(Object.entries(obj(u.batches)).filter(x=>x.every(isId)).slice(-20))
 return out
}
// Version 1 stored fighters as positions in the old list of 8. Those numbers mean nothing now, so
// everyone starts again with the three starters and keeps their name, score, streaks and pairing key.
export function migrate(raw){
 const db=obj(raw),users=Object.fromEntries(Object.entries(obj(db.users)).filter(([k,u])=>/^[a-f0-9]{32}$/.test(k)&&Object.keys(obj(u)).length).map(([k,u])=>{
  const {name,tracker,score,wins,count,streak,bestStreak}=u
  return [k,cleanUser(k,{name,tracker,score,wins,count,streak,bestStreak})]
 }))
 return {version:VERSION,host:/^[a-f0-9]{32}$/.test(db.host)?db.host:id(),users}
}
// For position.js, until the plugin replaces it.
export function writeSave(file,db){
 writeFileSync(file+'.tmp',JSON.stringify(db),{mode:0o600})
 renameSync(file+'.tmp',file)
}
export function loadSave(file){
 let raw
 try{raw=JSON.parse(readFileSync(file,'utf8'))}catch{raw=null}
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error(file+' is damaged and could not be read. It has not been changed. Restore a backup, or move it away to start fresh.')
 if(raw.version!==undefined&&raw.version!==VERSION)throw Error(file+' is from a different version of SwarmBrawl. It has not been changed.')
 const db=migrate(raw)
 if(raw.version===undefined)return db
 for(const [k,u] of Object.entries(obj(raw.users)))if(db.users[k])db.users[k]=cleanUser(k,u)
 if(Number.isFinite(raw.trackedAt)&&raw.trackedAt>0)db.trackedAt=raw.trackedAt
 return db
}
