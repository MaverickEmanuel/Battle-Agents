// The fight screen: both teams' bars, choosing a move or another agent, the reveal, and playing each round.
// app.js owns the server calls. Here, side 0 is always the player. Nothing in this file decides a result.
import {agent} from '../shared/agents.js'
import {alive,damageOf,fillOf,hpOf,isLow,MOVES,options,POWER,QUICK,ready,RULES,SHIELD,smashOf,wearOf} from '../shared/fight.js'
import {leagueOf} from '../shared/league.js'
import {movesLine} from './cards.js'
import {shield} from './icons.js'
import {count,esc,mini,plural,whose} from './ui.js'

const BLOCKS=RULES.blocks
const name=id=>agent(id).name
const blocks=a=>'<span class="ctx" role="img" aria-label="'+a.context+' of '+BLOCKS+' blocks full">'+
 Array.from({length:BLOCKS},(_,i)=>'<i class="'+(a.compacting||i<a.context?'full':'')+'"></i>').join('')+'</span>'
const hpBar=a=>'<span class="bar" role="img" aria-label="'+a.hp+' of '+hpOf(a.level)+' HP"><i style="width:'+a.hp/hpOf(a.level)*100+'%"></i></span>'
const looks=(a,on)=>'fighter'+(!a.hp?' down':a.compacting?' compacting':'')+(on?' on':'')
const level=a=>'<i class="lv">Lv '+a.level+'</i>'
const percent=x=>Math.round(x*100)+'%'
// The extra damage an agent takes since it sat out.
const takes=(a,after='')=>a.hp&&a.compacted?'<span class="wear"><span>takes </span>+'+percent(wearOf(a)-1)+after+'</span>':''
// A small card, always on screen: portrait, name, HP, context, and its level or the extra damage it takes.
const teamCard=(a,on)=>'<div class="'+looks(a,on)+'">'+mini(a.id,{asleep:!a.hp||a.compacting})+'<span class="info"><b>'+name(a.id)+'</b>'
 +'<span class="hp">'+hpBar(a)+'<span class="num">'+(a.hp?a.hp+'<small>/'+hpOf(a.level)+'</small>':'KO')+'</span></span><span class="hp">'+blocks(a)+(takes(a)||level(a))+'</span></span></div>'
// The large ones are the buttons on the Change screen.
function choice(a,i,on){
 const what=!a.hp?'Knocked out':a.compacting?'Sits out this round':movesLine(a.id,a.level)
 return '<button class="'+looks(a,on)+'" data-do="agentin:'+i+'" aria-pressed="'+on+'"'+(ready(a)?'':' disabled')+'>'+mini(a.id,{asleep:!a.hp||a.compacting})+'<span class="info"><b><kbd>'+(i+1)+'</kbd> '+name(a.id)+'</b>'
  +'<span class="hp">'+hpBar(a)+a.hp+' HP</span><span class="hp">'+blocks(a)+level(a)+'</span><small>'+what+takes(a,' damage')+'</small></span></button>'
}
// The move is the big word, the same on every agent. The agent's own name for it stands below, with what it does.
// The cost is drawn as the blocks a move fills. A move that fills the last one says so.
function moveButton(a,m,{off,alone}){
 const fill=fillOf(m),full=a&&a.context+fill>=BLOCKS&&!alone,hit=a?damageOf(a.id,m,a.level):0
 const cost=full?'<span class="cost full">Sits out next</span>':'<span class="cost" role="img" aria-label="Fills '+plural(fill,'block')+'">'+'<i></i>'.repeat(fill)+'</span>'
 const does=m===QUICK?'Smashes Shield'+(a?' for '+smashOf(a.id,a.level):''):m===POWER?'Beats Quick, stopped by Shield':'Stops Power'+(a?', hits back for '+hit:'')
 return '<button class="pick'+(m===POWER?' gold':'')+'" data-do="move:'+m+'"'+(off?' disabled':'')+'><span class="line"><kbd>'+'QWE'[m]+'</kbd> '+MOVES[m]+(a&&m!==SHIELD?' '+hit:'')+cost+'</span><small>'+(a?'<i>'+agent(a.id).moves[m].name+'.</i> ':'')+does+'.</small></button>'
}
// Why a hit was harder than the button said.
const worn=(hit,id,side)=>hit?.wear?' '+(side?'Their ':'Your ')+name(id)+' takes +'+percent(hit.wear)+' because it sat out.':''
export function describe({picks,events}){
 const [a,b]=picks.map(k=>k.move),late=picks[0].auto?'You ran out of time, so a random move was played. ':''
 if(!events.length)return late+'Two Shields. Nothing happens.'
 const why=events.map(e=>worn(e,picks[1-e.side].id,1-e.side)+worn(e.counter,e.source,e.side)).join('')
 const block=events.find(e=>e.shield)
 if(block)return late+(block.side?'Your Shield stops '+whose(name(block.source))+' Power':whose(name(block.shield))+' Shield stops your Power')+' and hits back for '+block.counter.dmg+'.'+why
 // Two attacks both land, so the only thing left is a quick into a shield.
 if(events.length>1)return late+(a===b?'Clash! ':'')+'Both attacks land: you deal '+events.find(e=>!e.side).dmg+' and take '+events.find(e=>e.side).dmg+'.'+why
 const [e]=events
 return late+(e.side?'Their ':'Your ')+MOVES[e.move]+' smashes '+(e.side?'your ':'their ')+MOVES[SHIELD]+' for '+e.dmg+'.'+why
}
// The clock of a fight between two players: how long this player has, or after their pick the other one.
export const clockOf=({mine,p:[,{name}]},seconds)=>(mine?'<b>'+esc(name)+'</b> has ':'')+plural(seconds,'second')+' to pick'
// Who guessed right. Nobody did if both attacks landed, or if both raised a shield.
const wonBy=({events})=>events.length!==1?null:events[0].shield?1-events[0].side:events[0].side

