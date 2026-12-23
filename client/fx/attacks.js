// Draws the attack strips from assets/sprites. Ported from scene() in tools/art/moves_page.py, which stays
// the reference for how each path moves. Coordinates are the attacker's 40x40 sprite, attacking to the right.
export const GAP=111
const EDGE=120,MID=24
export const STRIPS=['fx','fx2','ret','trail','impact','impact2']
export const lengthOf=m=>m.ms.reduce((a,b)=>a+b,0)
const partsOf=m=>m.shots||m.volley||[m]

// Every moment something connects, and the last of them, when the damage counts.
export function hitsOf(m){
 const times=[...new Set(partsOf(m).filter(s=>(s.push??5)>=1).map(s=>s.hit))].sort((a,b)=>a-b)
 return {times,main:times.at(-1)}
}
export function launchesOf(m){
 const flying=partsOf(m).filter(s=>s.fx||!m.volley).map(s=>s.launch)
 // Things that grow on the spot, such as the kettle, launch nothing. Their move still starts somewhere.
 return flying.length?[...new Set(flying)].sort((a,b)=>a-b):[m.launch]
}
function frameOf(m,t){
 let f=0,u=t
 while(f<m.ms.length-1&&u>=m.ms[f])u-=m.ms[f++]
 return f
}
export function shakeAt(m,t){
 let shake=0
 for(const s of partsOf(m))if(s.shake&&t>=s.hit&&t<s.hit+60*s.shake+60)shake=s.shake*(Math.floor(t/40)%2?1:-1)
 return shake
}
export function kickAt(m,t){
 let kick=0
 for(const s of partsOf(m)){
  const u=t-s.hit,p=s.push||5
  if(u>=0&&u<p*50)kick=Math.max(kick,Math.round(p*(1-u/(p*50))))
 }
 return kick
}
export function drawBody(g,m,pic,t){g.drawImage(pic.body,frameOf(m,t)*120,0,120,64,-40,-24,120,64)}

