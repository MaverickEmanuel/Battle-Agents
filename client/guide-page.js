// The How to play page. Every number in it comes from the rules or the settings.
import {agent,agents,FAMILIES,STARTERS} from '../shared/agents.js'
import {damageOf,fillOf,MOVES,newFight,POWER,QUICK,resolve,RULES,SHIELD} from '../shared/fight.js'
import {HARNESSES,TOOLS} from '../shared/harnesses.js'
import {leagueAt,usualWorth} from '../shared/league.js'
import {COINS,LEAGUES,LEVELS,MATCH,TROPHIES,UNLOCKS,USAGE} from '../shared/settings.js'
import {createArena} from './art/arena.js'
import {drawArena} from './art/arenas.js'
import {partnerFor} from './art/demo.js'
import {coin,glyph,icon,shield} from './icons.js'
import {amount,btn,count,mini,write} from './ui.js'
import {isPlayer} from './words.js'

const ME=STARTERS[0],FOE=partnerFor(ME)
const percent=share=>Math.round(share*100)+'%'
const move=m=>'<b class="m m'+m+'">'+MOVES[m]+'</b>'
const blocks=n=>'<span class="ctx" role="img" aria-label="'+n+' of '+RULES.blocks+' blocks">'+Array.from({length:RULES.blocks},(_,i)=>'<i'+(i<n?' class="full"':'')+'></i>').join('')+'</span>'

// One round between two fresh agents, as the fight itself works it out.
const tryRound=(mine,theirs)=>resolve(newFight([[ME],[FOE]]),[{agent:0,move:mine},{agent:0,move:theirs}])
export function sayRound(mine,theirs){
 const [a,b]=tryRound(mine,theirs).events
 if(!a)return 'Two Shields. Nobody is hurt, and both agents have filled '+fillOf(SHIELD)+' blocks for nothing.'
 if(b)return 'Both attacks land. You do '+a.dmg+', they do '+b.dmg+'.'+(mine===theirs?'':' Power hits hardest.')
 const who=a.side?'Their':'Your',other=a.side?'your':'their'
 if(a.smash)return who+' Quick smashes '+other+' Shield. It does '+a.dmg+' instead of '+damageOf(a.source,QUICK)+'.'
 return (a.side?'Your':'Their')+' Shield stops '+(a.side?'their':'your')+' Power and hits back for '+a.counter.dmg+'.'
}
// What a few rounds do to one agent's context: [what it did, blocks after]. null is a round of rest.
export function contextStory(moves){
 let n=0
 return moves.map(m=>[m,n=m==null?Math.max(0,n-RULES.rest):Math.min(RULES.blocks,n+fillOf(m))])
}
const STORY=contextStory([POWER,QUICK,null,SHIELD])

const LOOP=[
 [()=>glyph('code'),'Code','Work in '+TOOLS.map(t=>HARNESSES[t].name).join(', ').replace(/, ([^,]*)$/,' or $1')+' as you always do. New tokens count by themselves.'],
 [()=>mini('gamer'),'Unlock','Each new agent asks for two things: work in its own tool, and a league to reach.'],
 [()=>glyph('arena'),'Fight','Bring three agents. Guess what the other side picks.'],
 [()=>shield('gold'),'Climb','Trophies take you up the leagues. Coins make your agents stronger.']
]
export const BEATS='<ul class="beats">'+[[QUICK,'smashes',SHIELD,percent(RULES.smash-1)+' more damage'],[SHIELD,'stops',POWER,'and hits back'],[POWER,'outhits',QUICK,'both land, but Power hurts more']]
 .map(([a,verb,b,why])=>'<li><span>'+move(a)+' '+verb+' '+move(b)+'</span><small>'+why+'</small></li>').join('')+'</ul>'
