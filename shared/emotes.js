// What the two sides of a fight can say to each other: ten faces and ten remarks, and nothing else. The computer says
// them too. They change nothing in a fight.
import {POWER} from './fight.js'

const FACES={laugh:'Laughing',cry:'Crying',rage:'Angry',love:'In love',cool:'Cool',shock:'Shocked',sleep:'Yawning',think:'Thinking',like:'Thumbs up',party:'Party'}
const REMARKS={hello:'Good luck!',well:'Well played!',gg:'Good game!',thanks:'Thanks!',oops:'Oops!',right:'You’re absolutely right!',machine:'Works on my machine',feature:'That’s a feature',ship:'Ship it!',skill:'Skill issue'}
const rows=(kind,texts)=>Object.entries(texts).map(([id,text])=>[id,Object.freeze({kind,text})])
// Without a prototype, so a name such as "constructor" is never in it.
export const EMOTES=Object.freeze({__proto__:null,...Object.fromEntries([...rows('face',FACES),...rows('remark',REMARKS)])})
export const isEmote=id=>typeof id==='string'&&Object.hasOwn(EMOTES,id)
// In milliseconds: from one emote of a player to their next, and how long one stays.
export const PAUSE=2500,SHOWS=3000

// The computer. It decides in the player's page, because nothing depends on it.
// What a player means by an emote, for the answer.
const TONES={
 greeting:['hello'],
 kind:['well','gg','thanks','like','love','right'],
 tease:['laugh','cool','sleep','skill'],
 upset:['cry','rage','shock','oops'],
 banter:['machine','feature','ship','think','party']
}
const toneOf=id=>Object.keys(TONES).find(tone=>TONES[tone].includes(id))
// chance: how often it says something when a fight starts, after a round that deserves it, when the fight is over, and
// when the player has said something. says: what it picks from, at each moment and for each tone.
const CHARACTERS={
 // Friendly, and glad about everything the player does well.
 spar:{chance:{start:.9,round:.65,end:1,answer:.9},says:{
  start:['hello','like','party'],ko:['oops','shock'],down:['well','like','laugh'],stopped:['oops','think'],smashed:['well','shock','laugh'],clash:['shock','party'],
  won:['gg','like','well'],lost:['well','party','gg'],drew:['gg','shock'],
  greeting:['hello','like','love'],kind:['thanks','love','like'],tease:['laugh','well','oops'],upset:['love','like','oops'],banter:['laugh','right','party']}},
 // Cheeky.
 rival:{chance:{start:.8,round:.75,end:1,answer:.85},says:{
  start:['ship','cool','hello'],ko:['laugh','skill','ship'],down:['machine','rage','cry'],stopped:['feature','laugh','skill'],smashed:['machine','shock','rage'],clash:['laugh','ship','cool'],
  won:['skill','cool','gg'],lost:['machine','cry','gg'],drew:['think','gg'],
  greeting:['skill','cool','hello'],kind:['cool','thanks','right'],tease:['skill','laugh','right'],upset:['laugh','feature','skill'],banter:['machine','feature','laugh']}},
 // Smug. It says little, and can't believe that it lost.
 boss:{chance:{start:.5,round:.3,end:1,answer:.5},says:{
  start:['sleep','cool'],ko:['cool','sleep','skill'],down:['think','rage'],stopped:['feature','cool'],smashed:['think','rage'],clash:['sleep','cool'],
  won:['sleep','skill','cool'],lost:['rage','machine','shock'],drew:['rage','think'],
  greeting:['sleep','cool'],kind:['right','cool'],tease:['sleep','skill'],upset:['cool','sleep'],banter:['think','sleep']}},
 // The opponent in the tutorial. Kind, and as surprised as anyone when it wins.
 beta:{chance:{start:0,round:.6,end:1,answer:.9},says:{
  start:['hello','like'],ko:['oops','shock'],down:['well','like'],stopped:['oops','think'],smashed:['right','well'],clash:['shock','party'],
  won:['shock','oops'],lost:['well','party','love'],drew:['shock','gg'],
  greeting:['hello','like'],kind:['thanks','love'],tease:['right','oops'],upset:['love','like'],banter:['right','party']}}
}
// After how many milliseconds it speaks: the shortest and the longest.
const DELAYS={start:[1200,2000],round:[300,900],end:[1300,1900],answer:[800,1500]}
// It speaks up after at most MOST of any WINDOW rounds in a row.
const MOST=2,WINDOW=5
// What the last round was for the computer, which is side 1. The most telling comes first.
const MOMENTS=[
 ['ko',r=>r.fallen.some(f=>!f.side)],
 ['down',r=>r.fallen.some(f=>f.side)],
 ['smashed',r=>r.events.some(e=>e.smash&&!e.side)],
 ['stopped',r=>r.events.some(e=>e.shield&&!e.side)],
 ['clash',r=>r.events.length>1&&r.picks.every(k=>k.move===POWER)]
]
// said: all it has said in this fight, oldest first: {moment, emote, round, at}, where `at` is when it shows.
// It never talks over itself, never says the same twice in a row, and never speaks twice in a row about the same thing.
function speak(g,when,moments,said,{now,rng}){
 const {chance,says}=CHARACTERS[g.tutorial?'beta':g.difficulty],last=said.at(-1),moment=moments.find(m=>m!==last?.moment)
 if(!moment||rng()>=chance[when])return null
 const [soon,late]=DELAYS[when],free=last?last.at+SHOWS:0,wish=now+soon+rng()*(late-soon),at=when==='end'?Math.max(wish,free):wish
 if(at<free)return null
 const list=says[moment].filter(id=>id!==last?.emote)
 return {moment,when,emote:list[Math.floor(rng()*list.length)],round:g.round,at}
}
// What it says about what has just happened in a fight, or null. g is what the player sees of it, so its next pick, which it
// has already made, can't slip out.
export function react(g,said,{now=Date.now(),rng=Math.random}={}){
 if(g.winner!=null)return speak(g,'end',[['lost','won','drew'][g.winner]],said,{now,rng})
 if(!g.log.length)return speak(g,'start',['start'],said,{now,rng})
 if(said.filter(x=>x.when==='round'&&x.round>g.round-WINDOW).length>=MOST)return null
 return speak(g,'round',MOMENTS.filter(([,is])=>is(g.log.at(-1))).map(([m])=>m),said,{now,rng})
}
// What it says to the player's emote, or null.
export const answer=(g,heard,said,{now=Date.now(),rng=Math.random}={})=>speak(g,'answer',[toneOf(heard)],said,{now,rng})
