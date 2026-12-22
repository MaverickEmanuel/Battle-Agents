// The roster. One record per fighter, keyed by a stable text id that saves, rooms and art files all use.
// art names the folder in assets/sprites/. speed decides who opens.
export const FAMILIES=Object.freeze({
 claude:{name:'Claude',tool:'Claude Code',art:'clawd',tint:'#ffe0d0'},
 codex:{name:'Codex',tool:'Codex',art:'codex',tint:'#d5e2ff'},
 antigravity:{name:'Antigravity',tool:'Antigravity',art:'spark',tint:'#fff0b8'}
})
export const agents=[
 // id, family, name, element, speed, quick, power [damage, recharge], shield (hits back for)
 ['barista','claude','Barista','Caffeinated',88,['Espresso Shot',16],['Boil Over',32,2],['Steam Screen',13]],
 ['headphones','claude','Headphones','Focus',58,['Sharp Note',17],['Bass Drop',38,2],['Noise Cancelling',10]],
 ['detective','claude','Detective','Debug',64,['Close Inspection',20],['Burning Clue',32,2],['Undercover',14]],
 ['hardhat','claude','Hard-hat','Refactor',42,['Wrench Toss',21],['Wrecking Ball',39,2],['Brick Up',16]],
 ['rocket','claude','Rocket','Ship',80,['Booster Bump',15],['Twin Launch',42,3],['Retro Burn',8]],
 ['scholar','claude','Scholar','Research',46,['Paper Cut',18],['Heavy Reading',38,2],['Hardcover',17]],
 ['tracer','codex','Tracer','Debug',62,['Breakpoint',19],['Bug Swarm',41,3],['High Beam',10]],
 ['gamer','codex','Gamer','Focus',72,['Rapid Fire',17],['Block Drop',41,3],['Pause',8]],
 ['nightshift','codex','Night-shift','Caffeinated',90,['Kick the Can',15],['Caffeine Rush',37,3],['Family Size',8]],
 ['janitor','codex','Janitor','Refactor',48,['Dust Bunny',21],['Twister',44,3],['Wet Floor',14]],
 ['courier','codex','Courier','Ship',76,['Surprise Package',14],['Special Delivery',46,3],['Return to Sender',5]],
 ['scientist','codex','Scientist','Research',50,['Bubble Trouble',19],['Chain Reaction',40,3],['Crystal Growth',13]],
 ['astronomer','antigravity','Astronomer','Research',66,['Home Run',18],['Black Hole',31,2],['Moon Phase',12]],
 ['boombox','antigravity','Boombox','Focus',78,['Eject',18],['Max Volume',35,2],['Disco Ball',10]],
 ['probe','antigravity','Probe','Debug',84,['Target Lock',20],['Orbital Strike',32,2],['Decoy',7]],
 ['gardener','antigravity','Gardener','Refactor',56,['Quick Trim',21],['Flytrap',37,2],['Sunflower',12]],
 ['pilot','antigravity','Pilot','Ship',96,['Corkscrew',13],['Bombs Away',41,3],['Loop the Loop',5]],
 ['matcha','antigravity','Matcha','Caffeinated',94,['Whisk Fling',19],['Tea Time',31,2],['Singing Bowl',10]]
].map(([id,family,name,type,speed,...moves])=>Object.freeze({id,family,name,type,speed,moves:moves.map(([name,d,cd=0],i)=>({name,d,cd:i===2?2:cd}))}))
const byId=new Map(agents.map(a=>[a.id,a]))
export const isAgent=id=>byId.has(id)
export function agent(id){
 const a=byId.get(id)
 if(!a)throw Error('Unknown agent')
 return a
}
// One per family. Each beats one of the others and loses to the third.
export const STARTERS=Object.freeze(['barista','tracer','astronomer'])