// root: the Arena page. arena, vfx: its pictures. play(effect): a sound. sounds(ev,answerType): an attack's sounds.
export function createFight(root,{arena,vfx,play,sounds}){
 const $=s=>root.querySelector(s)
 // view: the state being shown. It falls behind the real one while a round plays. playing: that round.
 let view=null,chosen=null,picking=null,playing=null,code=null
 const shown=[null,null]
 const team=s=>view.p[s].team
 const mayPick=()=>!!view&&!playing&&view.winner==null&&!view.mine

 const tally=s=>MOVES.map((m,i)=>m+' '+view.log.filter(r=>r.picks[s].move===i).length).join(' · ')
 // From the second round on, what they have picked so far stands beside their name: the best clue to what comes next.
 // Their next agent is as secret as their move, so none is marked before the reveal.
 function teams(){
  $('#teams').innerHTML=view.p.map((p,s)=>'<div class="side"><h2><b>'+(s?esc(p.name):'You')+'</b>'+(s&&view.log.length?'<span>'+tally(1)+'</span>':p.trophies==null?'':'<span>'+shield(leagueOf(p.trophies).id)+count(p.trophies)+' trophies</span>')+'</h2><div class="team">'
   +p.team.map((a,i)=>teamCard(a,!!a.hp&&!a.compacting&&(s?playing&&shown[1]===a.id:chosen===i))).join('')+'</div></div>').join('')
 }
 // The last agents shown stay on the field. The player's own changes as they choose.
 function stand({guards=[false,false],drop=-1}={}){
  if(chosen!=null)shown[0]=team(0)[chosen].id
  for(const s of [0,1]){
   const up=team(s).find(a=>a.id===shown[s])
   if(!up?.hp||up.compacting)shown[s]=(team(s).find(ready)||team(s).find(a=>a.hp)||up||team(s)[0]).id
  }
  place(guards,drop)
 }
 // A page that opens on a result: whoever was in last is there again.
 function lie(){
  for(const s of [0,1])shown[s]??=team(s)[0].id
  place([false,false])
  for(const s of [0,1])if(!team(s).find(a=>a.id===shown[s]).hp)arena.knockOut(s,{lying:true})
 }
 function place(guards,drop=-1){
  arena.set(shown,guards,{drop})
  for(const s of [0,1])arena.bench(s,team(s).filter(a=>a.hp&&a.id!==shown[s]))
  vfx.setMatchup(...shown.map(id=>agent(id).type))
 }
 function controls(){
  const a=team(0)[chosen],off=!mayPick()||!!picking||!a,alone=alive(view.p[0]).length===1
  const only=options(view.p[0]).every(o=>o.agent===chosen),change=alone?'Nobody left to send in':only?'Nobody else is ready':'Free, and hidden until the reveal'
  return [QUICK,POWER,SHIELD].map(m=>moveButton(a,m,{off,alone})).join('')
   +'<button class="pick change" data-do="change"'+(off||only?' disabled':'')+'><span class="line"><kbd>C</kbd> Change</span><small>'+change+'</small></button>'
 }
 function picker(){
  const el=$('#picker'),open=!!picking&&mayPick()
  el.hidden=!open
  el.innerHTML=open?'<b>'+picking+'</b><div class="team">'+team(0).map((a,i)=>choice(a,i,chosen===i&&!!a.hp)).join('')+'</div>'+(chosen!=null?'<button data-do="keep">Keep '+name(team(0)[chosen].id)+' <kbd>Esc</kbd></button>':''):''
 }
 const card=(who,pick)=>'<span class="m'+(pick?.move??'')+'"><small>'+who+'</small>'+(pick?MOVES[pick.move]:'?')+'</span>'
 // Before the reveal, the other side only ever shows a question mark.
 function hidden(){
  const el=$('#reveal'),foe=esc(view.p[1].name)
  el.hidden=view.winner!=null
  el.innerHTML=(view.mine?card('You',view.mine):'')+'<span class="hidden-pick'+(view.locked[1]?' in':'')+'"><small>'+foe+'</small>'+(view.locked[1]?'?':'…')+'</span>'
 }
 function say(text){if($('#turn').textContent!==text)$('#turn').textContent=text}
 function prompt(){
  if(view.winner!=null)return
  const foe=view.p[1].name
  say('Round '+(view.round+1)+'. '+(view.mine?name(view.mine.id)+' is locked in with '+MOVES[view.mine.move]+'. Waiting for '+foe+'.'
   :(view.locked[1]?foe+' has picked. ':'')+(picking?'Choose your agent.':name(team(0)[chosen].id)+' is up: choose a move.')))
 }
 // Shows a state with nothing moving. A new round works out who can fight.
 function show(g){
  const opened=code!==g.code,fresh=!view||opened||g.round!==view.round
  if(opened){
   // A new fight, or one that was going when the page was refreshed: whoever was in stays in.
   code=g.code;chosen=g.up[0];arena.release()
   g.up.forEach((i,s)=>{shown[s]=g.p[s].team[i]?.id??null})
  }
  view=structuredClone(g)
  if(g.mine)chosen=g.mine.agent
  if(fresh&&g.winner==null){
   const last=team(0)[chosen]
   if(!last||!ready(last))chosen=null
   const open=team(0).map((a,i)=>i).filter(i=>ready(team(0)[i]))
   if(open.length===1)chosen=open[0]
   picking=chosen!=null?null:!last?'Choose who starts':name(last.id)+(last.hp?' sits out this round. Who steps in?':' is knocked out. Who steps in?')
  }
  if(g.winner==null)stand()
  else if(opened)lie()
  draw()
 }
 // stand() decides who is on the field, so it comes before the bars that highlight them.
 function draw(){
  teams();picker();hidden();prompt()
 }
 // Plays one round from the log. The numbers move when the hits land; show() then sets the exact state.
 async function round(r,{alive:still=()=>true}={}){
  const mine=code
  playing=r;picking=null
  const ok=()=>still()&&mine===code,wait=ms=>new Promise(done=>setTimeout(done,ms))
  try{
   $('#controls').querySelectorAll('[data-do^="move:"],[data-do="change"]').forEach(b=>{b.disabled=true})
   picker()
   const ids=r.picks.map(k=>k.id),guards=r.picks.map(k=>k.move===SHIELD),came=[0,1].filter(s=>shown[s]&&shown[s]!==ids[s])
   shown[0]=ids[0];shown[1]=ids[1]
   view.up=r.active;chosen=r.active[0]
   place(guards,came.includes(1)?1:came.length?0:-1)
   teams()
   say('Reveal!')
   $('#reveal').innerHTML=r.picks.map((k,s)=>card(s?esc(view.p[1].name):'You',k)).join('')
   $('#reveal').hidden=false
   if(came.length)play('swap')
   if(guards.includes(true))play('raise')
   await wait(1000)
   if(!ok())return
   say(describe(r))
   const hurt=(s,n)=>{
    const a=team(s)[r.active[s]],was=a.hp,low=isLow(a)
    a.hp=Math.max(0,was-n)
    if(was&&!a.hp)play('ko',{delay:.14})
    else if(!s&&!low&&isLow(a))play('low',{delay:.42})
    teams()
   }
   // If both attack and someone is knocked out, that hit plays first, and the fallen agent makes a last stand.
   const fatal=e=>team(1-e.side)[r.active[1-e.side]].hp<=e.dmg
   for(const e of r.events.length>1&&!fatal(r.events[0])&&fatal(r.events[1])?r.events.toReversed():r.events){
    if(!team(e.side)[r.active[e.side]].hp){
     $('#stand').className=e.side?'right':''
     $('#stand').hidden=false
     await arena.stagger(e.side,900)
     if(!ok())return
     $('#stand').hidden=true
    }
    // A shield that lost drops before the hit arrives.
    if(!e.shield)arena.set(ids,[false,false])
    let landed=!e.dmg,answered=!e.counter
    const land=()=>{landed=true;vfx.impact(e.side,e);hurt(1-e.side,e.dmg)}
    const back=()=>{answered=true;vfx.impact(1-e.side,e.counter);hurt(e.side,e.counter.dmg)}
    const s=sounds(e,agent(ids[1-e.side]).type)
    try{
     await arena.play(e.side,e,{...s,
      hit(last){if(last){if(e.shield)vfx.impact(e.side,{blocked:true});else land()}s.hit(last)},
      counter(){back();s.counter()}})
    }catch(error){console.warn('Could not play the attack.',error)}
    if(!ok())return
    // Whatever happens to the picture, the numbers must be right.
    if(!landed)land()
    if(!answered)back()
   }
   if(r.fallen.length)await Promise.all(r.fallen.map(f=>arena.knockOut(f.side)))
   await wait(r.events.length?450:900)
  }finally{playing=null;$('#stand').hidden=true}
 }
 function select(i){
  if(!mayPick()||!team(0)[i]||!ready(team(0)[i]))return
  const same=chosen===i
  chosen=i;picking=null
  stand({drop:same?-1:0});draw()
  return true
 }
 function change(){
  if(!mayPick()||picking||options(view.p[0]).every(o=>o.agent===chosen))return
  picking='Change agent';draw()
  return true
 }
 function keep(){
  if(!picking||chosen==null)return
  picking=null;draw()
  return true
 }
 function history(){
  if(!view?.log.length)return ''
  const cell=(r,s)=>'<td class="m'+r.picks[s].move+(wonBy(r)===s?' won':'')+'">'+name(r.picks[s].id)+' <b>'+MOVES[r.picks[s].move]+'</b></td>'
  return '<div class="row title"><h2>Past rounds</h2></div><div class="log-box"><table><thead><tr><th>#</th><th>You<small>'+tally(0)+'</small></th><th>'+esc(view.p[1].name)+'<small>'+tally(1)+'</small></th><th>Result</th></tr></thead><tbody>'
   +view.log.toReversed().map(r=>'<tr><td>'+r.round+'</td>'+cell(r,0)+cell(r,1)+'<td>'+describe(r)+'</td></tr>').join('')+'</tbody></table></div>'
 }
 return {
  show,round,select,change,keep,controls,history,
  // The pick for a move button, or null if it can't be made now.
  pick:move=>mayPick()&&!picking&&chosen!=null&&options(view.p[0]).some(o=>o.agent===chosen&&o.move===move)?{agent:chosen,move}:null,
  get picking(){return picking},
  get chosen(){return chosen},
  get playing(){return !!playing},
  // Two Shields make a round without one.
  get attacking(){return !!playing?.events.length},
  // Back in the lobby: forget the last fight.
  clear(){view=null;code=null;chosen=null;picking=null;$('#picker').hidden=$('#reveal').hidden=$('#stand').hidden=true}
 }
}
