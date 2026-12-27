// Every song of the game. A song's file is only loaded when a page or a fight needs it. One without load is still to be written.
// The battle songs have the ids of the stages in client/art/stages/index.js.
export const SONGS={
 title:{name:'Hello, World',place:'The landing page',load:()=>import('./title.js')},
 lobby:{name:'Daily Stand-Up',place:'Arena and Agents',load:()=>import('./lobby.js')},
 calm:{name:'Reading the Docs',place:'Leagues, Leaderboard, Progress, Connect and How to play',load:()=>import('./calm.js')},
 search:{name:'Pending Promise',place:'Looking for an opponent, or waiting for a friend',load:()=>import('./search.js')},
 victory:{name:'All Green',place:'After a win',load:()=>import('./victory.js')},
 defeat:{name:'Try, Catch, Try Again',place:'After a loss',load:()=>import('./defeat.js')},
 neon:{name:'Night Build',place:'Fights on the Neon Rooftops',load:()=>import('./neon.js')},
 desk:{name:'Rubber Duck Rumble',place:'Fights on The Desk',load:()=>import('./desk.js')},
 server:{name:'Root Access',place:'Fights in Core Zero',load:()=>import('./server.js')},
 forge:{name:'Force Push',place:'Fights in the Dragon’s Forge',load:()=>import('./forge.js')},
 graveyard:{name:'Zombie Process',place:'Fights at Midnight Manor',load:()=>import('./graveyard.js')},
 dunes:{name:'Legacy Code',place:'Fights around The Buried Giant',load:()=>import('./dunes.js')},
 deep:{name:'Memory Leak',place:'Fights in the Sunken City',load:()=>import('./deep.js')},
 kraken:{name:'Eight Threads',place:'Fights in the Kraken Storm',load:()=>import('./kraken.js')},
 orbit:{name:'Escape Sequence',place:'Fights on Orbit Nine',load:()=>import('./orbit.js')},
 hive:{name:'Busy Loop',place:'Fights in The Great Hive',load:()=>import('./hive.js')},
 sakura:{name:'Branches in Bloom',place:'Fights at the Blossom Temple',load:()=>import('./sakura.js')},
 train:{name:'Express Pipeline',place:'Fights on the Night Express',load:()=>import('./train.js')},
 sunset:{name:'Graceful Shutdown',place:'Fights on Sunset Drive',load:()=>import('./sunset.js')},
 boss:{name:'Kernel Panic',place:'Fights against the Boss computer',load:()=>import('./boss.js')}
}
