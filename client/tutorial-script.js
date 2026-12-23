// The tutorial fight: who Beta brings, what it does each round, and every tip. Pure, so tests can play it in Node.
// Beta commits its pick before the player chooses, like every CPU. It only ever looks at rounds already played.
import {agent,STARTERS} from '../shared/agents.js'
import {alive,fillOf,MOVES,options,POWER,QUICK,ready,RULES,SHIELD,TEAM} from '../shared/fight.js'

export const FOE='Beta'
export const PLAYERS=STARTERS
export const BETA=['pilot','probe','courier'] // low damage
export const BETA_HP=Math.round(RULES.hp*.45) // where they start, in full view on their bars
export const GUIDED=5
export const LIMIT=14 // Beta leaves after this many rounds, so careless play can't drag on until it loses
const SHIELDS=3,GENTLE=2 // see betaMove()
const LESSONS=[QUICK,SHIELD,POWER,SHIELD,QUICK] // the last two are second chances
const PLACES=[0,1,1,0,2] // who Beta sends in the guided rounds. Its second agent runs out of context in round 3.
// The best answer to each move. Quick and power both land, but power hits harder.
export const answerTo=m=>[POWER,SHIELD,QUICK][m]
// Beta's move for a round.
export function betaMove(g){
 if(g.round<GUIDED)return LESSONS[g.round]
 // Then it guesses the player's next move from what followed their last one before, and plays into it. So any
 // habit wins, and nothing here depends on a pick that is still hidden. It answers shields with a harmless
 // shield, until SHIELDS in a row tempt it into a power. When the player is in trouble it attacks even less.
 const mine=g.log.map(r=>r.picks[0].move),before=mine.lastIndexOf(mine.at(-1),-2),guess=before<0?mine.at(-1):mine[before+1]
 const gentle=alive(g.p[0]).reduce((n,a)=>n+a.hp,0)<RULES.hp*GENTLE
 if(guess===SHIELD&&!gentle&&mine.slice(-SHIELDS).every(m=>m===SHIELD))return POWER
 return guess===POWER&&(!gentle||mine.slice(-2).every(m=>m===POWER))?QUICK:SHIELD
}
export function betaPick(g){
 const team=g.p[1].team,open=team.map((a,i)=>i).filter(i=>ready(team[i]))
 const place=open.includes(PLACES[g.round])?PLACES[g.round]:open.toSorted((a,b)=>team[b].context-team[a].context)[0]
 const pick={agent:place,move:betaMove(g)}
 return options(g.p[1]).find(o=>o.agent===pick.agent&&o.move===pick.move)
}

const COMMITS=['quick fix','rewrite everything','add more guards'] // what gives away a quick, power and shield
const name=a=>agent(a.id).name
const percent=n=>Math.round(n*100)+'%'
const agents=n=>n+(n===1?' agent':' agents')
const why=['Quick smashes Shield','Both attacks will land, and Power hits harder','Shield stops Power']
const wear='takes '+percent(RULES.wear)+' more damage for the rest of the fight. We’ve all been there.'
const cheat='Quick smashes Shield, Shield stops Power, and two attacks both land.'

