// The valley at golden hour, as layers that move at their own speed. Everything stands where planValley() says.
import {clamp,dice,hash,ink,inks,noise,puffs,sheet,step} from './home-paint.js'

export const OVER=14 // extra pixels on both sides, for layers that follow the mouse
const SKY=inks('#1a2048','#262e5a','#3a3a75','#574488','#824f94','#b45c90','#df7285','#f58f72','#ffb36b','#ffd384')
const SUN=inks('#ffb258','#ffc866','#ffdf80','#fff0a6','#fffbd8')
const CLOUD=inks('#6d4b8c','#94598f','#c66c8c','#f18d80','#ffba84','#ffe3ab')
const BLOSSOM=inks('#5b2f63','#8a3f74','#bd5580','#ec7f8c','#ffae9c','#ffd9b4')
const LEAF=inks('#143f4d','#1b5a53','#2f7d4f','#63a548','#b5c64f','#f5dd77')
const GRASS=inks('#16414c','#1d5a50','#2c7a4d','#549a48','#8fbb4a','#cfd459','#f7e480')
const DIRT=inks('#33224a','#4b2c4b','#6b3c48','#8e5346','#b5714a')
const FAR={lit:ink('#f8a786'),dark:ink('#c07494'),snow:ink('#fff0c4'),shade:ink('#e0a0b0'),haze:ink('#f9a97c')}
const NEAR={lit:ink('#cf7488'),dark:ink('#74508c'),snow:ink('#ffdcb2'),shade:ink('#a97aa8'),haze:ink('#d9788a')}
const WATER=inks('#3b3a74','#57468a','#8a5594','#c56c8c','#f29a76','#ffc877')
const STAR=ink('#ffe9c4')

