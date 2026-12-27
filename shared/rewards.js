// What a player wins and spends. Coins, trophies and levels change here and nowhere else. The functions are pure: they
// change the user they are given and say what happened. Whoever calls them saves the user, in one transaction.
import {agent,isAgent} from './agents.js'
import {award,noteDay,noteWin} from './achievements.js'
import {DAY,dayOf} from './days.js'
import {TOOLS} from './harnesses.js'
import {leagueOf} from './league.js'
import {levelOf} from './player.js'
import {COINS,KEEP,LEAGUES,LEVELS,USAGE} from './settings.js'
import {hasAgent,unlockNew} from './unlocks.js'

const sum=list=>list.reduce((a,b)=>a+b,0)
function pay(user,coins){
 user.coins+=coins
 return coins
}
// Leagues reached, agents unlocked and badges earned since last time. Each is marked on the user, so it pays once.
function claim(user,now){
 const leagues=LEAGUES.filter(l=>l.from&&user.trophies>=l.from&&!user.leagues[l.id])
 for(const l of leagues)user.leagues[l.id]=now
 const unlocked=unlockNew(user,now),badges=award(user,now)
 return {league:leagues.at(-1)?.id??null,leagueCoins:pay(user,sum(leagues.map(l=>l.reward))),unlocked,badges:badges.map(a=>a.id),badgeCoins:pay(user,sum(badges.map(a=>a.coins)))}
}

// Coins from fights today, in UTC: {day, coins, won}. won: the first win has been paid.
export function today(user,now){
 const day=dayOf(now)
 return user.daily.day===day?user.daily:{day,coins:0,won:false}
}
// The end of a fight for one player. kind: ranked, room or practice. won: true, false, or null for a draw. worth: the
// trophies at stake, {win, lose}, as the player was told when it began. ended: left or time, if it was not fought out.
export function settle(user,{kind,cpu,difficulty,won,worth={win:0,lose:0},rounds,ended,foes,knockouts},now){
 const cut=!!ended&&rounds<COINS.fullFight,ranked=kind==='ranked',{id:league}=leagueOf(user.trophies)
 const trophies=won==null?0:won?worth.win:0-worth.lose
 user.trophies+=trophies
 if(won===false)user.streak=0
 // Outside ranked, a win over someone who left at once doesn't count at all.
 if(won&&(ranked||!cut))noteWin(user,{kind,cpu,difficulty,foes,knockouts})
 let coins=0,firstWin=0
 if(won&&!cut&&kind!=='room'){
  const daily=today(user,now),base=ranked?COINS.win[league]:COINS.practice[difficulty]
  const bonus=ranked&&!daily.won?COINS.firstWin:0
  coins=pay(user,Math.min(base+bonus,COINS.fightsADay-daily.coins))
  firstWin=Math.max(0,coins-base)
  user.daily={day:daily.day,coins:daily.coins+coins,won:daily.won||ranked}
 }
 return {won,trophies,coins,firstWin,...claim(user,now)}
}

// Whether work on this day still counts. since: when the player joined. The day before is open too, because days follow the
// player's own clock. The host's own work has no since: what they did earlier counts as well.
export const isOpen=(day,now,since)=>day<=dayOf(now+DAY)&&day>=dayOf(now-USAGE.window*DAY)&&(!since||day>=dayOf(since-DAY))
export const codeCoins=(user,day)=>Math.min(COINS.codeADay,Math.floor(sum(TOOLS.map(t=>user.progress.tools[t].recent[day]??0))/COINS.tokensPerCoin))
// One report of work: {tool, day, night, prompts, tokens}. tokens is what was really used, and only counts up to the daily
// limit. Returns null if the day is closed.
export function recordReport(user,{tool,day,night,prompts,tokens},now,since){
 if(!isOpen(day,now,since))return null
 const t=user.progress.tools[tool],paid=codeCoins(user,day),before=t.recent[day]??0,counted=Math.max(0,Math.min(tokens,USAGE.tokensADay-before))
 t.tokens+=counted;t.prompts+=prompts
 t.recent[day]=before+counted
 if(prompts)noteDay(user.progress,tool,day,night)
 for(const old of Object.keys(t.recent))if(old<dayOf(now-KEEP.recent*DAY))delete t.recent[old]
 return {tokens:counted,coins:pay(user,codeCoins(user,day)-paid),...claim(user,now)}
}

export const upgradeCost=level=>LEVELS.costs[level-1]??null
// Why this player can't bring an agent to level `to` right now, or '' if they can.
export function upgradeProblem(user,id,to){
 if(!isAgent(id)||!hasAgent(user,id))return 'You have not unlocked this agent yet'
 const {name}=agent(id),level=levelOf(user,id),cost=upgradeCost(level)
 if(cost==null)return name+' is already at the highest level'
 if(to!==level+1)return name+' is at level '+level+' now'
 const short=cost-user.coins
 return short>0?'You need '+short+(short===1?' more coin':' more coins'):''
}
// to is the level the player saw on the button, so pressing it twice can't pay twice.
export function upgrade(user,id,to,now=Date.now()){
 const problem=upgradeProblem(user,id,to)
 if(problem)throw Error(problem)
 const cost=upgradeCost(to-1)
 pay(user,-cost)
 user.levels[id]=to
 return {cost,...claim(user,now)}
}
