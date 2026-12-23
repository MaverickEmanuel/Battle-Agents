// The roster. One record per fighter, keyed by a stable text id that saves, rooms and art files all use.
// art names the folder in assets/sprites/.
export const FAMILIES=Object.freeze({
 claude:{name:'Claude',tool:'Claude Code',art:'clawd',tint:'#ffe0d0'},
 codex:{name:'Codex',tool:'Codex',art:'codex',tint:'#d5e2ff'},
 antigravity:{name:'Antigravity',tool:'Antigravity',art:'spark',tint:'#fff0b8'}
})
// Elements are labels: they set an agent's sounds and colours, and count towards the element goals.
export const TYPES=Object.freeze(['Caffeinated','Focus','Debug','Ship','Research','Refactor'])
export const agents=[
 // id, family, name, element, then [move, damage] for quick, power and shield (what it hits back for)
 ['barista','claude','Barista','Caffeinated',['Espresso Shot',16],['Boil Over',32],['Steam Screen',13]],
 ['headphones','claude','Headphones','Focus',['Sharp Note',17],['Bass Drop',38],['Noise Cancelling',10]],
 ['detective','claude','Detective','Debug',['Close Inspection',20],['Burning Clue',32],['Undercover',14]],
 ['hardhat','claude','Hard-hat','Refactor',['Wrench Toss',21],['Wrecking Ball',39],['Brick Up',16]],
 ['rocket','claude','Rocket','Ship',['Booster Bump',15],['Twin Launch',42],['Retro Burn',8]],
 ['scholar','claude','Scholar','Research',['Paper Cut',18],['Heavy Reading',38],['Hardcover',17]],
 ['tracer','codex','Tracer','Debug',['Breakpoint',19],['Bug Swarm',41],['High Beam',10]],
 ['gamer','codex','Gamer','Focus',['Rapid Fire',17],['Block Drop',41],['Pause',8]],
 ['nightshift','codex','Night-shift','Caffeinated',['Kick the Can',15],['Caffeine Rush',37],['Family Size',8]],
 ['janitor','codex','Janitor','Refactor',['Dust Bunny',21],['Twister',44],['Wet Floor',14]],
 ['courier','codex','Courier','Ship',['Surprise Package',14],['Special Delivery',46],['Return to Sender',5]],
 ['scientist','codex','Scientist','Research',['Bubble Trouble',19],['Chain Reaction',40],['Crystal Growth',13]],
 ['astronomer','antigravity','Astronomer','Research',['Home Run',18],['Black Hole',31],['Moon Phase',12]],
 ['boombox','antigravity','Boombox','Focus',['Eject',18],['Max Volume',35],['Disco Ball',10]],
 ['probe','antigravity','Probe','Debug',['Target Lock',20],['Orbital Strike',32],['Decoy',7]],
 ['gardener','antigravity','Gardener','Refactor',['Quick Trim',21],['Flytrap',37],['Sunflower',12]],
 ['pilot','antigravity','Pilot','Ship',['Corkscrew',13],['Bombs Away',41],['Loop the Loop',5]],
 ['matcha','antigravity','Matcha','Caffeinated',['Whisk Fling',19],['Tea Time',31],['Singing Bowl',10]]
].map(([id,family,name,type,...moves])=>Object.freeze({id,family,name,type,moves:moves.map(([name,d])=>({name,d}))}))
const byId=new Map(agents.map(a=>[a.id,a]))
export const isAgent=id=>byId.has(id)
export function agent(id){
 const a=byId.get(id)
 if(!a)throw Error('Unknown agent')
 return a
}
// One per family. A new player's first team.
export const STARTERS=Object.freeze(['barista','tracer','astronomer'])
