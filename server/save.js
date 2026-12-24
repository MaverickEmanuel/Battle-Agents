// Reads save.json, where players were kept before the database, and what a player looks like. Never changes save.json.
import {readFileSync,renameSync,writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {achievements} from '../shared/achievements.js'
import {agents,TYPES} from '../shared/agents.js'
import {isDay} from '../shared/days.js'
import {TOOLS} from '../shared/harnesses.js'
import {newPlayer} from '../shared/player.js'
import {COINS} from '../shared/settings.js'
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
 return {...newPlayer(),name:'Scout'+key.slice(0,4),tracker:id()}
}
// Copies the known fields and repairs anything missing or of the wrong type. Tokens start again at nothing, because the old
// totals included rereading, which was nearly all of them. The score becomes coins.
export function cleanUser(key,raw){
 const u=obj(raw),out=newUser(key),p=obj(u.progress)
 if(validName(u.name))out.name=u.name
 if(typeof u.tracker==='string'&&/^[a-f0-9]{32}$/.test(u.tracker))out.tracker=u.tracker
 for(const k of ['streak','bestStreak'])out[k]=count(u[k])
 out.coins=Math.min(COINS.oldScore,count(u.score))
 out.bestStreak=Math.max(out.bestStreak,out.streak)
 out.tutored=u.tutored===true
 for(const a of achievements)if(count(obj(u.earned)[a.id]))out.earned[a.id]=u.earned[a.id]
 if(out.earned[u.title])out.title=u.title
 for(const a of agents){
  const at=out.earned[a.family+'-'+UNLOCKING[unlockFor(a.id)?.step-1]]
  if(at)out.unlocked[a.id]=at
 }
 const type=t=>TYPES.includes(t),q=out.progress
 for(const t of TOOLS){
  const old=obj(obj(p.tools)[t])
  q.tools[t]={...q.tools[t],prompts:count(old.prompts),days:listOf(old.days,isDay)}
 }
 for(const k of ['gauntlet','cleared'])for(const part of Object.keys(q[k]))q[k][part]=listOf(obj(p[k])[part],type)
 for(const k of ['cpuWins','lanWins','bestRun'])q[k]=count(p[k])
 // user.wins is for ranked fights. The oldest saves only had one number for all wins, mostly against the computer.
 q.cpuWins=Math.max(q.cpuWins,count(u.wins)-q.lanWins)
 q.nights=listOf(p.nights,isDay)
 return out
}
// Version 1 stored fighters as positions in the old list of 8. Those numbers mean nothing now, so
// everyone starts again with the three starters and keeps their name, streaks and connection key.
export function migrate(raw){
 const db=obj(raw),users=Object.fromEntries(Object.entries(obj(db.users)).filter(([k,u])=>/^[a-f0-9]{32}$/.test(k)&&Object.keys(obj(u)).length).map(([k,u])=>{
  const {name,tracker,score,wins,streak,bestStreak}=u
  return [k,cleanUser(k,{name,tracker,score,wins,streak,bestStreak})]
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
