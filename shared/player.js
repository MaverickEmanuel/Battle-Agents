// What a player looks like before they have done anything. The server adds a name and a connection key.
import {FAMILIES,STARTERS} from './agents.js'
import {DAY} from './days.js'
import {TOOLS} from './harnesses.js'
import {COUNTRY} from './settings.js'

const newTool=()=>({tokens:0,prompts:0,days:[],recent:{}})
export const newTools=()=>Object.fromEntries(TOOLS.map(t=>[t,newTool()]))
export const newProgress=()=>({
 tools:newTools(),nights:[],
 gauntlet:Object.fromEntries(Object.keys(FAMILIES).map(f=>[f,[]])),
 cleared:{spar:[],rival:[],boss:[]},
 cpuWins:0,lanWins:0,rankedWins:0,bestRun:0
})
export const newPlayer=()=>({
 title:'',country:'',countryAt:0,tutored:false,
 trophies:0,wins:0,streak:0,bestStreak:0,coins:0,
 team:[...STARTERS],levels:{},unlocked:{},leagues:{},earned:{},
 daily:{day:'',coins:0,won:false},computers:{},progress:newProgress()
})
export const validName=n=>typeof n==='string'&&/^[a-zA-Z0-9_-]{2,16}$/.test(n)
export const NAME_RULE='Use 2–16 letters, numbers, _ or -'
export const levelOf=(user,id)=>user.levels[id]??1
// When a player may change their country again, or 0. The first choice is free: countryAt is the last change after it.
export const countryOpens=user=>user.countryAt&&user.countryAt+COUNTRY.days*DAY
export function setCountry(user,country,now){
 if(country===user.country)return true
 if(now<countryOpens(user))return false
 if(user.country||user.countryAt)user.countryAt=now
 user.country=country
 return true
}