const KINDS=[
 ['ranked','Ranked fight','Against someone near your trophies, with your own levels. Nobody there within '+MATCH.wait+' seconds? The computer steps in.','Trophies and coins'],
 ['friend','Play a friend','Send a link. Everyone fights at level 1, so only skill counts.','Bragging rights'],
 ['practice','Practice','Against the computer, as easy or as hard as you like.','A few coins']
]
const FIRST=usualWorth(LEAGUES[0])
const LEVEL_TOTAL=LEVELS.costs.reduce((a,b)=>a+b)
const PAYS=[
 ['A ranked win',COINS.win.bronze+' in Bronze, up to '+COINS.win.champion+' in Champion'],
 ['Your first ranked win of the day',COINS.firstWin+' more'],
 ['Coding','1 for every '+amount(COINS.tokensPerCoin)+' new tokens, up to '+COINS.codeADay+' a day'],
 ['Reaching a new league',LEAGUES[1].reward+' to '+count(LEAGUES.at(-1).reward)+', once each'],
 ['Badges','Once each. Progress lists them all'],
 ['A practice win',COINS.practice.spar+' to '+COINS.practice.boss]
]
const QUESTIONS=[
 ['Do I need all three coding tools?','No. One is enough to play and to climb. But each family only unlocks with its own tool: '+Object.values(FAMILIES).map(f=>f.name+' agents with '+HARNESSES[f.harness].name).join(', ')+'.'],
 ['What is a new token?','What you send, and what the agent writes back. When the agent reads the same conversation again, that is not new, so it doesn’t count.'],
 ['Does using more tokens make me win?','No. Tokens unlock agents, and an agent isn’t better because it unlocks later. At most '+amount(USAGE.tokensADay)+' a day count for each tool, so burning more doesn’t help. Fights are won by what you pick.'],
 ['Do you see my prompts or my code?','No. The counting happens on your own computer, and your prompts, replies and files never leave it. <a href="https://github.com/MaverickEmanuel/Battle-Agents/blob/main/docs/tracking.md">Here is everything that is sent.</a>'],
 ['What do I lose when I lose?','Some trophies: about '+FIRST.lose+' in Bronze, more higher up. Never coins, never agents, and never a league you have reached.'],
 ['Nobody is online. Can I still climb?','Yes. The computer steps in, and '+MATCH.computerADay+' of those fights a day move your trophies. A win there brings about '+TROPHIES.cpuStake+', not '+TROPHIES.stake+'.'],
 ['Which agent is the best?','None. Some hit harder, some have a stronger Shield. A new one joins at the level of the weakest in your team, so you can try it right away.'],
 ['What do Debug, Ship and the other labels mean?','They are elements. An element sets how an agent looks and sounds, and some badges ask for all six. It doesn’t change the damage.']
]
const KEYS=[['Q W E','Quick, Power, Shield'],['C','Change agent'],['1 2 3','Choose an agent'],['T','Emotes'],['Esc','Keep the one you have'],['Enter','The gold button']]
// Every section, in order, with the short name it has in the links at the top.
const PARTS=[['fight','Moves'],['context','Blocks'],['why','The goal'],['kinds','Kinds of fight'],['leagues','Leagues'],['unlock','Agents'],['coins','Coins'],['questions','Questions'],['keys','Keys']]
const section=(id,title,html,lead='')=>'<section id="guide-'+id+'"><h2>'+title+'</h2>'+(lead?'<p class="lead">'+lead+'</p>':'')+html+'</section>'

