import {perform} from './fx/choreography.js'
import {practice} from './practice.js'
const practiceMode=typeof OFFLINE_BUILD!=='undefined'&&OFFLINE_BUILD
import {createAudio} from './audio/audio.js'
const music=createAudio()
import {cue,quiet,bindVolume} from './audio/cues.js'
bindVolume(value=>{music.volume=value})
import {agents} from '../shared/agents.js'
import {ensureUnlocked,hasAgent,wildPool,formatRate} from '../shared/catch.js'
import {sprite} from './art/sprites.js'
import {draw} from './art/field.js'
import {createVfx} from './fx/vfx.js'
import {typeMatchup,getMatchupHints} from '../shared/matchups.js'
import {speeds,recharge,damage} from '../shared/turns.js'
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
let musicStarted=false,state,selected=0,busy=false,sound=localStorage.getItem('mute')!=='1',timer,offline=false
let difficulty=localStorage.getItem('leagueDiff')||'rival',cpuPick='auto'
if(!['spar','rival','boss'].includes(difficulty))difficulty='rival'
draw($('canvas'))
const vfx=createVfx($('.scene'))
$('#board').innerHTML=icon('board')+'Leaderboard'
function play(...args){if(sound)cue(...args)}
function invite(g){return state.url+'/?room='+g.code}
function toast(msg){
 const el=$('output');el.textContent=msg;el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,3200)
}
function modal(title,html){
 $('#content').innerHTML='<h3>'+title+'</h3>'+html
 dialog.showModal()
}
function previewCpuIdx(myIdx,streak=0){
 if(cpuPick!=='auto')return Number(cpuPick)
 return [1,2,3,5,6,4,7,0][streak%8]
}
function eventBadges(ev){
 if(!ev)return ''
 let html=''
 if(ev.eff==='super')html+='<span class="tag super">SUPER</span>'
 if(ev.eff==='resist')html+='<span class="tag resist">RESIST</span>'
 if(ev.blocked>0)html+='<span class="tag block">BLOCKED '+ev.blocked+'</span>'
 return html
}
function render(hitSide=-1){
 const {me,game:g}=state
 const owned=ensureUnlocked(me),pool=wildPool(owned)
 $('#user').textContent=me.name+' · '+me.score+(me.streak>1?' · 🔥'+me.streak:'')
 $('#music').textContent='♫ Music '+(music.musicOn?'on':'off')
 music.setBattleMode(!!g&&g.p.length===2&&g.winner==null)
 $('#sound').innerHTML=icon('sound')+'Sound '+(sound?'on':'off')
 $('#progress').innerHTML=icon('track')+me.count+' prompts · '+(pool.entries.length?formatRate(pool.totalRate)+' catch / prompt':'All 8 caught!')
 if(practiceMode)$('#progress').textContent='Practice · All agents available'
 $('#count').textContent=owned.length+' / 8'
 const a=g?g.p[g.i]:{a:selected,hp:100,guard:0}
 const b=g?.p[1-g.i]||{a:previewCpuIdx(a.a,me.streak||0),hp:100,guard:0,name:g?'Waiting':'CPU · '+difficulty.toUpperCase()}
 const myAgent=agents[a.a],foeAgent=agents[b.a]
 vfx.setMatchup(myAgent.type,foeAgent.type)
 const mu=typeMatchup(myAgent.type,foeAgent.type)
 const muText=mu.label==='super'?myAgent.type+' > '+foeAgent.type+' (+20%)'
  :mu.label==='resist'?myAgent.type+' < '+foeAgent.type+' (-15%)'
  :myAgent.type+' vs '+foeAgent.type+' · Even'
 const muCls=mu.label==='super'?' adv':mu.label==='resist'?' dis':''
 $('#scout').textContent=g?.p.length===1?'Waiting for opponent':myAgent.type+' vs '+foeAgent.type+' · '+(mu.label==='super'?'Advantage +20%':mu.label==='resist'?'Resisted −15%':'Neutral')
 $('#cards').innerHTML=agents.map((x,j)=>{
 const locked=!hasAgent(me,j)
 const rel=typeMatchup(x.type,foeAgent.type).label
 const badge=locked
  ?'<span class="rarity '+x.raritySlug+'">'+x.rarity+' · '+formatRate(x.rate)+'</span>'
  :g?'<span class="rarity '+x.raritySlug+'">'+x.rarity+'</span>'
  :'<span class="rating '+rel+'">'+({super:'+20% damage',resist:'−15% damage',normal:'Neutral'})[rel]+'</span>'
 return '<button data-do="card'+j+'" style="--tint:'+['#ffdbc1','#cceafa','#d4f4bc','#fff1a6','#e5dafa','#eed7bc','#cdf2fe','#ffd9ea'][j]+'" class="card '+(locked?'locked '+x.raritySlug:j===a.a?'selected':'')+'">'+sprite(j)+'<b>'+(locked?'????':x.name)+'</b><small>'+(locked?'Wild · '+x.type:x.type+' · SPD '+speeds[j])+'</small>'+badge+'</button>'
 }).join('')
 const done=g?.winner!=null
 const activeBattle=!!g&&g.p.length===2&&!done
 const myTurn=activeBattle&&g.turn===g.i
 const foeLabel=g?(g.solo?'CPU · '+(g.difficulty||difficulty).toUpperCase():b.name):b.name
 
 $('#stage').innerHTML='<div class="matchup-pill'+muCls+'">'+muText+'</div>'+[a,b].map((p,i)=>{
 const side=i?' right':''
 const isActive=activeBattle&&((i===0&&myTurn)||(i===1&&!myTurn))
 const shield=p.guard?' <span class="tag counter">🛡 '+p.guard+'</span>':''
 return '<div class="hud'+side+(isActive?' active-turn':'')+'"><div><b>'+agents[p.a].name+'</b>'+(i?foeLabel:'YOU')+shield+'</div><div>HP <meter min="0" max="100" low="50" high="75" optimum="100" value="'+p.hp+'"></meter>'+p.hp+'/100</div></div><div class="fighter'+side+(hitSide===i?' hit':'')+'">'+sprite(p.a)+'</div>'
 }).join('')+(done?'<div class=result>'+(g.winner===2?'Draw':g.winner===g.i?'Victory! +'+(g.solo?10:30)+(me.streak>1?' · 🔥'+me.streak:'') :'Defeat')+'</div>':activeBattle?'':'<div class=vs>VS</div>')
 const openCount=state.openRooms?.length||0
 let buttons=btn('solo','Solo Battle','gold')+btn('create','Create Room')+btn('join','Join Room'+(openCount?' ('+openCount+')':''))
 if(practiceMode)buttons=btn('solo','Solo Battle','gold')+btn('details','Wi-Fi setup')
 if(g){
 const leave=(myTurn&&!a.switched?btn('swap','Switch agent','swap'):'')+btn('leave',done?'Back to arena':g.p.length===1?'Cancel':'Forfeit',done?'gold':'exit')
 if(done)buttons=(g.solo?btn('rematch',cpuPick==='auto'?'Next Challenger':'Rematch','gold'):'')+leave
 else if(g.p.length===1)buttons='<span class=invite>Same Wi-Fi · Room <b>'+g.code+'</b><br><code>'+invite(g)+'</code></span>'+btn('copy','Copy invite','gold')+leave
 else if(!myTurn)buttons='<span class="turn-wait">'+foeLabel+' is choosing a move…</span>'+leave
 else buttons=myAgent.moves.map((m,j)=>{
  const effDmg=damage(a,b,j).dmg
  const effHint=j===2?' · Shield 26':mu.label==='super'?' · SUPER ▲':mu.label==='resist'?' · RESIST ▼':''
  return '<button data-do="move'+j+'" class="move '+(j===0?'gold':'')+'" '+(a.cd[j]?'disabled':'')+'><span><span class="kbd">'+(j+1)+'</span>'+m.name+'</span><small>'+(a.cd[j]?a.cd[j]+' turns left':effDmg+' DMG'+effHint)+'</small></button>'
 }).join('')+(a.fork!=null?btn('move3','Fork / '+agents[a.fork].moves[1].name+'<small>'+damage({a:a.fork},b,1).dmg+' DMG · This turn only</small>','move fork'):'')+leave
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
   +'<label>Opponent <select id="cpu-sel"><option value="auto">Gauntlet Ladder</option>'+agents.map((x,i)=>'<option value="'+i+'">'+x.name+' ('+x.type+' · SPD '+speeds[i]+')</option>').join('')+'</select></label>'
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
   return '<div><b>Turn '+ev.round+'</b> · '+actor+' used <b>'+ev.moveName+'</b> ('+ev.dmg+' dmg)'+(ev.move===2?' <span class="tag counter">SHIELD +26</span>':'')+eventBadges(ev)+'</div>'
  }).join('')
  $('section').append(log)
 }
}
function highlight(side){
 document.querySelectorAll('.hud').forEach((el,i)=>el.classList.toggle('active',i===side))
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function animateMove(g,ev){
 const side=+(ev.side!==g.i),id=ev.source??g.p[ev.side].a
 const banner=$('#turn')
 banner.hidden=false
 banner.className=side?'theirs':'mine'
 banner.textContent='Turn '+ev.round+' / '+(side?'Opponent':'You')+' / '+ev.moveName
 highlight(side)
 document.querySelectorAll('.move').forEach(el=>el.disabled=true)

 if(ev.moveName.startsWith('Fork')){
  const ghost=document.createElement('div')
  ghost.className='fighter echo'+(side?' right':'')
  ghost.innerHTML=sprite(id)
  $('#stage').append(ghost)
  setTimeout(()=>ghost.remove(),750)
 }
 await perform({scene:$('.scene'),id,side,move:ev.move,
  sound:delay=>play(ev.move===2?8:id,ev.move===1,delay),
  impact(){
   vfx.impact(side,ev)
   const meter=document.querySelectorAll('meter')[1-side]
   meter.value=Math.max(0,meter.value-ev.dmg)
   meter.nextSibling.textContent=meter.value+'/100'
  }
 })
}
function soloPayload(){
 const payload={a:selected,difficulty}
 payload.cpu=previewCpuIdx(selected,state.me.streak||0)
 return payload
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
 const prevOwned=state?new Set(ensureUnlocked(state.me)):null
 const newlyCaught=prevOwned?ensureUnlocked(v.me).filter(id=>!prevOwned.has(id)):[]
 if(newlyCaught.length){play(12);vfx.playUnlock()}
 const room=new URLSearchParams(location.search).get('room')
 if(!state&&!g&&/^[0-9a-f]{6}$/i.test(room)){
 selected=1
 modal('Join room '+room,'<p>Choose your fighter</p><input type=hidden value="'+room+'">'+agents.map((a,i)=>hasAgent(v.me,i)?btn('pick'+i,a.name,i===1?'gold':''):'').join('')+'<p class=error></p>')
 history.replaceState(null,'','/')
 }
 if(newlyCaught.length){
  const names=newlyCaught.map(id=>agents[id].name+' ('+agents[id].rarity+')').join(', ')
  toast('Wild agent caught: '+names+'!')
 }
 const changed=g&&state?.game?.code===g.code?g.p.findIndex((p,i)=>state.game.p[i]&&p.a!==state.game.p[i].a):-1
 if(act==='switch')selected=g.p[g.i].a
 state=v;render()
 if(changed>=0){
  play(11)
  const side=changed===g.i?0:1
  const arriving=document.querySelectorAll('.fighter svg')[side]
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)arriving.animate([{opacity:0,transform:'translateY(-45%) scale(.5)',filter:'brightness(3)'},{opacity:1,transform:'none'}],{duration:420})
  toast((side?'Opponent switched to ':'Switched to ')+agents[g.p[changed].a].name)
 }
 }
 if(act!=='state')dialog.close()
 }catch(e){if(act==='state'){offline=true;toast('Reconnecting… Check that Play.command is running.')}else if(dialog.open&&$('#content p.error'))$('#content p.error').textContent=e.message;else toast(e.message)}
 finally{busy=false}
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
 if(k.startsWith('pick'))call('join',{code:$('#content input').value.toUpperCase(),a:+k.slice(4)})
 if(k.startsWith('quickjoin:'))call('join',{code:k.slice(10),a:selected})
 if(k==='types')modal('Element guide','<p>Read across from your element. Basic and power attacks use these bonuses. Shields deal neutral damage.</p><table><thead><tr><th>Yours</th><th>+20% vs</th><th>−15% vs</th></tr></thead><tbody>'+agents.map(a=>{
 const h=getMatchupHints(a.type)
 return '<tr><th>'+a.type+'</th><td>'+h.strong.join(', ')+'</td><td>'+h.weak.join(', ')+'</td></tr>'
 }).join('')+'</tbody></table><p>Shield a power attack to copy it for one turn. The copy keeps its original element.</p>')
 if(practiceMode&&k==='board')return modal('Practice record','<p>'+me.wins+' wins · '+me.score+' points this session</p>')
 if(k==='board')modal('Leaderboard','<p>Solo +10 · Wi-Fi +30 · This host'+(me.bestStreak?' · Best streak 🔥'+me.bestStreak:'')+'</p><ol>'+board.map(x=>'<li>'+x.name+'<span>'+x.wins+' wins · '+x.score+' pts</span></li>').join('')+'</ol>')
 if(k==='profile')modal('Player name','<input aria-label="Player name" maxlength=16 value="'+me.name+'">'+btn('save','Save','gold')+'<p class=error></p>')
 if(k==='save')call('name',{name:$('#content input').value.trim()})
 if(practiceMode&&(k==='details'||k==='track'))return modal('Solo practice','<p>All agents are available in this session. For Wi-Fi battles, prompt unlocks and saved scores, open Play.command in the AgentSwarm folder.</p>')
 if(k==='track'){
  const owned=ensureUnlocked(me),pool=wildPool(owned)
  const rows=agents.map((a,idx)=>{
   if(!a.rate)return ''
   const got=owned.includes(idx)
   return '<tr class="'+(got?'caught':'')+'"><th>'+(got?a.name:'Wild '+a.type)+'</th><td><span class="rarity '+a.raritySlug+'">'+a.rarity+'</span></td><td>'+(got?'Caught ✓':formatRate(a.rate))+'</td></tr>'
  }).join('')
  const feed=me.recentCatches?.length?'<div class="catch-feed"><b>Recent catches</b>'+me.recentCatches.slice(0,4).map(c=>'<p>'+agents[c.agent].name+' <span class="rarity '+agents[c.agent].raritySlug+'">'+c.rarity+'</span> · Prompt #'+c.prompt+'</p>').join('')+'</div>':''
  modal('Wild catch odds','<p><b>'+me.count+'</b> prompts sent · <b>'+(pool.entries.length?formatRate(pool.totalRate)+' chance':'All caught!')+'</b> per new prompt. Stronger agents are rarer to encounter!</p><table class="catch-table"><thead><tr><th>Agent</th><th>Rarity</th><th>Per prompt</th></tr></thead><tbody>'+rows+'</tbody></table>'+feed+'<p>New Codex, Claude Code, and Antigravity prompts roll automatically while the tracker runs. Prompt text stays on your computer.</p>'+(state.local?'The host tracker starts with the game.':'Run this in your own AgentSwarm folder while playing.<p><code>node guest.js '+location.origin+' '+me.tracker+'</code></p><p>Or use <code>node track.js '+location.origin+' '+me.tracker+'</code> for Codex, Claude &amp; Antigravity tracking.</p>Keep this pairing key private.'))
 }
 if(k==='join'){
  const open=state.openRooms||[]
  const openHtml=open.length?'<div class="open-rooms"><p><b>Open Wi-Fi rooms</b></p>'+open.map(r=>btn('quickjoin:'+r.code,r.host+' · '+agents[r.agent].type+' · '+({super:'+20%',resist:'−15%',normal:'Neutral'})[typeMatchup(agents[selected].type,agents[r.agent].type).label],'gold')).join('')+'</div>':''
  modal('Join a room',openHtml+'<input maxlength=6 placeholder="Room code" aria-label="Room code">'+btn('connect','Join duel',open.length?'':'gold')+'<p class=error></p>')
 }
 if(k==='connect')call('join',{code:$('#content input').value.trim().toUpperCase(),a:selected})
 if(k==='swap'){
  const foe=agents[g.p[1-g.i].a]
  const choices=ensureUnlocked(me).filter(id=>id!==g.p[g.i].a).map(id=>{
   const agent=agents[id],rel=typeMatchup(agent.type,foe.type)
   return {id,agent,rel}
  }).sort((a,b)=>b.rel.mult-a.rel.mult)
  modal('Switch agent','<p>One free switch per duel. Keep your HP, cooldowns and turn.</p>'+choices.map(({id,agent,rel})=>btn('swapTo'+id,sprite(id)+'<span>'+agent.name+' / '+agent.type+'</span><small>'+({super:'+20%',normal:'Even',resist:'−15%'})[rel.label]+'</small>','swap-choice '+rel.label)).join('')+'<p class=error></p>')
 }
 if(k.startsWith('swapTo'))call('switch',{code:g.code,round:g.round,a:Number(k.slice(6))})
 if(k==='solo')call('solo',soloPayload())
 if(k==='rematch')call('rematch',soloPayload())
 if(k==='create')call('create',{a:selected})
 if(k==='leave')call('leave',{code:g.code})
 if(k.startsWith('move'))call('attack',{m:+k.slice(4),round:g.round,code:g.code})
 if(k.startsWith('card')){
 const j=+k.slice(4),x=agents[j]
 if(!hasAgent(me,j))return toast('Wild '+x.rarity+' ('+formatRate(x.rate)+' / prompt) — Keep prompting to catch!')
 if(!g){selected=j;render()}
 const hints=getMatchupHints(x.type)
 const cd=recharge[j]
 const hintHtml='<div class="type-hints"><span class="rarity '+x.raritySlug+'">'+x.rarity+(x.rate?' · '+formatRate(x.rate):'')+'</span><span class="tag super">Strong vs: '+hints.strong.join(', ')+'</span><span class="tag resist">Weak vs: '+hints.weak.join(', ')+'</span><span class="tag counter">SPD '+speeds[j]+'</span></div>'
 modal(x.name+' / '+x.type,'<div class=preview>'+sprite(j)+'</div>'+hintHtml+x.moves.map((m,i)=>'<p>'+m.name+' · '+m.d+' damage'+(i===2?' · Shield 26':'')+(cd[i]?' · '+cd[i]+'t cooldown':'')+'</p>').join('')+'<p>Higher speed acts first. Shield a power attack to copy it next turn.</p>'+(g&&g.turn===g.i&&g.winner==null&&!g.p[g.i].switched&&g.p[g.i].a!==j?btn('swap','Switch agent','gold'):btn('ok',g?'Close':'Selected','gold')))
 }
 if(k==='ok')dialog.close()
})
document.addEventListener('keydown',e=>{
 if(!state||dialog.open||/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName))return
 const g=state.game
 if(g&&g.winner==null&&g.p.length===2&&g.turn===g.i&&!busy&&['1','2','3'].includes(e.key)){
  const m=Number(e.key)-1
  if(!g.p[g.i].cd[m])call('attack',{m,round:g.round,code:g.code})
 }else if(e.key==='Enter'){
  if(!g)call('solo',soloPayload())
  else if(g.solo&&g.winner!=null)call('rematch',soloPayload())
 }
})
$('#close').onclick=()=>dialog.close()
call()
setInterval(()=>{
 const g=state?.game
 if(g&&g.winner==null&&(g.p.length===1||g.turn!==g.i))call()
},300)
setInterval(()=>{
 const g=state?.game
 if(!g||g.winner!=null||(g.p.length===2&&g.turn===g.i))call()
},2000)
