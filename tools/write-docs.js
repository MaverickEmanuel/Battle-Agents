// Fills the tables in the README and docs/ with the numbers the game uses. A table sits between <!-- table:name --> and <!-- /table -->,
// and a number inside a sentence between <!-- number:name --> and <!-- /number -->.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {agents,FAMILIES} from '../shared/agents.js'
import {damageOf,fillOf,hpOf,MOVES,RULES,SHIELD} from '../shared/fight.js'
import {leagueAt,usualWorth} from '../shared/league.js'
import {COINS,CPU,LEAGUES,LEVELS,MATCH,TROPHIES,UNLOCKS,USAGE} from '../shared/settings.js'

const n=x=>x.toLocaleString('en-US')
const million=x=>n(x/1e6)+' million'
const percent=x=>Math.round(x*100)+'%'
const table=(head,rows)=>[head,head.map(()=>'---'),...rows].map(r=>'| '+r.join(' | ')+' |').join('\n')
const settings=rows=>table(['Setting','Value','Meaning'],rows.map(([name,value,meaning])=>['`'+name+'`',value,meaning]))
const nth=['First','Second','Third','Fourth','Fifth']
const families=Object.keys(FAMILIES)
const locked=f=>agents.filter(a=>a.family===f).slice(1)

export const tables={
 context:()=>table(['What an agent does','Context blocks, of '+RULES.blocks],[...MOVES.map((name,m)=>[name,'+'+fillOf(m)]),['Rests on the bench','−'+RULES.rest]]),
 leagues:()=>table(['League','From','An even win','An even loss','Coins for reaching it'],LEAGUES.map(l=>{
  const w=usualWorth(l)
  return [l.name,n(l.from)+' trophies','+'+w.win,'−'+w.lose,l.reward?n(l.reward):'None']
 })),
 unlocks:()=>table(['Agent',...families.map(f=>FAMILIES[f].name),'New tokens','League'],UNLOCKS.map((u,i)=>
  [nth[i],...families.map(f=>locked(f)[i].name),million(u.tokens),leagueAt(u.league).name])),
 levels:()=>table(['Level','Coins','Coins in total','Health','Damage'],Array.from({length:LEVELS.max},(_,i)=>{
  const spent=LEVELS.costs.slice(0,i).reduce((a,b)=>a+b,0)
  return [i+1,i?n(LEVELS.costs[i-1]):'None',i?n(spent):'None',hpOf(i+1),'+'+percent(LEVELS.growth*i)]
 })),
 coins:()=>table(['For','Coins'],[
  ['A ranked win',LEAGUES.map(l=>COINS.win[l.id]+' in '+l.name).join(', ')],
  ['Your first ranked win of the day',COINS.firstWin+' more'],
  ['A practice win',COINS.practice.spar+' on Spar, '+COINS.practice.rival+' on Rival, '+COINS.practice.boss+' on Boss'],
  ['Coding','1 for every '+n(COINS.tokensPerCoin)+' new tokens, at most '+COINS.codeADay+' a day'],
  ['Reaching a league',LEAGUES.filter(l=>l.reward).map(l=>n(l.reward)+' for '+l.name).join(', ')],
  ['Most from fights in a day',n(COINS.fightsADay)]
 ]),
 trophies:()=>settings([
  ['stake',TROPHIES.stake,'Trophies for beating a player who has as many as you'],
  ['cpuStake',TROPHIES.cpuStake,'The same against the computer'],
  ['per',TROPHIES.per,'Trophies of difference that change the stake by one'],
  ['least',TROPHIES.least,'The smallest stake'],
  ['most',TROPHIES.most,'The largest stake']
 ]),
 usage:()=>settings([
  ['tokensADay',million(USAGE.tokensADay),'New tokens that count for each coding tool in a day'],
  ['window',USAGE.window+' days','How old a report may be. A computer that was offline catches up within this time'],
  ['logFree',USAGE.logFree+' days','After this long without a report, another computer may continue a session log']
 ]),
 match:()=>settings([
  ['window',n(MATCH.window)+' trophies','How far apart two players may be at first'],
  ['widen',n(MATCH.widen)+' trophies','How much that grows with each second of waiting'],
  ['widest',n(MATCH.widest)+' trophies','Where it stops growing'],
  ['wait',MATCH.wait+' seconds','Until the computer opponent steps in'],
  ['sameFoeADay',MATCH.sameFoeADay,'Ranked fights a day between the same two players'],
  ['computerADay',MATCH.computerADay,'Ranked fights a day against the computer that move your trophies. Later ones pay coins only'],
  ['pick',MATCH.pick+' seconds','Time to pick a move against another player. Whoever is late gets a random move, and loses after two in a row']
 ]),
 computer:()=>{
  const names={spar:'Spar, the easiest',rival:'Rival',boss:'Boss, the hardest'}
  return table(['Your trophies','How it plays'],Object.entries(CPU.from).map(([d,from])=>['From '+n(from),names[d]]))+
   '\n\nIts agents gain one level for every '+n(CPU.perLevel)+' trophies you have, up to level '+LEVELS.max+'.'
 },
 rules:()=>settings([
  ['hp',RULES.hp,'Health of a level 1 agent'],
  ['blocks',RULES.blocks,'Context blocks an agent has before it has to compact'],
  ['quickFill',RULES.quickFill,'Blocks a Quick fills'],
  ['powerFill',RULES.powerFill,'Blocks a Power fills'],
  ['shieldFill',RULES.shieldFill,'Blocks a Shield fills'],
  ['rest',RULES.rest,'Blocks an agent on the bench gets back each round'],
  ['smash',percent(RULES.smash),'Damage of a Quick that hits a Shield'],
  ['wear',percent(RULES.wear),'Extra damage an agent takes for the rest of the fight, each time it compacts'],
  ['maxRounds',RULES.maxRounds,'Rounds before a fight ends']
 ]),
 moves:()=>table(['Agent',...MOVES.map((m,i)=>m+(i===SHIELD?', hits back for':''))],agents.map(({id,name,moves})=>
  [name,...moves.map((m,i)=>m.name+' '+damageOf(id,i))]))
}
const numbers={computerADay:MATCH.computerADay,pick:MATCH.pick}
export const fill=text=>text.replace(/<!-- table:(\w+) -->[\s\S]*?<!-- \/table -->/g,(_,name)=>{
 if(!Object.hasOwn(tables,name))throw Error('No table called '+name)
 return `<!-- table:${name} -->\n${tables[name]()}\n<!-- /table -->`
}).replace(/<!-- number:(\w+) -->.*?<!-- \/number -->/g,(_,name)=>{
 if(!Object.hasOwn(numbers,name))throw Error('No number called '+name)
 return `<!-- number:${name} -->${n(numbers[name])}<!-- /number -->`
})
const root=path.join(import.meta.dirname,'..')
export const pages=()=>['README.md',...fs.readdirSync(path.join(root,'docs')).filter(f=>f.endsWith('.md')).map(f=>'docs/'+f)].map(f=>path.join(root,f))

if(process.argv[1]===fileURLToPath(import.meta.url))for(const page of pages()){
 const old=fs.readFileSync(page,'utf8'),text=fill(old)
 if(text===old)continue
 fs.writeFileSync(page,text)
 console.log('Wrote '+path.relative(process.cwd(),page))
}
