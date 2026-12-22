import {practice} from './practice.js'
const practiceMode=typeof OFFLINE_BUILD!=='undefined'&&OFFLINE_BUILD
import {createAudio} from './audio/audio.js'
const music=createAudio()
import {cue,quiet,bindVolume,SOUNDS} from './audio/cues.js'
bindVolume(value=>{music.volume=value})
import {agents,agent,FAMILIES,STARTERS} from '../shared/agents.js'
import {achievements,elementsLeft,hasAgent,owned,TOOLS,unlockFor} from '../shared/achievements.js'
import {mini} from './art/minis.js'
import {createArena} from './art/arena.js'
import {draw} from './art/field.js'
import {createVfx} from './fx/vfx.js'
import {BONUS,TYPES,typeMatchup,getMatchupHints} from '../shared/matchups.js'
import {damage,guardOf,PASSIVES} from '../shared/turns.js'
import {pickSoloOpponent} from '../shared/cpu.js'
const $=s=>document.querySelector(s), dialog=$('dialog')
const icons={
board:'M3 2h18v8h-3v3h-4v4h4v4H6v-4h4v-4H6v-3H3zM5 4v4h2V4zm12 0v4h2V4z',
solo:'M2 2h5l10 11 3-3 2 2-4 4 4 4-2 2-4-4-4 4-2-2 3-3L2 7z',
create:'M10 2h4v8h8v4h-8v8h-4v-8H2v-4h8z',
join:'M13 2h9v20h-9v-3h6V5h-6zM8 5l8 7-8 7v-5H1v-4h7z',
sound:'M1 9h5l7-6v18l-7-6H1zm15-2h3v10h-3zm5-3h2v16h-2z',
track:'M2 3h20v18H2zm3 3v2l4 4-4 4v2h2l6-6-6-6zm8 10v2h6v-2z'}
const icon=k=>icons[k]?'<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="'+icons[k]+'"/></svg>':''
const btn=(act,label,cls='')=>'<button class="'+cls+'" data-do="'+act+'">'+icon(act)+label+'</button>'
let musicStarted=false,state,selected=STARTERS[0],busy=false,sound=localStorage.getItem('mute')!=='1',timer,offline=false
let difficulty=localStorage.getItem('leagueDiff')||'rival',cpuPick='auto'
if(!['spar','rival','boss'].includes(difficulty))difficulty='rival'
draw($('canvas'))
const vfx=createVfx($('.scene'))
const arena=createArena($('.scene'),$('canvas'))
$('#board').innerHTML=icon('board')+'Leaderboard'
const has=(me,id)=>practiceMode||hasAgent(me,id)
const roster=me=>practiceMode?agents.map(a=>a.id):owned(me)
const tag=id=>{const f=agent(id).family;return '<span class="family '+f+'">'+FAMILIES[f].name+'</span>'}
const amount=(n,unit)=>unit!=='tokens'?String(n):n>=1e9?+(n/1e9).toFixed(2)+'B':n>=1e6?+(n/1e6).toFixed(1)+'M':n>=1e3?Math.round(n/1e3)+'K':String(n)
const titleOf=t=>{const a=achievements.find(x=>x.id===t);return a?' <i class="earned-title">'+a.name+'</i>':''}
function progress(me,a){
 const done=!!me.earned[a.id],value=done?a.goal:Math.min(a.goal,a.value(me.progress))
 return {done,part:value/a.goal,text:amount(value,a.unit)+' / '+amount(a.goal,a.unit)}
}
const bar=(part,label)=>'<span class="bar" role="img" aria-label="'+label+'"><i style="width:'+Math.floor(part*100)+'%"></i></span>'
function play(...args){if(sound)cue(...args)}
function invite(g){return state.url+'/?room='+g.code}
function toast(msg){
 const el=$('output');el.textContent=msg;el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,3200)
}
function modal(title,html){
 $('#content').innerHTML='<h3>'+title+'</h3>'+html
 dialog.showModal()
}
const nextCpu=(id,streak=0)=>cpuPick==='auto'?pickSoloOpponent(id,{streak}):cpuPick
function eventBadges(ev){
 if(!ev)return ''
 let html=''
 if(ev.counter)html+='<span class="tag counter">HIT BACK '+ev.counter.dmg+'</span>'+(ev.counter.heal?'<span class="tag heal">+'+ev.counter.heal+' HP</span>':'')
 if(ev.eff==='super')html+='<span class="tag super">SUPER</span>'
 if(ev.eff==='resist')html+='<span class="tag resist">RESIST</span>'
 if(ev.blocked>0)html+='<span class="tag block">BLOCKED '+ev.blocked+'</span>'
 return html
}
function renderCards(me,g,current,foeAgent){
 $('#cards').innerHTML=agents.map(x=>{
 const locked=!has(me,x.id),goal=locked&&unlockFor(x.id),p=goal&&progress(me,goal)
 const rel=typeMatchup(x.type,foeAgent.type).label
 const badge=locked?bar(p.part,p.text)+'<span class="need">'+(goal.unit?amount(goal.goal,goal.unit)+' tokens':goal.id.endsWith('days')?'7 days used':'Win the Gauntlet')+'</span>'
  :g?'':'<span class="rating '+rel+'">'+(rel==='normal'?'Neutral':BONUS[rel]+' damage')+'</span>'
 return '<button data-do="card:'+x.id+'" style="--tint:'+FAMILIES[x.family].tint+'" class="card '+(locked?'locked':x.id===current?'selected':'')+'">'+mini(x.id,{asleep:locked})+'<b>'+x.name+'</b>'+tag(x.id)+'<small>'+x.type+(locked?'':' · SPD '+x.speed)+'</small>'+badge+'</button>'
 }).join('')
}
function render(drop=-1){
 const {me,game:g}=state
 const mine=roster(me)
 $('#user').textContent=me.name+' · '+me.score+(me.streak>1?' · 🔥'+me.streak:'')
 $('#music').textContent='♫ Music '+(music.musicOn?'on':'off')
 music.setBattleMode(!!g&&g.p.length===2&&g.winner==null)
 $('#sound').innerHTML=icon('sound')+'Sound '+(sound?'on':'off')
 $('#count').textContent=mine.length+' / '+agents.length
 const a=g?g.p[g.i]:{a:selected,hp:100,guard:0}
 const b=g?.p[1-g.i]||{a:nextCpu(a.a,me.streak),hp:100,guard:0,name:g?'Waiting':'CPU · '+difficulty.toUpperCase()}
 const myAgent=agent(a.a),foeAgent=agent(b.a)
 vfx.setMatchup(myAgent.type,foeAgent.type)
 const mu=typeMatchup(myAgent.type,foeAgent.type)
 const muText=mu.label==='super'?myAgent.type+' > '+foeAgent.type+' ('+BONUS.super+')'
  :mu.label==='resist'?myAgent.type+' < '+foeAgent.type+' ('+BONUS.resist+')'
  :myAgent.type+' vs '+foeAgent.type+' · Even'
 const muCls=mu.label==='super'?' adv':mu.label==='resist'?' dis':''
 $('#scout').textContent=g?.p.length===1?'Waiting for opponent':myAgent.type+' vs '+foeAgent.type+' · '+(mu.label==='super'?'Advantage '+BONUS.super:mu.label==='resist'?'Resisted '+BONUS.resist:'Neutral')
 renderCards(me,g,a.a,foeAgent)
 const done=g?.winner!=null
 const activeBattle=!!g&&g.p.length===2&&!done
 const myTurn=activeBattle&&g.turn===g.i
 const foeLabel=g?(g.solo?'CPU · '+(g.difficulty||difficulty).toUpperCase():b.name):b.name
 
 $('#stage').innerHTML='<div class="matchup-pill'+muCls+'">'+muText+'</div>'+[a,b].map((p,i)=>{
 const side=i?' right':''
 const isActive=activeBattle&&((i===0&&myTurn)||(i===1&&!myTurn))
 const shield=p.guard?'<span class="tag counter">🛡 '+p.guard+'</span>':''
 return '<div class="hud'+side+(isActive?' active-turn':'')+'"><div><b>'+agent(p.a).name+'</b>'+shield+'</div><div class="who">'+tag(p.a)+'<span>'+(i?foeLabel+(p.title?titleOf(p.title):''):'YOU')+'</span></div><div>HP <meter min="0" max="100" low="50" high="75" optimum="100" value="'+p.hp+'"></meter>'+p.hp+'/100</div></div>'
 }).join('')+(done?'<div class=result>'+(g.winner===2?'Draw':g.winner===g.i?'Victory! +'+(g.solo?10:30)+(me.streak>1?' · 🔥'+me.streak:'') :'Defeat')+'</div>':activeBattle?'':'<div class=vs>VS</div>')
 arena.set([a.a,b.a],[a.guard,b.guard],{drop})
 const openCount=state.openRooms?.length||0
 let buttons=btn('solo','Solo Battle','gold')+btn('create','Create Room')+btn('join','Join Room'+(openCount?' ('+openCount+')':''))
 if(practiceMode)buttons=btn('solo','Solo Battle','gold')+btn('details','Wi-Fi setup')
 if(g){
 const leave=(myTurn&&!a.switched?btn('swap','Switch agent','swap'):'')+btn('leave',done?'Back to arena':g.p.length===1?'Cancel':'Forfeit',done?'gold':'exit')
 if(done)buttons=(g.solo?btn('rematch',cpuPick==='auto'?'Next Challenger':'Rematch','gold'):'')+leave
 else if(g.p.length===1)buttons='<span class=invite>Same Wi-Fi · Room <b>'+g.code+'</b><br><code>'+invite(g)+'</code></span>'+btn('copy','Copy invite','gold')+leave
 else if(!myTurn)buttons='<span class="turn-wait">'+foeLabel+' is choosing a move…</span>'+leave
 else buttons=myAgent.moves.map((m,j)=>{
  const up=j===2&&a.guard
  const effHint=mu.label==='super'?' · SUPER ▲':mu.label==='resist'?' · RESIST ▼':''
  return '<button data-do="move'+j+'" class="move '+(j===0?'gold':'')+'" '+(a.cd[j]||up?'disabled':'')+'><span><span class="kbd">'+(j+1)+'</span>'+m.name+'</span><small>'+(up?'Shield is up':a.cd[j]?a.cd[j]+(a.cd[j]>1?' turns':' turn')+' left':j===2?'Block '+guardOf(a.a)+' · Hit back '+m.d:damage(a,b,j).dmg+' DMG'+effHint)+'</small></button>'
 }).join('')+(a.fork!=null?btn('move3','Fork / '+agent(a.fork).moves[1].name+'<small>'+damage(a,b,3).dmg+' DMG · This turn only</small>','move fork'):'')+leave
 }
 const banner=$('#turn')
 banner.hidden=!activeBattle
 if(activeBattle){
  banner.className=myTurn?'mine':'theirs'
  banner.textContent='Turn '+(g.round+1)+' / '+(myTurn?'Your turn':'Opponent turn')+' / '+(myTurn?myAgent.name:foeAgent.name)
  highlight(myTurn?0:1)
 }
 $('#controls').innerHTML=buttons
 $('#arena-opts')?.remove()
 if(!g){
  const opts=document.createElement('div');opts.id='arena-opts';opts.className='arena-opts'
  opts.innerHTML='<label>AI <select id="diff-sel"><option value="spar">Spar</option><option value="rival">Rival</option><option value="boss">Boss</option></select></label>'
   +'<label>Opponent <select id="cpu-sel"><option value="auto">Gauntlet Ladder</option>'+agents.map(x=>'<option value="'+x.id+'">'+x.name+' ('+x.type+' · SPD '+x.speed+')</option>').join('')+'</select></label>'
   +(me.streak?'<span class="streak-pill">🔥 Streak '+me.streak+(me.bestStreak>me.streak?' · Best '+me.bestStreak:'')+'</span>':'')
   +'<span class="hint">Alternating turns · Higher SPD opens · Keys 1-3</span>'
  $('section').append(opts)
  $('#diff-sel').value=difficulty
  $('#cpu-sel').value=cpuPick
  $('#diff-sel').onchange=e=>{difficulty=e.target.value;localStorage.setItem('leagueDiff',difficulty);render()}
  $('#cpu-sel').onchange=e=>{cpuPick=e.target.value;render()}
 }
 $('#log')?.remove()
 if(g?.log?.length){
  const log=document.createElement('div');log.id='log'
  const recent=g.log.slice(-2).reverse()
  log.innerHTML=recent.map(ev=>{
   const actor=ev.side===g.i?'You':foeLabel
   return '<div><b>Turn '+ev.round+'</b> · '+actor+' '+(ev.move===2?'raised':'used')+' <b>'+ev.moveName+'</b> '+(ev.move===2?'<span class="tag counter">SHIELD '+ev.guard+'</span>':'('+ev.dmg+' dmg)')+eventBadges(ev)+'</div>'
  }).join('')
  $('section').append(log)
 }
 renderProgress()
}
function highlight(side){
 document.querySelectorAll('.hud').forEach((el,i)=>el.classList.toggle('active',i===side))
}
function changeHp(side,by){
 const meter=document.querySelectorAll('#stage meter')[side]
 if(!meter)return
 meter.value=Math.max(0,Math.min(100,meter.value+by))
 meter.nextSibling.textContent=meter.value+'/100'
}
async function animateMove(g,ev){
 const side=+(ev.side!==g.i),far=1-side,answer=agent(state.game.p[1-ev.side].a)
 const banner=$('#turn')
 banner.hidden=false
 banner.className=side?'theirs':'mine'
 banner.textContent='Turn '+ev.round+' / '+(side?'Opponent':'You')+' / '+ev.moveName
 highlight(side)
 document.querySelectorAll('.move,.swap').forEach(el=>el.disabled=true)
 let landed=false,answered=false
 const land=()=>{landed=true;vfx.impact(side,ev);changeHp(far,-ev.dmg)}
 const hitBack=()=>{answered=true;vfx.impact(far,{dmg:ev.counter.dmg,heal:ev.counter.heal,eff:'normal'});changeHp(side,-ev.counter.dmg);changeHp(far,ev.counter.heal)}
 const thud=()=>{if(sound)music.hit({eff:ev.eff})}
 try{
  await arena.play(side,ev,{
   raise:()=>play(8),
   launch:()=>play(SOUNDS[ev.type],ev.move===1),
   hit(last){
    if(last)land()
    if(ev.shield)play(8);else thud()
   },
   answer:()=>play(SOUNDS[answer.type]),
   counter(){hitBack();thud()}
  })
 }catch(error){console.warn('Could not play the attack.',error)}
 // Whatever happens to the picture, the numbers must be right.
 if(ev.move!==2&&!landed)land()
 if(ev.counter&&!answered)hitBack()
}
const soloPayload=()=>({a:selected,difficulty,cpu:nextCpu(selected,state.me.streak)})
// Tells the player about new achievements once, including any earned while the page was closed.
const news=[]
function noticeEarned(me){
 let seen
 try{seen=JSON.parse(localStorage.getItem('seenAchievements'))}catch{/* unreadable: treat as none */}
 seen=Array.isArray(seen)?seen:[]
 const fresh=achievements.filter(a=>me.earned[a.id]&&!seen.includes(a.id))
 if(!fresh.length)return
 news.push(...fresh)
 localStorage.setItem('seenAchievements',JSON.stringify([...seen,...fresh.map(a=>a.id)]))
}
function showNews(){
 const g=state?.game
 if(!news.length||dialog.open||busy||(g&&g.p.length===2&&g.winner==null))return
 const items=news.splice(0),won=items.filter(a=>a.agent)
 play(12);vfx.playUnlock()
 modal(won.length?(won.length>1?won.length+' new agents!':'New agent!'):'Achievement earned!',
  won.map(a=>'<div class="unlocked">'+mini(a.agent)+'<b>'+agent(a.agent).name+'</b>'+tag(a.agent)+'<small>'+a.name+'</small></div>').join('')
  +(items.length>won.length?'<p>'+items.filter(a=>!a.agent).map(a=>'<b>'+a.name+'</b> · '+a.rule).join('<br>')+'</p><p>Wear it as a title from your player badge.</p>':'')+btn('ok','Nice','gold'))
}
function renderProgress(){
 const {me}=state,items=achievements.map(a=>({a,...progress(me,a)}))
 const tile=({a,done,part,text})=>'<div class="tile'+(done?' done':'')+'">'+(a.agent?mini(a.agent,{asleep:!done}):'')+'<div><b>'+a.name+'</b><p>'+a.rule+'</p>'+(a.agent?'<p class="reward">Unlocks '+agent(a.agent).name+'</p>':'')
  +(a.id.endsWith('gauntlet')&&!done?'<p class="left">Still to beat: '+(elementsLeft(me.progress.gauntlet[a.family]).join(', ')||'none, send one prompt')+'</p>':'')+bar(part,text)+'<small>'+(done?'Earned ✓':text)+'</small></div></div>'
 const group=(name,list)=>'<h2>'+name+' <span>'+list.filter(x=>x.done).length+' / '+list.length+'</span></h2><div class="tiles">'+list.map(tile).join('')+'</div>'
 const next=items.filter(x=>!x.done).sort((x,y)=>y.part-x.part).slice(0,3)
 const html='<div class="row title"><h1>Progress</h1><span class="pill">'+items.filter(x=>x.done).length+' / '+items.length+' achievements</span><span class="pill">'+me.count+' prompts</span></div>'
  +(practiceMode?'<p class="note">Solo practice doesn\'t track anything, and all 18 agents are unlocked. Start the game with Play.command to earn them.</p>'
  :'<div class="tools">'+TOOLS.map(t=>{const x=me.progress.tools[t];return '<div class="tool" style="--tint:'+FAMILIES[t].tint+'"><b>'+FAMILIES[t].tool+'</b><strong>'+amount(x.tokens,'tokens')+' tokens</strong><small>'+x.prompts+' prompts · '+x.days.length+(x.days.length===1?' day':' days')+' used</small></div>'}).join('')+'</div>')
  +(next.length&&!practiceMode?group('Next up',next):'')
  +TOOLS.map(t=>group(FAMILIES[t].name,items.filter(x=>x.a.family===t))).join('')
  +[['tokens','All tools'],['habits','Habits'],['battles','Battles']].map(([k,n])=>group(n,items.filter(x=>x.a.track===k))).join('')
  +(practiceMode?'':'<div class="note"><p><b>What is counted:</b> prompts, tokens (cache reads included) and the days you used each tool, from when this version first ran. Prompt text is never saved or sent.</p>'
  +(state.local?'<p>Tracking runs with the game, and catches up on what you did while it was closed.</p>':'<p>To count your own tools, run this in your own Battle Agents folder while you play:</p><p><code>node server/track.js '+location.origin+' '+me.tracker+'</code></p><p>It sends the host prompt counts, token counts and the days you used each tool. Keep this pairing key private.</p>')+'</div>')
 const page=$('#progress')
 if(page.shown!==html){page.innerHTML=html;page.shown=html}
}
function show(view){
 $('#arena-view').hidden=view!=='arena'
 $('#progress').hidden=view!=='progress'
 for(const k of ['arena','progress'])$('[data-do="view:'+k+'"]').setAttribute('aria-pressed',k===view)
 arena.layout()
}
async function call(act='state',data={}){
 if(busy){if(act!=='state')setTimeout(()=>call(act,data),120);return}
 busy=true
 try{
 const r=practiceMode?null:await fetch('/api',{signal:AbortSignal.timeout(5000),method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({act,...data})})
 const v=practiceMode?practice({act,...data}):await r.json()
 if(v.error)throw Error(v.error)
 if(offline){offline=false;toast('Connected')}
 if(JSON.stringify(v)!==JSON.stringify(state)||act!=='state'){
 const g=v.game
 if(g&&state?.game?.code===g.code&&g.log){
  for(const ev of g.log.slice(state.game.round))await animateMove(g,ev)
 }
 if(g&&g.winner!=null&&state?.game?.winner==null){
  play(g.winner===2?8:g.winner===g.i?9:10,false,0)
  const winSide=g.winner===2?2:g.winner===g.i?0:1
  setTimeout(()=>vfx.playVictory(winSide),80)
 }
 if(g&&!g.solo&&g.p.length===2&&state?.game?.p.length!==2)play(11)
 noticeEarned(v.me)
 const room=new URLSearchParams(location.search).get('room')
 if(!state&&!g&&/^[0-9a-f]{6}$/i.test(room)){
 modal('Join room '+room,'<p>Choose your fighter</p><input type=hidden value="'+room+'">'+roster(v.me).map((id,i)=>btn('pick:'+id,mini(id)+'<span>'+agent(id).name+'</span>','swap-choice'+(i?'':' gold'))).join('')+'<p class=error></p>')
 history.replaceState(null,'','/')
 }
 const changed=g&&state?.game?.code===g.code?g.p.findIndex((p,i)=>state.game.p[i]&&p.a!==state.game.p[i].a):-1
 if(act==='switch')selected=g.p[g.i].a
 const side=changed===g?.i?0:1
 state=v;render(changed>=0?side:-1)
 if(changed>=0){
  play(11)
  toast((side?'Opponent switched to ':'Switched to ')+agent(g.p[changed].a).name)
 }
 }
 if(act!=='state')dialog.close()
 }catch(e){if(act==='state'){offline=true;toast('Reconnecting… Check that Play.command is running.')}else if(dialog.open&&$('#content p.error'))$('#content p.error').textContent=e.message;else toast(e.message)}
 finally{busy=false}
 showNews()
}
document.addEventListener('click',e=>{
 const k=e.target.closest('button')?.dataset.do
 if(!state||!k||busy&&k.startsWith("move"))return
 const {me,board,game:g}=state
 if(k==='music'){music.toggleMusic();render()}
 else if(music.musicOn&&!musicStarted)music.startMusic()
 musicStarted=true
 if(k==='sound'){sound=!sound;localStorage.setItem('mute',sound?'0':'1');quiet();render()}
 play(13)
 if(k==='copy'){
 const fallback=()=>modal('Share on Wi-Fi','<p>Send this link to your opponent.</p><input readonly value="'+invite(g)+'">')
 if(navigator.clipboard)navigator.clipboard.writeText(invite(g)).then(()=>toast('Invite copied'),fallback)
 else fallback()
 }
 if(k.startsWith('view:'))show(k.slice(5))
 if(k.startsWith('pick:'))call('join',{code:$('#content input').value.toUpperCase(),a:k.slice(5)})
 if(k.startsWith('quickjoin:'))call('join',{code:k.slice(10),a:selected})
 if(k==='types')modal('Element guide','<p>Quick and power attacks do '+BONUS.super+' against an element you beat and '+BONUS.resist+' against one that beats you. Each element also has its own strength.</p><div class="guide">'+TYPES.map(t=>{
 const h=getMatchupHints(t)
 return '<div><b>'+t+'</b><p>'+PASSIVES[t].text+'</p><small>Beats '+h.strong.join(' and ')+'</small></div>'
 }).join('')+'</div><p>Raise a shield and it stays up until something hits it. It blocks part of that hit, then hits back. Block a power attack and you can Fork it on your next turn.</p>')
 if(practiceMode&&k==='board')return modal('Practice record','<p>'+me.wins+' wins · '+me.score+' points this session</p>')
 if(k==='board')modal('Leaderboard','<p>Solo +10 · Wi-Fi +30 · This host'+(me.bestStreak?' · Best streak 🔥'+me.bestStreak:'')+'</p><ol>'+board.map(x=>'<li>'+x.name+titleOf(x.title)+'<span>'+x.wins+' wins · '+x.score+' pts</span></li>').join('')+'</ol>')
 if(k==='profile')modal('Player name','<input aria-label="Player name" maxlength=16 value="'+me.name+'">'+(Object.keys(me.earned).length?'<label class="pick-title">Title <select id="title-sel"><option value="">None</option>'+achievements.filter(a=>me.earned[a.id]).map(a=>'<option value="'+a.id+'"'+(a.id===me.title?' selected':'')+'>'+a.name+'</option>').join('')+'</select></label>':'')+btn('save','Save','gold')+'<p class=error></p>')
 if(k==='save')call('name',{name:$('#content input').value.trim(),title:$('#title-sel')?.value||''})
 if(practiceMode&&k==='details')return modal('Solo practice','<p>All 18 agents are available here. For Wi-Fi duels, achievements and saved scores, open Play.command in the Battle Agents folder.</p>')
 if(k==='join'){
  const open=state.openRooms||[]
  const openHtml=open.length?'<div class="open-rooms"><p><b>Open Wi-Fi rooms</b></p>'+open.map(r=>btn('quickjoin:'+r.code,r.host+titleOf(r.title)+' · '+agent(r.agent).name+' · '+BONUS[typeMatchup(agent(selected).type,agent(r.agent).type).label],'gold')).join('')+'</div>':''
  modal('Join a room',openHtml+'<input maxlength=6 placeholder="Room code" aria-label="Room code">'+btn('connect','Join duel',open.length?'':'gold')+'<p class=error></p>')
 }
 if(k==='connect')call('join',{code:$('#content input').value.trim().toUpperCase(),a:selected})
 if(k==='swap'){
  const foe=agent(g.p[1-g.i].a)
  const choices=roster(me).filter(id=>id!==g.p[g.i].a).map(id=>({x:agent(id),rel:typeMatchup(agent(id).type,foe.type)})).sort((a,b)=>b.rel.mult-a.rel.mult)
  modal('Switch agent','<p>One free switch per duel. Keep your HP, recharge, shield and turn.</p>'+choices.map(({x,rel})=>btn('swapTo:'+x.id,mini(x.id)+'<span>'+x.name+' / '+x.type+'</span><small>'+BONUS[rel.label]+'</small>','swap-choice '+rel.label)).join('')+'<p class=error></p>')
 }
 if(k.startsWith('swapTo:'))call('switch',{code:g.code,round:g.round,a:k.slice(7)})
 if(k==='solo')call('solo',soloPayload())
 if(k==='rematch')call('rematch',soloPayload())
 if(k==='create')call('create',{a:selected})
 if(k==='leave')call('leave',{code:g.code})
 if(k.startsWith('move'))call('attack',{m:+k.slice(4),round:g.round,code:g.code})
 if(k.startsWith('card:')){
 const x=agent(k.slice(5)),locked=!has(me,x.id)
 if(!g&&!locked){selected=x.id;render()}
 const hints=getMatchupHints(x.type),goal=locked&&unlockFor(x.id),p=goal&&progress(me,goal)
 const canSwap=!locked&&g&&g.turn===g.i&&g.p.length===2&&g.winner==null&&!g.p[g.i].switched&&g.p[g.i].a!==x.id
 modal(x.name+' / '+x.type,'<div class="preview'+(locked?' locked':'')+'">'+mini(x.id,{asleep:locked})+'</div>'
  +(locked?'<div class="goal"><b>To unlock:</b> '+goal.rule+bar(p.part,p.text)+'<small>'+p.text+'</small></div>':'')
  +'<div class="type-hints">'+tag(x.id)+'<span class="tag super">Beats '+hints.strong.join(', ')+'</span><span class="tag resist">Weak to '+hints.weak.join(', ')+'</span><span class="tag counter">SPD '+x.speed+'</span></div>'
  +'<p><b>'+x.type+':</b> '+PASSIVES[x.type].text+'</p>'
  +x.moves.map((m,i)=>'<p>'+m.name+' · '+(i===2?'blocks '+guardOf(x.id)+', then hits back for '+m.d:m.d+' damage')+(m.cd?' · '+m.cd+'-turn recharge':'')+'</p>').join('')
  +(canSwap?btn('swap','Switch agent','gold'):btn('ok',g||locked?'Close':'Selected','gold')))
 }
 if(k==='ok')dialog.close()
})
document.addEventListener('keydown',e=>{
 if(!state||dialog.open||$('#arena-view').hidden||/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName))return
 const g=state.game
 if(g&&g.winner==null&&g.p.length===2&&g.turn===g.i&&!busy&&['1','2','3'].includes(e.key)){
  const m=Number(e.key)-1
  if(!g.p[g.i].cd[m]&&!(m===2&&g.p[g.i].guard))call('attack',{m,round:g.round,code:g.code})
 }else if(e.key==='Enter'&&document.activeElement?.tagName!=='BUTTON'){
  if(!g)call('solo',soloPayload())
  else if(g.solo&&g.winner!=null)call('rematch',soloPayload())
 }
})
$('#close').onclick=()=>dialog.close()
dialog.addEventListener('close',showNews)
call()
setInterval(()=>{
 const g=state?.game
 if(g&&g.winner==null&&(g.p.length===1||g.turn!==g.i))call()
},300)
setInterval(()=>{
 const g=state?.game
 if(!g||g.winner!=null||(g.p.length===2&&g.turn===g.i))call()
},2000)