// tx: where side-on shots land. A raised shield stands closer than the fighter behind it.
// foe(kick) draws the target. behindShield draws it over the shots, so they stop at the shield. Effects aimed at
// the middle of the target move to the shield's face, and wide ones are drawn behind the shield and its owner.
export function drawAttack(g,m,pic,t,{tx=EDGE,foe=()=>{},behindShield=false,practiceShot=false}={}){
 const V=m.volley||[],near=x=>x<110||!behindShield&&x>126?x:x>126?x+tx-131:x+tx-EDGE
 const strip=(k,f,x,y)=>{const [w,h,n]=m[k];g.drawImage(pic[k],(f%n)*w,0,w,h,Math.round(x-w/2),Math.round(y-h/2),w,h)}
 const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 if(!behindShield)foe(kickAt(m,t))
 const [sx,sy]=m.start||[0,0],q=(t-m.launch)/(m.hit-m.launch),k=Math.floor(Math.max(0,t-m.launch)/70)
 if(m.path==='swing'){
  const a0=-85,a1=14,back=(t-m.hit)/480
  if(q>=0&&back<1){
   const a=(q<1?a0+(a1-a0)*q**1.5:a1+(a0-a1)*back**1.5)*Math.PI/180
   for(let r=2;r<=68;r+=4){
    const cx=Math.round(95+tx-EDGE+r*Math.sin(a)),cy=Math.round(-44+r*Math.cos(a))
    box('#0b0d1c',cx-2,cy-2,4,4);box('#8d93a3',cx-1,cy-1,2,2)
   }
   strip('fx',0,95+tx-EDGE+70*Math.sin(a),-44+70*Math.cos(a))
  }
 }
 // Any number of shots, each with its own strips and times. through: drives on past. stay: ms it rests there.
 const volley=behind=>{
  for(const s of V){
   if(!s.fx||!!s.behind!==behind||t<s.launch)continue
   const p=(t-s.launch)/(s.hit-s.launch)
   if(p>=1&&!s.through&&t>=s.hit+(s.stay||0))continue
   const r=s.through?p:Math.min(1,p),e=s.ease?r**s.ease:r,[a,b]=s.start,[c0,d]=s.end,c=near(c0),x=a+(c-a)*e
   if(x<250)strip(s.fx,Math.floor((t-s.launch)/(s.step||70)),x,b+(d-b)*e-(s.arc||0)*Math.abs(Math.sin(Math.PI*(s.hops||1)*r)))
  }
 }
 volley(true)
 drawBody(g,m,pic,t)
 volley(false)
 // A glove on a spring. The spring is tiled from the box to the glove, so it is always joined at both ends.
 if(m.path==='punch'&&t>=m.launch&&t<m.back){
  const h=m.hit+m.hold,r=t<m.hit?1-(1-q)**2:t<h?1:1-(t-h)/(m.back-h),[w,hh]=m.trail,x=Math.round(sx+(tx-8-sx)*r)
  for(let e=x;e>sx;e-=w){const c=Math.min(w,e-sx);g.drawImage(pic.trail,w-c,0,c,hh,e-c,Math.round(sy-hh/2),c,hh)}
  strip('fx',0,x,sy)
 }
 if(m.path==='beam'&&q>=0&&t<m.stop){
  const end=sx+(tx-sx)*Math.min(1,q),[w,h,n]=m.fx
  for(let x=sx;x<end;x+=w){const c=Math.min(w,Math.round(end-x));if(c>0)g.drawImage(pic.fx,(k%n)*w,0,c,h,Math.round(x),Math.round(sy-h/2),c,h)}
 }
 if(m.shots)for(const s of m.shots){
  const at=T0=>{
   if(T0<s.launch||T0>=s.back)return null
   const [a,b]=s.start,[c,d]=s.home
   if(T0<s.hit){const p=((T0-s.launch)/(s.hit-s.launch))**1.4;return [a+(tx-14-a)*p,b+(s.end-b)*p,0]}
   const p=(T0-s.hit)/(s.back-s.hit)
   return [tx-14+(c-tx+14)*p,s.end+(d-s.end)*p-s.loop*Math.sin(Math.PI*p),1]
  }
  for(let e=Math.floor(t/35)*35,n=0;n<9;n++,e-=35){const p=at(e);if(p&&e<s.hit)strip('trail',Math.min(4,Math.floor((t-e)/70)),p[0]-22,p[1]+(n%2?1:-1))}
  const p=at(t)
  if(p)strip(p[2]?'ret':'fx',Math.floor(t/60),p[0],p[1])
 }
 if(m.path==='fly'&&q>=0&&q<1)strip('fx',k,sx+(tx-sx)*q,sy+(MID-sy)*q-(m.arc||0)*Math.sin(Math.PI*q))
 if(m.path==='ground'&&q>=0&&q<1)strip('fx',k,sx+(tx-sx)*q,39-m.fx[1]/2)
 if(m.back&&!m.shots&&m.path!=='punch'&&t>=m.hit&&t<m.back){
  const r=(t-m.hit)/(m.back-m.hit),[hx,hy]=m.home||m.start
  strip(m.ret?'ret':'fx',k,tx+(hx-tx)*r,MID+(hy-MID)*r-(m.loop||0)*Math.sin(Math.PI*r))
 }
 // The review page's grey stand-in shot. The game never shows it: there, shields meet real attacks.
 if(practiceShot&&m.block){
  if(t<m.block&&t>=m.block-220){
   const r=(t-m.block+220)/220,x=Math.round(EDGE-4+(m.guard-EDGE+8)*r)
   box('#0b0d1c',x-4,20,9,9);box('#8d93a3',x-3,21,7,7);box('#fbf7ec',x-2,22,2,2)
  }
  if(!m.absorb&&t>=m.block&&t<m.block+210){
   const r=Math.floor((t-m.block)/35)
   for(const [a,b] of [[1,-2],[2,-1],[2,1],[1,2]]){
    const x=m.guard+4+a*r*1.5,y=24+b*r*1.5+r*r*.3
    box('#0b0d1c',Math.round(x)-1,Math.round(y)-1,4,4);box('#8d93a3',Math.round(x),Math.round(y),2,2)
   }
  }
 }
 const WIDE=48,bursts=wide=>{
  for(const s of V)if(s.imp&&(behindShield&&m[s.imp][0]>WIDE)===wide){
   const b=t-s.hit,z=s.pace||60,[x,y]=s.at||[tx+3,MID]
   if(b>=0&&b<m[s.imp][2]*z)strip(s.imp,Math.floor(b/z),s.at?near(x):x,y)
  }
 }
 if(behindShield){bursts(true);foe(0)}
 if(!m.volley){
  const b=t-m.hit,loops=m.path==='beam'&&t<m.stop
  if(b>=0&&(loops||b<m.impact[2]*60))strip('impact',loops?Math.floor(b/60)%3:Math.floor(b/60),tx+3,MID)
 }
 bursts(false)
 if(m.impact2&&m.shots){
  const b=t-m.shots[1].hit
  if(b>=0&&b<m.impact2[2]*65)strip('impact2',Math.floor(b/65),tx+3,24)
 }
}

export const FORK_LEAD=280,FORK_FADE=220
// A shield's strip shows the block for two frames, then winds up to hit back.
function settleOf(m){
 let at=0,seen=0
 for(const ms of m.ms){if(at>=m.block&&++seen===3)break;at+=ms}
 return Math.min(at,m.launch)
}
// Works out when everything in one turn happens. move is the strip being played; shield is the
// defender's shield move when the hit meets one.
export function planTurn(ev,move,shield){
 if(ev.move===2)return {kind:'raise',end:move.block+160,launches:[],hits:[],main:null}
 const lead=ev.fork?FORK_LEAD:0,{times,main}=hitsOf(move)
 const plan={kind:'attack',lead,main:lead+main,hits:times.map(t=>lead+t),launches:launchesOf(move).map(t=>lead+t),end:lead+lengthOf(move)+(ev.fork?FORK_FADE:0)}
 if(shield){
  // The shield takes the hit, stands ready until the attacker has finished, then hits back.
  const settle=settleOf(shield)
  plan.settle=settle
  plan.blockAt=plan.main
  plan.end=Math.max(plan.end,plan.main+settle-shield.block)
  if(ev.counter){
   plan.turnAt=plan.end
   plan.answerAt=plan.turnAt+shield.launch-settle
   plan.counterAt=plan.turnAt+shield.hit-settle
   plan.end=plan.turnAt+lengthOf(shield)-settle
  }
 }
 return plan
}
// Where the defender's shield strip is at time t of the turn.
export function shieldTime(plan,shield,t){
 if(t<plan.blockAt)return shield.block-1
 if(plan.turnAt!=null&&t>=plan.turnAt)return plan.settle+t-plan.turnAt
 const u=shield.block+t-plan.blockAt
 return u<plan.settle?u:shield.block-1
}
