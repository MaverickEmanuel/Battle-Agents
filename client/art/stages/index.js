// The places a fight can be in. A stage is only loaded when a fight needs it.
// still(pen) draws everything that doesn't move, once. live(pen, t) draws the rest on top, t milliseconds into the fight.
export const STAGES={
 neon:()=>import('./neon.js'),
 desk:()=>import('./desk.js'),
 server:()=>import('./server.js'),
 forge:()=>import('./forge.js'),
 graveyard:()=>import('./graveyard.js'),
 dunes:()=>import('./dunes.js'),
 deep:()=>import('./deep.js'),
 kraken:()=>import('./kraken.js'),
 orbit:()=>import('./orbit.js'),
 hive:()=>import('./hive.js'),
 sakura:()=>import('./sakura.js'),
 train:()=>import('./train.js'),
 sunset:()=>import('./sunset.js')
}
const IDS=Object.keys(STAGES)
// The fight's code decides, so both players are in the same place, also after a reload.
export function stageOf(code){
 let h=2166136261
 for(const c of code)h=Math.imul(h^c.charCodeAt(0),16777619)
 return IDS[((h^h>>>15)>>>0)%IDS.length]
}
