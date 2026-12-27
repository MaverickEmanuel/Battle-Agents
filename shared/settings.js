// Every number of the progression in one place: leagues, trophies, levels, coins, usage, unlocks, badges and finding
// an opponent. tools/simulate-climb.js shows the pace they give. The rules of a single round are in fight.js.
export const LEAGUES=Object.freeze([
 // from: trophies to enter. risk: share of the stake a loss costs. reward: coins, once.
 {id:'bronze',name:'Bronze',from:0,risk:.25,reward:0},
 {id:'silver',name:'Silver',from:300,risk:.5,reward:200},
 {id:'gold',name:'Gold',from:700,risk:.75,reward:400},
 {id:'platinum',name:'Platinum',from:1200,risk:.9,reward:700},
 {id:'diamond',name:'Diamond',from:1800,risk:1,reward:1200},
 {id:'champion',name:'Champion',from:2500,risk:1,reward:2000}
].map(Object.freeze))
// A win pays stake +(foe-me)/per, kept between least and most.
export const TROPHIES=Object.freeze({stake:30,cpuStake:15,per:10,least:5,most:55})
// growth: how much stronger each level is than level 1. costs: coins for level 2, 3 and so on.
export const LEVELS=Object.freeze({max:10,growth:.05,costs:[50,100,200,300,450,650,850,1100,1300]})
// The computer in a ranked fight: one level for every perLevel trophies, and how well it plays from where.
export const CPU=Object.freeze({perLevel:280,from:{spar:0,rival:300,boss:1200}})
export const COINS=Object.freeze({
 win:{bronze:10,silver:12,gold:14,platinum:16,diamond:18,champion:20}, // a ranked win, by league
 practice:{spar:1,rival:2,boss:4},
 firstWin:25, // more for the first ranked win of a day
 fightsADay:200, // most coins a day from fights, first win included
 fullFight:3, // a fight that someone left or timed out of before this many rounds pays no coins
 tokensPerCoin:100_000,codeADay:50, // most coins a day from coding, all tools together
 oldScore:1000 // most coins for the score in a save.json from before the leagues
})
// tokensADay: per tool. The rest in days. window: how far back a report may be. logFree: how long the computer that counts
// a log can be silent before another may take it over.
export const USAGE=Object.freeze({tokensADay:5_000_000,window:14,logFree:7})
// The five agents of a family, in the order of agents.js.
export const UNLOCKS=Object.freeze([
 {tokens:1_000_000,league:'bronze'},{tokens:15_000_000,league:'silver'},{tokens:45_000_000,league:'gold'},
 {tokens:90_000_000,league:'platinum'},{tokens:150_000_000,league:'diamond'}
].map(Object.freeze))
// What a badge pays by effort, and the token goals.
export const BADGES=Object.freeze({
 coins:{easy:20,fair:50,hard:100,long:150,epic:250},
 family:[5_000_000,25_000_000,100_000_000],
 total:[10_000_000,50_000_000,100_000_000,250_000_000,500_000_000,1_000_000_000]
})
// Finding an opponent, in trophies and seconds. wait: until the computer steps in. away: how long the page of someone who
// waits can be gone, which covers a reload. computerADay: ranked fights a day against the computer that move trophies.
// pick: how long each round of a fight between two players waits for their moves.
export const MATCH=Object.freeze({window:100,widen:40,widest:400,wait:10,away:10,sameFoeADay:5,computerADay:10,pick:20})
export const COUNTRY=Object.freeze({days:30}) // between two changes
// How much is remembered or shown: results and recent (the tokens of a day, at least USAGE.window) in days, the rest in how many.
// sessions: places where one player is logged in, the newest ones. logs: conversations of one player that are claimed at the
// same time. Without an end, one key could fill the disk.
export const KEEP=Object.freeze({results:90,recent:30,computers:10,sessions:10,history:20,board:100,logs:2000})
