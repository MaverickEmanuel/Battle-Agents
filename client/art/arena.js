// The two fighters on the battlefield: idle loops, raised shields, switches and attacks, on one pixel canvas.
import {drawAttack,drawBody,GAP,lengthOf,planTurn,shakeAt,shieldTime} from '../fx/attacks.js'
import {drawable,idleFrame,idleStrip,load,moveOf,stateArt,still,strips} from './sheets.js'

const STANCE=GAP+40,DROP=420,SINK=600,HOP=380
// How many rows of a fighter's 40 most of them fill.
const TALL=33
// Waiting teammates stand further back: smaller and higher up. Each place is [left of the active fighter,
// up from its floor], in their own smaller pixels.
const BENCH=[[-38,-15],[-80,-10]],BENCH_SIZE=.55
// rows: how many sprite pixels tall the scene is at least. More rows make smaller fighters.
export function createArena(scene,field,{rows=76}={}){
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 canvas.className='arena'
 canvas.setAttribute('aria-hidden','true')
 scene.append(canvas)
 const calm=matchMedia('(prefers-reduced-motion: reduce)')
 const sides=[{id:null,guard:false},{id:null,guard:false}],benches=[[],[]]
 let left=0,top=0,turn=null,serial=0,back=null,head={x:0,y:0}

 // Every sprite pixel covers a whole number of screen pixels.
 function layout(){
  const w=scene.clientWidth,h=scene.clientHeight,dpr=window.devicePixelRatio||1
  if(!w||!h)return
  const s=Math.max(1,Math.floor(Math.min(w/164,h/rows)*dpr))/dpr
  const floor=field.offsetTop+field.offsetHeight*.83
  const above=Math.ceil(floor/s),below=Math.ceil((h-floor)/s),cols=Math.ceil(w/s)|1
  if(canvas.width!==cols||canvas.height!==above+below){canvas.width=cols;canvas.height=above+below}
  left=(cols-STANCE)/2;top=above-40
  head={x:w/2-(STANCE/2-20)*s,y:floor-TALL*s}
  if(back)layoutBack(w,h,s,dpr,floor)
  const snap=x=>Math.round(x*dpr)/dpr
  Object.assign(canvas.style,{width:cols*s+'px',height:(above+below)*s+'px',left:snap((w-cols*s)/2)+'px',top:snap(floor-above*s)+'px'})
 }
 // The teammates' own canvas, so their smaller pixels also cover whole screen pixels.
 function layoutBack(w,h,s,dpr,floor){
  const z=Math.max(1,Math.round(s*dpr*BENCH_SIZE))/dpr,cols=Math.ceil(w/z)|1,above=Math.ceil(floor/z),c=back.canvas
  c.width=cols;c.height=above
  back.x=Math.round(cols/2-STANCE*s/z/2);back.y=above-40
  const snap=x=>Math.round(x*dpr)/dpr
  Object.assign(c.style,{width:cols*z+'px',height:above*z+'px',left:snap((w-cols*z)/2)+'px',top:snap(floor-above*z)+'px'})
 }
 new ResizeObserver(layout).observe(scene)
 layout()

 // Draw in one side's own coordinates, facing the other side.
 function from(side,fn){
  g.save()
  if(side){g.translate(left+STANCE,top);g.scale(-1,1)}else g.translate(left,top)
  fn()
  g.restore()
 }
 // The far fighter as seen from the near one.
 const facing=(kick,fn)=>{g.save();g.translate(GAP+kick+40,0);g.scale(-1,1);fn();g.restore()}

 // One frame of a knockout or compacting strip. Knockouts stop on the last frame.
 function drawState(a,t,loop,on=g){
  const total=lengthOf(a)
  drawBody(on,a,{body:a.strip},calm.matches?(loop?0:total):loop?t%total:Math.min(t,total))
 }
 function drawBack(now){
  const b2=back.g
  b2.setTransform(1,0,0,1,0,0)
  b2.clearRect(0,0,back.canvas.width,back.canvas.height)
  b2.imageSmoothingEnabled=false
  for(const side of [0,1])benches[side].forEach((b,i)=>{
   // Resting poses are wider, so they get extra room where there is some.
   const [dx,dy]=BENCH[i],slot=back.x+dx,x=b.compacting?Math.max(Math.min(slot,10),slot-12):slot
   if(slot<0)return
   if(side)b2.setTransform(-1,0,0,1,back.canvas.width-x,back.y+dy)
   else b2.setTransform(1,0,0,1,x,back.y+dy)
   if(b.art)return drawState(b.art,now-b.since,true,b2)
   const img=calm.matches?still(b.id):idleStrip(b.id)
   if(drawable(img))b2.drawImage(img,(calm.matches?0:idleFrame(b.id,now+i*410+side*230))*40,0,40,40,0,0,40,40)
  })
 }
 function rest(side,now){
  const p=sides[side]
  if(!p.id)return
  if(p.ko&&p.ko!=='sink')return drawState(p.ko,now-p.koAt,false)
  if(p.ko){
   const img=still(p.id),down=calm.matches?40:Math.min(40,Math.round(40*((now-p.koAt)/SINK)**2))
   if(down<40&&drawable(img))g.drawImage(img,0,0,40,40-down,0,down,40,40-down)
   return
  }
  const hop=(now-p.hopped)/HOP
  if(hop<1&&!calm.matches)g.translate(0,-Math.round(9*Math.sin(hop*Math.PI)))
  if(p.reel>now&&!calm.matches){
   // Knocked back, then shaking on the spot.
   const left=(p.reel-now)/p.reelFor
   g.translate(-Math.round(7*left)+(Math.floor(now/50)%2?1:-1),0)
  }
  if(p.guard){
   const m=moveOf(p.id,2),pic=strips(p.id,2)
   if(!drawable(pic.body))return
   return drawBody(g,m,pic,calm.matches?m.block-1:Math.min(m.block-1,(now-(p.since||0))*2))
  }
  const img=calm.matches?still(p.id):idleStrip(p.id)
  if(!drawable(img))return
  const u=(now-(p.entered??-DROP))/DROP
  const lift=u<1&&!calm.matches?Math.round(-34*(1-u)**2):0
  g.drawImage(img,(calm.matches?0:idleFrame(p.id,now+side*730))*40,0,40,40,0,lift,40,40)
 }

 function drawTurn(now,t){
  const {side,plan,move,pic,shield}=turn,far=1-side
  if(plan.kind==='raise'){
   from(far,()=>rest(far,now))
   return from(side,()=>drawBody(g,move,pic,Math.min(t,move.block-1)))
  }
  const shieldPic=shield&&strips(sides[far].id,2)
  if(plan.turnAt!=null&&t>=plan.turnAt){
   // The shield hits back: now the defender is the one attacking.
   const u=shieldTime(plan,shield,t)
   g.translate(0,shakeAt(shield,u))
   return from(far,()=>drawAttack(g,shield,shieldPic,u,{foe:kick=>facing(kick,()=>rest(side,now))}))
  }
  const foe=kick=>facing(kick,()=>shield?drawBody(g,shield,shieldPic,shieldTime(plan,shield,t)):rest(far,now))
  const look=shield?{tx:Math.min(120,GAP+40-shield.guard-2),behindShield:true,foe}:{foe}
  g.translate(0,shakeAt(move,t))
  from(side,()=>drawAttack(g,move,pic,t,look))
 }
 function draw(now){
  if(back)drawBack(now)
  g.setTransform(1,0,0,1,0,0)
  g.clearRect(0,0,canvas.width,canvas.height)
  g.imageSmoothingEnabled=false
  if(turn&&!calm.matches)drawTurn(now,turn.t)
  else{
   for(const side of [1,0])from(side,()=>rest(side,now))
  }
  g.setTransform(1,0,0,1,0,0)
 }
 let stopped=false
 requestAnimationFrame(function tick(now){
  if(stopped)return
  if(turn&&!turn.held)turn.step(now)
  if(scene.clientWidth)draw(now)
  requestAnimationFrame(tick)
 })

 // Shows who is standing there. drop makes a newcomer fall into place.
 function set(chars,guards,{drop=-1}={}){
  sides.forEach((p,i)=>{
   if(p.id!==chars[i]){p.id=chars[i];p.ko=null;load(p.id).catch(()=>{});if(drop===i)p.entered=performance.now()}
   if(!p.guard&&guards[i])p.since=0
   p.guard=!!guards[i]
  })
 }
 // Up to two teammates behind each fighter: [{id, compacting}]. They are left out where there is no room, as on phones.
 function bench(side,team){
  if(!back){
   const c=document.createElement('canvas')
   c.setAttribute('aria-hidden','true')
   Object.assign(c.style,{position:'absolute',inset:'auto',zIndex:1,maxWidth:'none',pointerEvents:'none'})
   canvas.before(c)
   back={canvas:c,g:c.getContext('2d'),x:0,y:0}
   layout()
  }
  benches[side]=team.toSorted((a,b)=>!!a.compacting-!!b.compacting).slice(0,2).map(({id,compacting})=>{
   const old=benches[side].find(b=>b.id===id&&b.compacting===!!compacting)
   if(old)return old
   const b={id,compacting:!!compacting,since:performance.now()}
   load(id).catch(()=>{})
   if(compacting)stateArt(id,'compact').then(a=>{b.art=a;b.since=performance.now()}).catch(()=>{})
   return b
  })
 }
 // Plays a fighter's knockout and holds its last frame until set() brings in someone else.
 // A fighter without knockout art sinks out of sight instead.
 // lying: it fell before this page was opened, so only the last frame shows, as soon as it is here.
 async function knockOut(side,{lying=false}={}){
  const mine=serial,p=sides[side],id=p.id
  if(lying)Object.assign(p,{ko:'sink',koAt:-Infinity})
  const art=await stateArt(id,'ko').catch(()=>null)
  if(mine!==serial||p.id!==id)return
  p.guard=false;p.ko=art||'sink'
  if(lying)return
  p.koAt=performance.now()
  await new Promise(done=>setTimeout(done,calm.matches?300:art?lengthOf(art):SINK))
 }
 // A fighter at 0 HP staggers before its last attack.
 function stagger(side,ms=700){
  Object.assign(sides[side],{reel:performance.now()+ms,reelFor:ms,guard:false})
  return new Promise(done=>setTimeout(done,ms))
 }
 // A small jump, for a fighter that says something. One in the middle of an attack, or on the ground, stays as it is.
 function hop(side){sides[side].hopped=performance.now()}
 async function prepare(side,ev){
  const shield=ev.shield?moveOf(sides[1-side].id,2):null
  await Promise.all([ev.source,...sides.map(p=>p.id)].map(load))
  const move=moveOf(ev.source,ev.move),pic=strips(ev.source,ev.move)
  return {ev,side,move,pic,shield,plan:planTurn(ev,move,shield),t:0}
 }
 // Plays one turn from start to finish. on: {raise, launch, hit(last), answer, counter}, each called as it happens.
 // Resolves to false if release() stopped it early.
 async function play(side,ev,on={},{slow=1}={}){
  const mine=serial,next=await prepare(side,ev),{plan}=next,me=sides[side],foe=sides[1-side]
  if(mine!==serial)return false
  const cues=[]
  if(plan.kind==='raise')cues.push([0,()=>on.raise?.()])
  else{
   for(const t of plan.launches)cues.push([t,()=>on.launch?.()])
   for(const t of plan.hits)cues.push([t,()=>on.hit?.(t===plan.main)])
   if(plan.counterAt!=null)cues.push([plan.answerAt,()=>on.answer?.()],[plan.counterAt,()=>on.counter?.()])
  }
  cues.sort((a,b)=>a[0]-b[0])
  const quiet=calm.matches,scale=quiet?(plan.counterAt!=null?760:460)/plan.end:slow
  const finished=await new Promise(done=>{
   let start=null,wait=null
   const finish=()=>{clearInterval(wait);if(turn===next){turn=null;done(true)}}
   next.stop=()=>{clearInterval(wait);done(false)}
   next.step=now=>{
    start??=now
    next.t=Math.min(plan.end,(now-start)/scale)
    on.time?.(next.t,plan)
    while(cues.length&&cues[0][0]<=next.t)cues.shift()[1]()
    if(next.t>=plan.end)finish()
   }
   turn=next
   // Hidden tabs get no animation frames. Keep the duel moving there too.
   wait=setInterval(()=>{if(document.hidden)next.step(performance.now())},200)
  })
  if(!finished)return false
  if(ev.move===2){me.guard=true;me.since=0}
  else if(me.guard)me.since=performance.now()
  if(ev.shield)foe.guard=false
  return true
 }
 // Freezes one moment of a turn, for the Attack Lab.
 async function hold(side,ev,at){
  const next=await prepare(side,ev)
  turn={...next,held:true,t:at*next.plan.end}
  return next.plan
 }
 return {set,bench,knockOut,stagger,hop,play,hold,
  // Where the head of the left fighter is, in pixels of the scene. The other one's is as far from the right edge.
  get head(){return head},
  release(){serial++;for(const p of sides){p.ko=null;p.reel=0}turn?.stop?.();turn=null},layout,destroy(){stopped=true;canvas.remove();back?.canvas.remove()}}
}
