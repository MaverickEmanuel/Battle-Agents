// The places a fight can be in. A stage's file is only loaded when a fight needs it. It exports two functions:
// still(pen) draws everything that doesn't move, once. live(pen, t) draws the rest on top, t milliseconds into the fight.
export const STAGES={
 neon:{name:'Neon Rooftops',load:()=>import('./neon.js')},
 desk:{name:'The Desk',load:()=>import('./desk.js')},
 server:{name:'Core Zero',load:()=>import('./server.js')},
 forge:{name:'Dragon’s Forge',load:()=>import('./forge.js')},
 graveyard:{name:'Midnight Manor',load:()=>import('./graveyard.js')},
 dunes:{name:'The Buried Giant',load:()=>import('./dunes.js')},
 deep:{name:'Sunken City',load:()=>import('./deep.js')},
 kraken:{name:'Kraken Storm',load:()=>import('./kraken.js')},
 orbit:{name:'Orbit Nine',load:()=>import('./orbit.js')},
 hive:{name:'The Great Hive',load:()=>import('./hive.js')},
 sakura:{name:'Blossom Temple',load:()=>import('./sakura.js')},
 train:{name:'Night Express',load:()=>import('./train.js')},
 sunset:{name:'Sunset Drive',load:()=>import('./sunset.js')}
}
const IDS=Object.keys(STAGES)
// The fight's code decides, so both players are in the same place, also after a reload.
export function stageOf(code){
 let h=2166136261
 for(const c of code)h=Math.imul(h^c.charCodeAt(0),16777619)
 return IDS[((h^h>>>15)>>>0)%IDS.length]
}
