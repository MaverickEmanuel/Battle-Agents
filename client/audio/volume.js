// How loud the music and the sound effects are: a level from 0 to 100 for each. 0 is off, and there is no switch beside it.
// No page and no sound in here, so tests run it in Node.
export const DEFAULT=50
// Ears are not linear. On this curve, the middle of a slider also sounds like the middle.
const CURVE=2.3
export const gainOf=level=>(level/100)**CURVE
const levelIn=saved=>/^(\d\d?|100)$/.test(saved)?+saved:null
// The level of whoever hasn't chosen one yet. saved(key): what this browser remembers, or null.
// There used to be one volume for everything, and it was the gain itself.
export function firstLevel(saved){
 const old=levelIn(saved('agentLeagueVolume'))
 return old===null?DEFAULT:Math.round((old/100)**(1/CURVE)*100)
}
// mute is older than the music, and was only ever about the other sounds.
export const readVolumes=saved=>({
 music:levelIn(saved('music'))??firstLevel(saved),
 effects:levelIn(saved('effects'))??(saved('mute')==='1'?0:firstLevel(saved))
})