// The tip for what is on screen: {id, title, text, todo, point, only}. point is the data-do of the suggested button.
// only: a guided round, so nothing else can be chosen.
// g: the player's view. chosen: their agent's place, or null. picking: the choose-an-agent screen is open.
// told: {id: when} for the tips already given. A tip is given once, and stays while its own moment lasts.
export const momentOf=(g,picking)=>g.round+(picking?'a':'b')
export function tipFor(g,state){
 const tip=nextTip(g,state)
 return tip&&{...tip,only:g.winner==null&&g.round<GUIDED}
}
function nextTip(g,{chosen=null,picking=false,told={}}={}){
 const [me,foe]=g.p,now=momentOf(g,picking),fresh=id=>!told[id]||told[id]===now
 if(g.winner!=null)return ending(g)
 const last=g.log.at(-1),up=me.team[chosen],alone=alive(me).length===1
 const guided=g.round<GUIDED,move=guided?betaMove(g):null,answer=guided?answerTo(move):null
 const room=(a,m=POWER)=>alone||a.context+fillOf(m)<RULES.blocks
 // Who to send in: the emptiest agent. In the lesson about resting, one that has fought and rested since.
 const open=me.team.map((a,i)=>i).filter(i=>ready(me.team[i])).sort((a,b)=>me.team[a].context-me.team[b].context)
 const back=last&&open.find(i=>last.active[0]!==i&&room(me.team[i],answer??QUICK)&&g.log.some(r=>r.active[0]===i))
 const best=back!=null&&(!told.rest||told.rest===g.round+'b')?back:open[0]
 const space=i=>name(me.team[i])+': '+(me.team[i].context?me.team[i].context+' of '+RULES.blocks+' blocks full.':'its context is empty.')
 const resting=me.team.find(a=>a.hp&&a.compacting),broken=foe.team.find(a=>a.hp&&a.compacting)

 if(picking){
  const step={todo:'Send in '+space(best),point:'agentin:'+best}
  if(!g.round&&chosen==null)return {id:'start',title:'Knock out all '+TEAM+' to win',text:FOE+' shipped too early, so its agents start with '+BETA_HP+' HP instead of '+RULES.hp+'.',todo:'Send in '+name(me.team[0])+' first.',point:'agentin:0'}
  if(chosen==null&&resting&&fresh('compact'))return {id:'compact',title:'Context full',text:name(resting)+' is compacting and sits out a round, then '+wear,...step}
  if(chosen==null&&resting)return {id:'back',title:name(resting)+' is compacting',text:'It sits out this round and comes back with empty context.',...step}
  if(chosen==null&&last?.fallen.some(f=>!f.side))return {id:'ko',title:'Knocked out',text:'That agent is gone for this fight. You have '+agents(alive(me).length)+' left.',...step}
  return {id:'choose',title:'Changing agents is free',text:FOE+' only finds out at the reveal.',todo:'Choose '+space(best),point:'agentin:'+best}
 }
 if(!up)return null
 const todo=guided?FOE+'’s commit says “'+COMMITS[move]+'”. '+why[answer]+', so pick '+MOVES[answer]+'.':'Guess its move, then pick the best answer.'
 const act=guided?{todo,point:'move:'+answer}:{todo}
 // Compacting comes first: it changes who can fight right now.
 if(resting&&fresh('compact'))return {id:'compact',title:'Context full',text:name(resting)+' is compacting and sits out a round, then '+wear,...act}
 // The suggested move would fill this agent up, and somebody else has room for it.
 const swap=!room(up,answer??QUICK)&&room(me.team[best],answer??QUICK)
 const change={todo:'Change to '+name(me.team[best])+'. It’s free, and '+FOE+' only finds out at the reveal.',point:'change'}
 if(swap&&fresh('context'))return {id:'context',title:'Moves fill context',text:'Those are the purple blocks. '+name(up)+' has '+up.context+' of '+RULES.blocks+' full'+(guided?', and '+MOVES[answer]+' fills '+fillOf(answer):'')+'.',...change}
 if(broken&&fresh('compact'))return {id:'compact',title:'Full context means compacting',text:name(broken)+' sits out this round, then '+wear,...act}
 const rest='An agent that sits out clears '+RULES.rest+' block a round. '
 if(!guided&&fresh('free'))return {id:'free',title:'No more leaks',text:FOE+' made its repo private. From now on its picks are secret, like everyone else’s.',...(swap?{todo:name(up)+' is nearly full, so change to '+name(me.team[best])+' first.',point:'change'}:act)}
 if(g.round>=LIMIT-3&&fresh('limit'))return {id:'limit',title:FOE+' is close to its usage limit',text:'It has to leave after round '+LIMIT+'. If you’re still standing then, you win.',...act}
 if(swap&&best===back&&fresh('rest'))return {id:'rest',title:'Resting clears context',text:rest+name(me.team[best])+' is down to '+me.team[best].context+', while '+name(up)+' has '+up.context+'.',...change,todo:'Change to '+name(me.team[best])+'. Touching grass works.'}
 if(swap)return {id:'swap',title:name(up)+' is nearly full',text:(guided?MOVES[answer]:'Any move')+' would make it compact.',...change}
 if(guided){
  if(!g.round)return {id:'secret',title:'Both sides pick in secret',text:'Then both picks are revealed together. Luckily, '+FOE+' leaks.',...act}
  if(move===SHIELD)return {id:'quick',title:why[QUICK],text:'It also hits '+percent(RULES.smash-1)+' harder than usual.',...act}
  if(move===POWER)return {id:'shield',title:'Shield stops Power and hits back',text:'Somebody has to say no in code review.',...act}
  return {id:'power',title:'Two attacks? Both land',text:'Like a merge conflict, it hurts both sides. Power just hurts about twice as much as Quick.',...act}
 }
 if(alone&&fresh('last'))return {id:'last',title:'Your last agent never compacts',text:'There is nobody left to take over the shift.',...act}
 if(fresh('context'))return {id:'context',title:'Moves fill context',text:'Those are the purple blocks. Quick fills '+fillOf(QUICK)+', Power and Shield fill '+fillOf(POWER)+'.',...act}
 if(fresh('compact'))return {id:'compact',title:'Full context means compacting',text:'That agent sits out a round, then '+wear,...act}
 if(!alone&&fresh('rest'))return {id:'rest',title:'Resting clears context',text:rest+'Touching grass works.',...act}
 if(!alone&&fresh('choose'))return {id:'choose',title:'Changing agents is free',text:FOE+' only finds out at the reveal. Press Change whenever someone needs a rest.',...act}
 return {id:'keep',title:FOE+' has '+agents(alive(foe).length)+' left',text:cheat,...act}
}
function ending({winner,ended}){
 const next={todo:'Next: a real fight. That CPU doesn’t leak, and on Rival and Boss it learns your habits.',point:'solo'}
 if(ended==='limit')return {id:'won',title:FOE+' hit its usage limit',text:'It had to leave, so you win. '+cheat+' This was practice, so it scores nothing.',...next}
 if(winner===0)return {id:'won',title:'You know the rules now',text:'Answer the move you expect, and rest agents before their context fills. This one was practice, so it scores nothing.',...next}
 return {id:'lost',title:winner===1?FOE+' won. It’s as surprised as you are':'Nobody won',text:'This was practice, so it costs nothing. '+cheat,todo:'Have another go.',point:'tutorial'}
}