const HTML='<div class="row title"><h1>How to play</h1></div>'
 +'<p class="jump">'+PARTS.map(([id,name])=>btn('view:guide:'+id,name)).join('')+'</p>'
 +section('fight','A fight in one minute',
  BEATS+'<div class="ring tryout"><div class="scene"><canvas></canvas></div><p class="outcome" role="status"></p><div class="choose"><div role="group" aria-label="You pick"><b>You pick</b><span data-side="0"></span></div><div role="group" aria-label="They pick"><b>They pick</b><span data-side="1"></span></div></div></div>'
  +'<p class="lead time">Against another player you have <b>'+MATCH.pick+' seconds</b> to pick. Miss one round, and the game picks for you. Miss two in a row, and you lose the fight.</p><p class="lead">If the last two agents fall in the same round, the one that had more HP before that round wins.</p>',
  'Both sides pick one of three moves in secret. Then both happen at once. Knock out all three agents of the other side to win. Try every pair here.')
 +section('context','Watch the blocks',
  '<ol class="story">'+STORY.map(([m,n],i)=>'<li><small>Round '+(i+1)+'</small>'+(m==null?'<b class="m">Rest</b>':move(m))+blocks(n)+'</li>').join('')+'<li class="full"><small>Round '+(STORY.length+1)+'</small><b class="m">Sits out</b>'+blocks(RULES.blocks)+'</li></ol>',
  'The purple blocks are an agent’s context. '+MOVES[QUICK]+' fills '+fillOf(QUICK)+' block, '+MOVES[POWER]+' and '+MOVES[SHIELD]+' fill '+fillOf(POWER)+'. At '+RULES.blocks+' the agent compacts, like the real ones: it sits out a round, comes back empty, and takes '+percent(RULES.wear)+' more damage for the rest of the fight. Change agents before that. Every round on the bench clears '+RULES.rest+'. Your last agent has nobody to change with, so it never sits out.')
 +section('why','Code, unlock, fight, climb','<ol class="loop">'+LOOP.map(([pic,name,text])=>'<li><span class="pic">'+pic()+'</span><h3>'+name+'</h3><p>'+text+'</p></li>').join('')+'</ol>')
 +section('kinds','Three kinds of fight','<div class="kinds">'+KINDS.map(([act,name,text,pays])=>'<div class="box"><h3>'+icon(act)+name+'</h3><p>'+text+'</p><small>'+pays+'</small></div>').join('')+'</div>')
 +section('leagues','Climb the leagues',
  '<ol class="small-road">'+LEAGUES.map(l=>'<li>'+shield(l.id)+'<b>'+l.name+'</b><small>'+(l.from?count(l.from):'Start')+'</small></li>').join('')+'</ol><p class="go"><a class="button" href="#leagues">See what each league brings</a><a class="button" href="#leaderboard">See the leaderboard</a></p>',
  'Beating someone with as many trophies as you brings about '+FIRST.win+'. Beating someone stronger brings more. Each league has its own valley, and once you are in, you stay in.')
 +section('unlock','Unlock '+(agents.length-STARTERS.length)+' more agents',
  '<div class="log-box"><table class="unlocks"><thead><tr><th>Agents</th><th>New tokens in their own tool</th><th>League</th></tr></thead><tbody>'
  +UNLOCKS.map((u,i)=>'<tr><td>'+Object.keys(FAMILIES).map(f=>{const {id,name}=agents.filter(a=>a.family===f&&!STARTERS.includes(a.id))[i];return '<a href="#agents/'+id+'" title="'+name+'" aria-label="'+name+'">'+mini(id)+'</a>'}).join('')+'</td><td><b>'+amount(u.tokens)+'</b></td><td><span class="cup">'+shield(u.league)+leagueAt(u.league).name+'</span></td></tr>').join('')+'</tbody></table></div>',
  'You start with '+STARTERS.map(id=>agent(id).name).join(', ').replace(/, ([^,]*)$/,' and $1')+', one from each family. The rest of a family unlocks in order, and only with that family’s own coding tool.')
 +section('coins','Earn coins, level up',
  '<div class="halves"><div class="box"><h3>'+coin()+'What pays</h3><dl class="pays">'+PAYS.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl></div>'
  +'<div class="box"><h3>'+icon('up')+'What a level costs</h3><ol class="ladder">'+LEVELS.costs.map((c,i)=>'<li style="--h:'+Math.round(18+82*c/LEVELS.costs.at(-1))+'%"><small>'+count(c)+'</small><i></i><b>'+(i+2)+'</b></li>').join('')+'</ol><p>Each level gives '+percent(LEVELS.growth)+' more HP and damage. The top is level '+LEVELS.max+', '+count(LEVEL_TOTAL)+' coins in all.</p></div></div>',
  'Coins only ever make agents stronger. Fights pay up to '+COINS.fightsADay+' a day.')
 +section('questions','Questions','<div class="questions">'+QUESTIONS.map(([q,a])=>'<details class="box"><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</div>')
 +'<section class="keys" id="guide-keys"><h2>Keys</h2><dl>'+KEYS.map(([k,what])=>'<div><dt>'+k.split(' ').map(x=>'<kbd>'+x+'</kbd>').join('')+'</dt><dd>'+what+'</dd></div>').join('')+'</dl></section>'
 +'<div class="ready-to"></div>'

// sounds(ev,answerType): what to play at each beat of an attack.
export function createGuidePage(root,{sounds}){
 const $=s=>root.querySelector(s),picks=[POWER,SHIELD]
 let arena=null,run=0
 function buttons(){
  for(const s of [0,1])write($('[data-side="'+s+'"]'),MOVES.map((name,m)=>'<button class="m'+m+'" data-do="tryout:'+s+':'+m+'" aria-pressed="'+(picks[s]===m)+'">'+name+'</button>').join(''))
 }
 function rest(guards=[false,false]){arena.release();arena.set([ME,FOE],guards)}
 async function play(){
  const mine=++run,ids=[ME,FOE],{events}=tryRound(...picks)
  buttons()
  $('.outcome').textContent=sayRound(...picks)
  rest(picks.map(m=>m===SHIELD))
  try{
   for(const e of events){
    if(!e.shield)arena.set(ids,[false,false])
    await arena.play(e.side,e,sounds(e,agent(ids[1-e.side]).type))
    if(mine!==run)return
   }
   if(events.length)rest()
  }catch(error){console.warn('Could not play the attack.',error)}
 }
 return {
  render(state){
   if(root.hidden)return
   if(!arena){
    root.innerHTML=HTML
    const scene=$('.scene'),field=$('.scene canvas')
    drawArena(field)
    arena=createArena(scene,field)
    buttons();rest()
    $('.outcome').textContent='Pick a move for each side.'
   }
   const {game,mode}=state,busy=game&&game.winner==null
   write($('.ready-to'),busy?btn('view:arena',game.p.length===2?'Back to your fight':'Back to the arena','gold'):btn('tutorial','Learn the rules (2 minutes)','gold')+(isPlayer(mode)?btn('view:connect','Connect a coding tool'):mode==='visitor'?btn('login','Log in with GitHub'):''))
  },
  choose(side,m){picks[side]=m;return play()},
  start(id){if(id)$('#guide-'+CSS.escape(id))?.scrollIntoView()},
  stop(){run++;if(arena)rest()}
 }
}