// w,h: the banner in CSS pixels, and clear is where its text ends. s: how large the champions' pixels are, as createArena()
// works it out.
export function planValley(w,h,dpr,rows,clear){
 const whole=n=>Math.max(1,Math.floor(n*dpr+.01))/dpr
 const u=whole(Math.max(2,Math.min(w/400,h/230))),s=whole(Math.min(w/164,h/rows))
 const room=w/2-88*s,wide=room>=250,floor=Math.round(h*(wide?.875:.89)),gap=clamp((floor-clear-26*s-Math.min(72,24*s))/2,18,25*s)
 // The hills, back to front: how high, how far they reach in from the side, how many fans and how large.
 const tiers=wide
  ?[{y:h*.575,len:room*.84,n:3,k:.49},{y:h*.69,len:room*1.02,n:3,k:.6},{y:h*.815,len:room*1.04,n:2,k:.76}]
  :[{y:floor-26*s-gap*2,len:w*.33,n:2,k:.6},{y:floor-26*s-gap,len:w*.42,n:3,k:.7},{y:floor-26*s,len:w*.5,n:3,k:.8}]
 for(const [i,t] of tiers.entries()){
  const k=wide?t.k*s:Math.min(t.k*s,gap/(w<700?15:29))
  t.k=Math.min(Math.max(Math.ceil(1.2*dpr),Math.round(k*dpr))/dpr,whole(t.len/t.n/28));t.y=Math.round(t.y)
  const edge=22*t.k+(i%2)*5*s,far=t.len-(wide?17:14)*t.k
  t.spots=Array.from({length:t.n},(_,i)=>Math.round(edge+(far-edge)*i/(t.n-1)))
  // The ground goes on past the last fan, props and all, and only then slopes down.
  t.reach=Math.max(t.len,far+20*t.k+9*u)
 }
 return {w,h,u,s,dpr,floor,wide,tiers,W:Math.ceil(w/u),H:Math.ceil(h/u),horizon:Math.round(h/u*(wide?.56:.6)),
  sun:{x:Math.round(w/u/2),y:Math.round(h/u*(wide?.36:.33)),r:Math.round(Math.min(h/u*.27,w/u*.33))}}
}
// Fills a sheet that is OVER wider on both sides. The painter's x runs from -OVER.
function layer(p,paint){
 const s=sheet(p.W+OVER*2,p.H),shift=fn=>(x,...rest)=>fn(x+OVER,...rest)
 const on={...s,dot:shift(s.dot),box:shift(s.box),oval:shift(s.oval),
  fill:(fn,x0=-OVER,y0=0,x1=p.W+OVER,y1=p.H)=>s.fill((x,y)=>fn(x-OVER,y),x0+OVER,y0,x1+OVER,y1)}
 paint(on)
 return s.done()
}
export const paintSky=p=>layer(p,s=>{
 const {sun,horizon}=p
 s.fill((x,y)=>{
  const d=Math.hypot(x-sun.x,(y-sun.y)*1.1)/sun.r
  return step(SKY,y/horizon*.74+clamp(1.25-d*.36)*.42-.1,x,y)
 },-OVER,0,p.W+OVER,horizon+12)
 for(let i=0;i<p.W*.3;i++){
  const x=Math.floor(hash(i,1,5)*(p.W+OVER*2))-OVER,y=Math.floor(hash(i,2,5)**1.7*horizon*.5)
  if(Math.hypot(x-sun.x,y-sun.y)>sun.r*1.9)s.dot(x,y,i%4?SKY[5]:STAR)
 }
})
export const paintSun=p=>layer(p,s=>{
 const {x:sx,y:sy,r}=p.sun
 s.fill((x,y)=>{
  const d=Math.hypot(x+.5-sx,y+.5-sy)
  return d<=r?step(SUN,.98-(y-sy+r)/(2*r)*.95+(r-d<2?-.12:0),x,y,.5):0
 },sx-r-1,sy-r-1,sx+r+2,sy+r+2)
})
// One band of clouds, as wide as the banner twice over, so that it can drift around for ever.
export function paintClouds(p,{seed,y,size,count,glow=0}){
 const s=sheet(p.W*2,p.H),roll=dice(seed)
 for(let i=0;i<count;i++){
  // The header lies over the top of the sky, so clouds stay below it.
  const cx=(i+roll(.15,.85))*p.W/count,r=size*roll(.7,1.25),base=Math.max(p.H*(y+roll(-.09,.09)),(p.w<700?108:80)/p.u+r*1.7),list=[]
  const n=Math.round(9+r*.9),long=r*roll(2.4,3.6),toSun=cx<p.sun.x?1:-1
  for(let k=0;k<n;k++){
   const t=roll(-1,1),hill=1-t*t,dy=-hill*r*roll(.1,1.15)
   list.push([t*long,dy,r*(.26+hill*roll(.2,.5)),t*toSun*.2-dy/r*.12-.06+glow])
  }
  list.sort((a,b)=>a[1]-b[1])
  // Lit from the side of the sun and from below, where it stands.
  for(const at of [0,p.W,-p.W])puffs(s,list.map(([x,dy,q,lift])=>[cx+at+x,base+dy,q,lift]),CLOUD,toSun*.42,.2,{flat:base+1,seed})
  for(const at of [0,p.W])for(let k=0;k<4;k++){const q=long*roll(.5,1.5);s.box(cx+at-q/2+roll(-long,long)*.5,base+2+k*2,q,1,CLOUD[k<2?3:2])}
 }
 return s.done()
}
function mountain(s,p,{x:px,y:py,slope,colors:c,seed,snow,base}){
 const left=p.sun.x<px
 for(let y=py;y<base;y++){
  const d=y-py,half=d*slope+noise(y*.22,0,seed)*5-2,ridge=px+(noise(y*.13,0,seed+1)-.5)*Math.min(26,d*.75)+(noise(y*.4,0,seed+2)-.5)*3
  const L=Math.round(px-half),R=Math.round(px+half+(noise(y*.3,0,seed+7)-.5)*4)
  for(let x=L;x<=R;x++){
   const lit=left?x<ridge:x>ridge,t=(x-ridge)/(half+1)
   // Ribs run down from the summit.
   const rib=noise(t*5.5+9,d*.035,seed+3)+(noise(x*.3,y*.16,seed+4)-.5)*.35
   const bright=lit?rib>.3:rib>.82
   const cold=d<snow*(.55+rib*.95)&&d>0
   const mist=clamp((d/(base-py)-.55)*1.7)
   s.dot(x,y,mist>.02&&step([0,1],mist,x,y,1)?c.haze:cold?(bright?c.snow:c.shade):bright?c.lit:c.dark)
  }
 }
}
export const paintFar=p=>layer(p,s=>{
 const {W,H,horizon}=p,base=horizon+10
 // Low in the middle, so the sun has a gap to sink into.
 for(const [x,y,slope,seed] of [[.27,.35,.8,11],[.735,.33,.78,12],[.12,.31,.9,13],[.89,.36,.85,14],[.385,.455,1.2,15],[.625,.46,1.25,16]])
  mountain(s,p,{x:Math.round(W*x),y:Math.round(H*y*(p.wide?1:1.08)),slope,seed,colors:FAR,snow:H*.075,base})
})
export const paintNear=p=>layer(p,s=>{
 const {W,H,horizon}=p,base=horizon+16
 for(const [x,y,slope,seed] of [[.0,.37,1.02,21],[1.0,.38,.98,22],[.19,.44,1.05,23],[.82,.45,1.1,24]])
  mountain(s,p,{x:Math.round(W*x),y:Math.round(H*y*(p.wide?1:1.1)),slope,seed,colors:NEAR,snow:H*.07,base})
})
function pine(s,x,y,h,body,rim,side){
 for(let j=0;j<h;j++){
  const r=Math.floor(j*.2+(j%4)*.55)
  s.box(x-r,y-h+j,2*r+1,1,body)
  if(rim&&j<h*.4)s.dot(x+side*r,y-h+j,rim)
 }
}
const WOODS=[{back:4,tall:.075,body:ink('#8a5590'),rim:ink('#e98a80')},{back:0,tall:.1,body:ink('#5a4684'),rim:ink('#d97a80')},{back:-6,tall:.13,body:ink('#36396e'),rim:ink('#c5707c')}]
export const paintWoods=p=>layer(p,s=>{
 const {W,H,horizon,sun}=p
 WOODS.forEach(({back,tall,body,rim},n)=>{
  const y=horizon-back+5
  for(let x=-OVER;x<W+OVER;x+=2+(n>1)){
   // Taller towards the sides, and gone where the lake opens up in the middle.
   const d=Math.abs(x-sun.x)/W,h=H*tall*(.35+d*1.7)*(.6+hash(x,n,31)*.7)
   if(n<2||d>.16+n*.02)pine(s,x,y+Math.round(d*8),Math.round(h),body,hash(x,n,32)>.72?rim:0,x<sun.x?1:-1)
  }
  s.box(-OVER,y,W+OVER*2,14,body)
 })
})
// Where the river drops off the cliff, in valley pixels.
const fallOf=p=>({x:Math.round(p.W*(p.wide?.735:.74)),y:Math.round(p.horizon-p.H*.09),w:Math.max(7,Math.round(p.W*.026)),h:Math.round(p.H*.115)})
export const paintLake=p=>layer(p,s=>{
 const {W,H,horizon,sun}=p,top=horizon+4,f=fallOf(p)
 const cliff=(x,y,seed)=>{
  const v=.3+noise(x*.35,y*.06,seed)*.5+(x<f.x?.0:.12)-(y-f.y)/f.h*.25
  return step(inks('#2b2a5a','#43386f','#6b4a80','#a9627f','#e58d78'),v,x,y,.3)
 }
 for(let x=f.x-f.w*2.6;x<f.x+f.w*3.4;x++){
  const lip=f.y-3+Math.round((noise(x*.2,0,41)-.5)*5+Math.max(0,Math.abs(x-f.x-f.w/2)-f.w*1.7)*.9)
  for(let y=lip;y<top+8;y++)s.dot(x,y,y<lip+2?LEAF[4]:y<lip+3+hash(x,0,42)*4?LEAF[2]:cliff(x,y,43))
 }
 for(let x=f.x-f.w*2.4;x<f.x+f.w*3.2;x+=3)if(x<f.x-3||x>f.x+f.w+2)pine(s,Math.round(x),f.y+2,Math.round(H*(.03+hash(x|0,3,44)*.045)),LEAF[0],LEAF[3],-1)
 s.fill((x,y)=>{
  const d=Math.abs(x-sun.x)/W,t=(y-top)/(H*.2)
  return step(WATER,1-d*1.7-t*.42+(noise(x*.045,y*.9,45)-.5)*.34,x,y,.22)
 },-OVER,top,W+OVER,top+H*.28)
 // Dark shores on both sides, with their own trees.
 for(let x=-OVER;x<W+OVER;x++){
  const d=Math.abs(x-sun.x)/W-.2-noise(x*.06,0,46)*.05
  if(d>0)s.box(x,top,1,Math.min(26,d*110)+hash(x,0,47)*2,LEAF[0])
 }
})
// The moving water: the falls, their foam and the sun on the lake. t: frames.
export function drawWater(g,p,t){
 const f=fallOf(p),top=p.horizon+4,put=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x+OVER,y,w,h)}
 g.clearRect(0,0,g.canvas.width,g.canvas.height)
 put(f.x,f.y-1,f.w,f.h+6,'#ffdcae')
 for(let i=0;i<f.w;i++){
  const v=Math.floor(hash(i,0,51)*40)
  for(let k=0;k<4;k++){
   const y=(v+k*13+t*2)%(f.h+6),n=3+Math.floor(hash(i,k,52)*7)
   put(f.x+i,f.y-1+y,1,Math.min(n,f.h+6-y),k%3===1?'#f0a78e':'#fffbe2')
  }
 }
 put(f.x,f.y-1,f.w,1,'#fffbe2')
 for(let i=0;i<26;i++){
  // Foam, widest at the bottom.
  const b=hash(i,t>>1,54),a=(hash(i,t>>1,53)-.5)*f.w*(3-b*1.6)
  put(Math.round(f.x+f.w/2+a),Math.round(f.y+f.h+6-b*7),2+i%3,1,i%3?'#fffbe2':'#ffcfa4')
 }
 for(let i=0;i<70;i++){
  // Dashes come and go in place: narrow at the far shore, wide near us.
  const row=hash(i,0,55),y=top+Math.floor(row*p.H*.16),spread=p.sun.r*(.35+row*.6),life=(hash(i,1,55)*24+t*.22)%24
  if(life>13)continue
  const n=Math.round((2+hash(i,2,55)*9)*(life<3||life>10?.45:1)),x=p.sun.x+Math.round((hash(i,3,55)-.5)*2*spread*(.5+hash(i,Math.floor((hash(i,1,55)*24+t*.22)/24),56)*.6))
  put(x-(n>>1),y,n,1,row<.45||i%3===0?'#fff6c4':'#ffd98c')
 }
}
function flower(s,x,y,c){
 s.box(x,y,1,4,LEAF[2]);s.box(x-1,y-2,3,3,c);s.dot(x,y-1,SUN[1])
}
const BLOOMS=inks('#fff1d0','#ff8f86','#ffe27a','#f2a6d0')
function tuft(s,x,y,c){s.dot(x-1,y-1,c);s.dot(x,y,c);s.dot(x,y-1,c);s.dot(x+1,y-2,c);s.dot(x+1,y-1,c)}
function tier(s,p,t,side,n){
 const {W,H,u}=p,len=t.reach/u,y0=t.y/u,X=d=>side<0?d:W-1-d
 const topAt=d=>Math.round(y0-2+(noise(d*.09,n,61)-.5)*3+Math.max(0,d-len+7)**1.7*.22)
 const face=Math.round(H*.3)
 for(let d=-OVER;d<len+H*.12;d++){
  const top=topAt(d),lip=top+7+Math.round(noise(d*.35,n,62)*6),x=X(d)
  for(let y=top;y<Math.min(H,top+face);y++){
   if(y<lip){s.dot(x,y,step(GRASS,.98-(y-top)*.085-(len-d)/W*.75+(hash(x>>1,y,63)-.5)*.16,x,y));continue}
   const layerLine=noise(x*.05,y*.3+n*9,64),v=.62+(d-len)/W*1.2-(y-lip)/face*.75+(layerLine-.5)*.42-(y<lip+3?.35:0)
   s.dot(x,y,step(DIRT,v,x,y,.4))
  }
 }
 const roll=dice(70+n*3+(side>0))
 for(let i=0;i<len*.5;i++){
  const d=roll(len),x=X(Math.floor(d)),y=topAt(d)
  if(i%5)tuft(s,x,y+Math.floor(roll(1,5)),GRASS[Math.floor(roll(3,7))]);else flower(s,x,y-1+Math.floor(roll(0,4)),BLOOMS[i%4])
 }
 // Stones in the face of the step.
 for(let i=0;i<len*.16;i++){
  const d=roll(len),x=X(Math.floor(d)),y=topAt(d)+16+roll(face*.3),r=roll(1,2.6)
  s.oval(x,y,r+1,r,DIRT[4]);s.oval(x+side,y+1,r,r-1,DIRT[2])
 }
}
function tree(s,x,y,h,ramp,side,seed){
 const roll=dice(seed),wood=inks('#3a2347','#5b3249','#a35f4d')
 for(let j=0;j<h;j++){
  const r=2.6+h*.05*(1-j/h)+(j<7?(7-j)*.8:0),bend=Math.sin(j*.05+seed)*3
  for(let i=-Math.round(r);i<=r;i++)s.dot(x+bend+i,y-j,wood[i*-side>r*.35?2:i*-side>-r*.4?1:0])
 }
 const list=[],top=y-h
 for(let k=0;k<30;k++){
  const a=roll(Math.PI*2),q=Math.sqrt(roll(1)),dx=Math.cos(a)*q*h*.82,dy=Math.sin(a)*q*h*.46
  list.push([x+dx,top+dy,h*roll(.15,.25),-dy/h*.35-side*dx/h*.26])
 }
 list.sort((a,b)=>b[1]-a[1])
 puffs(s,list,ramp,-side*.7,-.6,{rough:.42,seed})
}
const HEX=inks('#5a4a68','#8b6a70','#b98f78','#dcb888','#f6dfa6')
// The fighting ring: a round floor of honeycomb stone.
function ring(s,cx,cy,a,b){
 s.oval(cx,cy+5,a+4,b+2,GRASS[0]);s.oval(cx,cy+4,a+1,b+1,HEX[0]);s.oval(cx,cy+2,a+1,b+1,HEX[1]);s.oval(cx,cy,a+1,b+1,HEX[4])
 for(let j=-b;j<=b;j++){
  const r=a*Math.sqrt(1-(j/(b+.3))**2)-2
  for(let i=-Math.floor(r);i<=r;i++){
   // Cells of 18 by 8 that lie flat, so their slanted sides are short.
   const cell=(x,y)=>{
    let row=Math.floor(y/6),off=(row&1)*9,col=Math.floor((x+off)/18),mx=x+off-col*18,my=y-row*6
    const slant=Math.floor(Math.abs(mx-9)/4.5)
    if(my<slant){row--;off=(row&1)*9;col=Math.floor((x+off)/18)}
    return row*64+col
   }
   const x=i+900,y=j+b,me=cell(x,y),seam=cell(x+1,y)!==me||cell(x,y+1)!==me,lip=cell(x,y-1)!==me
   const v=.8-y/(2*b)*.34-Math.abs(i)/a*.3+(hash(me,0,81)-.5)*.3
   s.dot(cx+i,cy+j,step(HEX,seam?v-.36:lip?v+.16:v,cx+i,j,.12))
  }
 }
}
export const paintGround=p=>layer(p,s=>{
 const {W,H,u,sun}=p,floor=p.floor/u
 const pair=(t,n)=>{
  tier(s,p,t,-1,n);tier(s,p,t,1,n+5)
  for(const [i,d] of t.spots.entries())for(const x of [d/u,W-d/u])s.oval(x,(t.y+(i%2?3:0)*u)/u,11*t.k/u,Math.max(1,1.6*t.k/u),GRASS[1])
 }
 if(p.wide){
  tree(s,W*.055,p.tiers[0].y/u+2,H*.24,BLOSSOM,-1,3)
  tree(s,W*.955,p.tiers[0].y/u+2,H*.2,LEAF,1,8)
 }
 pair(p.tiers[0],0)
 for(const [i,t] of p.tiers.slice(1).entries())pair(t,i+1)
 const top=x=>Math.round(floor-H*.095-Math.abs(x-sun.x)/W*(p.wide?-26:-10)+(noise(x*.05,0,66)-.5)*4)
 for(let x=-OVER;x<W+OVER;x++){
  const y0=top(x)
  for(let y=y0;y<H;y++){
   const d=Math.abs(x-sun.x)/W,t=(y-y0)/(H-y0)
   s.dot(x,y,step(GRASS,.97-d*.8-t*.62-(y-y0<2?-.1:0)+(noise(x*.1,y*.35,67)-.5)*.26+(hash(x>>2,y,68)-.5)*.1,x,y,.5))
  }
 }
 const a=Math.round(Math.min(W*.47,96*p.s/u)),b=Math.round(Math.max(7,H*.043))
 ring(s,sun.x,Math.round(floor-1),a,b)
 for(const side of [-1,1])s.oval(sun.x+side*75.5*p.s/u,floor-1,15*p.s/u,Math.max(2,2.4*p.s/u),HEX[0])
 const roll=dice(69)
 for(let i=0;i<W*.75;i++){
  const x=Math.floor(roll(-OVER,W+OVER)),y=Math.floor(roll(floor-H*.06,H))
  if(((x-sun.x)/(a+4))**2+((y-floor)/(b+6))**2<1||y<top(x)+3)continue
  if(i%6)tuft(s,x,y,GRASS[Math.floor(roll(2,6))]);else flower(s,x,y,BLOOMS[i%4])
 }
})
// Grass and leaves right in front of us, dark against the light.
export const paintFront=p=>{
 const deep=Math.ceil(130/p.u),tall=p.H+deep,dark=inks('#11223c','#143145','#1b4a4c','#2c6a4d')
 const s=sheet(p.W+OVER*2,tall),{w}=s,roll=dice(90)
 // Blades grow in clumps that are tallest in the corners, and lean away from the middle.
 const blades=(base,n,c,tall)=>{for(let i=0;i<w*n;i++){
  const x=roll(w),d=Math.abs(x-w/2)/w*2,h=(4+roll(9))*(.5+d**3*2.3*tall)*(.55+noise(x*.07,base,92)),lean=(x<w/2?-1:1)*roll(-.1,.5)
  for(let j=0;j<h;j++)s.box(x+lean*j*j/h,base-j,h>9&&j<h*.6?2:1,1,c)
 }}
 for(let k=0;k<3;k++)blades(p.H,.34,dark[2-k],1.25-k*.25)
 s.box(0,p.H-1,w,deep+1,dark[0])
 // Scrolling lifts this layer, so there is more grass below it, greener towards the edge.
 for(let y=p.H+5,k=0;y<tall+8;y+=4,k++)blades(y,.5,[dark[1],dark[2],GRASS[1],dark[3],GRASS[2]][Math.min(4,k>>1)],0)
 for(let i=0;i<w*.04;i++){
  const x=Math.floor(roll(w)),d=Math.abs(x-w/2)/w*2,h=Math.floor((7+roll(6))*(.5+d**3*1.7))
  s.box(x,p.H-h,1,h,dark[3]);s.box(x-1,p.H-h-2,3,3,BLOOMS[i%4]);s.dot(x,p.H-h-1,SUN[1])
 }
 return s.done()
}
