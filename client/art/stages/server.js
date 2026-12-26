// Core Zero: an endless cold hall of machines, and one warm thing that floats in the middle of it.
import {W,SKY,color,createPen,noise} from './pen.js'

// The hall is 2 wide. A point of the wall is z away, at 200/z beside the middle; its height v runs from TOP to FLOOR.
const X=200,Y=58,TOP=-.56,FLOOR=.25
const mix=(o,v,a)=>{
 const k=a*256|0,l=256-k
 return ((o&0xff00ff)*l+(v&0xff00ff)*k>>>8&0xff00ff|(o>>>8&255)*l+(v>>>8&255)*k&0xff00|0xff000000)>>>0
}
const veil=(p,x,y,v,a)=>{x|=0;y=Math.floor(y)+SKY;if(x>=0&&x<W&&y>=0&&y<200)p.pixels[y*W+x]=mix(p.pixels[y*W+x],v,a)}
function cover(draw){
 const q=createPen(),at=[];draw(q)
 for(let i=0;i<q.pixels.length;i++)if(q.pixels[i])at.push(i)
 return at
}
// From near and dark to far and lost in the cold light.
const ICE=['0d1734','122545','183657','1f4a6b','295f7f','377693','4b8fa6','67a9b9','88c2cb','acdadd','cfefee','edfffb'].map(color)
const level=z=>1.6+Math.log2(z)*2.7
const ice=k=>ICE[Math.max(0,Math.min(11,Math.round(k)))]
const RACK=.25,UNIT=.045
function wallAt(z,v){
 const rack=Math.floor(z/RACK),u=z/RACK-rack,base=level(rack*RACK+.12),px=z/200
 if(Math.abs(v+.5)<Math.max(.007,px*.6))return ICE[Math.min(11,Math.round(base+6))]
 if(Math.abs(v+.5)<.022)return ice(base+1.6)
 if(v>.215)return ice(base+(v<.215+Math.max(.012,px)?3.4:-1.2))
 if(v>-.2&&v<-.165)return ice(base+(v<-.2+Math.max(.008,px)?2.4:-1.6))
 if(rack%5===0&&u>.42&&u<.56&&(v>-.45&&v<-.23||v>-.13&&v<.18))return ice(base+4)
 if(rack%5===0)return ice(base+(u<.14?-1.4:u>.84?2.2:v>-.53?1:-.6))
 if(u<.06)return ice(base-1.8)
 if(u<.12||u>.95)return ice(base+(u>.95?1.2:-.8))
 if(z>3.4)return ice(base)
 const k=Math.floor(v/UNIT),f=v/UNIT-k,n=noise(rack*40+k,3)
 if(f<px/UNIT)return ice(base-1)
 if(n>.8&&u>.2&&u<.62&&f>.35&&f<.35+Math.max(.3,px/UNIT))return ice(base-1)
 return ice(base+(n<.16?1:0))
}
function hall(p){
 for(let y=-SKY;y<150;y++)for(let x=0;x<W;x++){
  const dx=x+.5-X,dy=y+.5-Y,a=Math.abs(dx),v=dy/a;let c
  if(v>=TOP&&v<=FLOOR)c=wallAt(Math.min(40,200/a),v)
  else if(v<TOP){
   const z=-TOP*200/-dy,n=dx/-dy*-TOP,base=level(z)-1.2,s=z/.5%1
   c=Math.abs(n)<.05?ice(base+6):Math.abs(n)<.09?ice(base+2):s>.8?ice(base+(s>.94?2:1)):Math.abs(Math.abs(n)-.55)<.04?ice(base-1):ice(base)
  }else{
   const z=FLOOR*200/dy,n=dx/dy*FLOOR,base=level(z)+1.5,far=Math.min(40,200/Math.max(.5,a)),up=2*FLOOR-v
   c=ice(base)
   if(up>TOP)c=mix(c,wallAt(far,up),.34)
   const line=Math.max(.55*z/200,.5*FLOOR*a/dy/dy)
   if(Math.abs(n*4-Math.round(n*4))<line*4)c=mix(c,ice(base+3),.55)
   else if((z/RACK)%1<Math.max(.05,z*z/50/RACK))c=mix(c,ice(base+3),.45)
  }
  p.put(x,y,c)
 }
}
const at=(z,n,v)=>[X+n*200/z,Y+v*200/z]
const AMBER=['8a3f4a','c9604a','f08a4a','ffb45c','ffd98f','fff6d8']
// A cable that hangs from one point to another like a vine.
function vine(p,x0,y0,x1,y1,sag,thick,c,lit){
 const n=Math.ceil(Math.hypot(x1-x0,y1-y0)+sag*2)
 const each=draw=>{for(let i=0;i<=n;i++){const u=i/n;draw(x0+(x1-x0)*u,y0+(y1-y0)*u+4*sag*u*(1-u)-thick/2)}}
 each((x,y)=>p.box(x-thick/2,y,thick,thick,c));each((x,y)=>p.box(x,y+1,1,1,lit))
}
function lines(p){ // the glass over the lights that run below it
 for(const n of [-.13,.13,-.86,.86])for(let y=Y+8;y<150;y++){const z=FLOOR*200/(y-Y),x=X+n*200/z,w=Math.max(1,3.4/z*.8,Math.abs(n)*2.4);p.box(x-w,y,w*2,1,z>3?'88c2cb':z>1.4?'3f8fa6':'256a88');if(z<3)p.box(x-w/2,y,Math.max(w,Math.abs(n)*4.2),1,'67c9cb')}
}
function near(p){
 for(const x of [92,308]){
  p.ring(x,{top:'2f6684',light:'b8eef0',rim:'1f4a6b',side:'15304f',dark:'0d1734'})
  p.oval(x,121,49,8,'4b8fa6');p.oval(x,121,47,7,'2f6684')
  for(let k=0;k<6;k++){const a=k*Math.PI/3,b=a+Math.PI/3;p.line(x+20*Math.cos(a),121+5*Math.sin(a),x+20*Math.cos(b),121+5*Math.sin(b),'67a9b9')}
 }
 for(const side of [0,1]){
  const m=x=>side?399-x:x
  vine(p,m(-4),-26,m(74),-54,30,5,'0d1734','295f7f');vine(p,m(-4),2,m(58),-52,24,4,'122545','377693');vine(p,m(-4),20,m(30),-52,20,5,'0d1734','295f7f')
  vine(p,m(16),-52,m(96),-54,46,3,'122545','377693')
  vine(p,m(-6),124,m(44),158,-5,6,'0d1734','295f7f');vine(p,m(-6),134,m(40),155,-4,5,'6f3a4a','f08a4a');vine(p,m(-6),142,m(26),157,-3,7,'0d1734','377693')
  for(const [x,y] of [[8,126],[24,134]]){p.box(m(x)-2,y-3,5,8,'183657');p.box(m(x)-2,y-3,5,1,'67a9b9')}
  for(let a=-9;a<=9;a++){const u=a/14;p.box(m(92+Math.round(60.5*Math.cos(u)))-1,121+Math.round(12.4*Math.sin(u)),2,1,Math.abs(a)<6?'fff0c8':'ffcf9a')}
  for(const [x,y,h] of [[10,26,16],[24,14,11],[44,9,7]]){p.box(m(x)-1,y-14,2,h+14,'0d1734');p.box(m(x)-2,y+h,4,4,'183657');p.box(m(x)-1,y+h+4,2,2,'67c9cb')}
 }
}
const whole=createPen();hall(whole);lines(whole);near(whole)
const front=cover(near),covered=new Set(front)

// Every light on the machines: its pixel, how deep it is in the hall, when it blinks and what it is.
const LAMPS=[]
for(const side of [-1,1])for(let r=2;r<26;r++)if(r%5)for(let k=-11;k<5;k++)for(let c=0;c<5;c++){
 const id=r*400+k*9+c+(side>0?7000:0),v=(k+.55)*UNIT,z=(r+.22+.15*c)*RACK
 if(noise(id,9)<.45||k===-5||z>2.4&&c%2)continue
 const [x,y]=at(z,side,v),i=(Math.round(y)+SKY)*W+Math.round(x-.5)
 if(x<0||x>=W||y<-SKY||y>149||covered.has(i))continue
 const calm=y>62&&Math.abs(Math.abs(x-X)-108)<48
 LAMPS.push([i,z,noise(id,10)*1.6-z*2.6+v*5,noise(id,11)<.05,z<1.2,calm?1:2])
}
const COLD=['3f8aa0','6ed0d4','c8fbff'].map(color),WARM=color('ffb45c'),HOT=color('fff0c8')
const EVERY=19000,WAVE=8000 // the core sends a wave of light through the hall
const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u)
// Where the wave is: its depth, or 0 when there is none.
const reach=t=>{const u=(t%EVERY-WAVE)/2100;return u<0||u>1?0:7*(.4/7)**u}
function lamps(p,t){
 const since=t%EVERY-WAVE,px=p.pixels
 for(const [i,z,turn,amber,big,top] of LAMPS){
  const s=Math.sin(t/620+turn*2.2),gone=since-2100*Math.log(7/z)/Math.log(7/.4)
  let c=s>.55?COLD[top]:s>-.25?COLD[top-1]:COLD[0]
  if(amber)c=WARM
  if(since>0&&gone>0&&gone<2600)c=gone<260?HOT:gone<1500||s>.2?WARM:c
  px[i]=c;if(big)px[i+1]=c
 }
}
// The wave is a frame of light as large as the hall at that depth.
function wave(p,t){
 const z=reach(t)
 if(!z)return
 const v=color('edfffb'),a=200/z,b=200/(z*1.16),e=200/(z*1.4)
 for(let x=Math.floor(X-a);x<X+a;x++){
  if(x<0||x>=W)continue
  const d=Math.abs(x+.5-X),up=d>b?Y+TOP*d:Y+TOP*b,on=d>b?.55:d>e?.22:0
  if(on)for(let y=Math.max(-SKY,Math.floor(Y+TOP*d));y<Math.min(150,Y+FLOOR*d);y++)veil(p,x,y,v,on)
  for(let y=Math.max(-SKY,Math.floor(Y+TOP*a));y<Math.min(up,Y+TOP*d);y++)veil(p,x,y,v,.4)
  for(let y=Math.floor(Y+FLOOR*Math.max(d,e));y<Math.min(150,Y+FLOOR*a);y++)veil(p,x,y,v,y>Y+FLOOR*b?.5:.2)
 }
}
function pulses(p,t){
 for(const [n,speed,gap,shift] of [[-.13,.0011,1.7,0],[.13,.0011,1.7,.8],[-.86,.0008,2.3,.4],[.86,.0008,2.3,1.5]])for(let k=0;k<4;k++){
  const z=.5+((k*gap+shift-t*speed)%(4*gap)+4*gap)%(4*gap)
  if(z>5)continue
  for(let y=Y+50/(z+.22*z);y<Math.min(150,Y+50/z);y++){const q=50/(y-Y),x=X+n*200/q,w=Math.max(1,1.9/q,Math.abs(n)*2.4);p.box(x-w,y,w*2,1,q<z*1.08?'fffbe8':'b8f6f2')}
 }
}
// The core has twenty sides. Only those that face us are drawn.
const G=(1+Math.sqrt(5))/2,CORNERS=[[-1,G,0],[1,G,0],[-1,-G,0],[1,-G,0],[0,-1,G],[0,1,G],[0,-1,-G],[0,1,-G],[G,0,-1],[G,0,1],[-G,0,-1],[-G,0,1]].map(c=>c.map(n=>n/Math.hypot(1,G)))
const SIDES=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]
// A flat ring of plates around the core. It is drawn twice, first the half behind the core and then the half before it.
function ring(p,y0,[r,wide,n,tilt,lean,turn],back,[dark,body,lit]){
 const ct=Math.cos(tilt),st=Math.sin(tilt),cl=Math.cos(lean),sl=Math.sin(lean)
 const spot=(a,r)=>{const x=r*Math.cos(a),y=r*Math.sin(a)*st;return [X+x*cl-y*sl,y0+x*sl+y*cl]}
 for(let k=0;k<n;k++){
  const a=k/n*2*Math.PI+turn,b=a+(k%3===2?1.2:2)*Math.PI/n,m=(a+b)/2
  if(Math.sin(m)*ct<0!==back)continue
  const [x0,y1]=spot(a,r),[x1,y2]=spot(b,r),[x2,y3]=spot(b,r-wide),[x3,y4]=spot(a,r-wide)
  p.poly(dark,x0,y1+2,x1,y2+2,x2,y3+2,x3,y4+2);p.poly(body,x0,y1,x1,y2,x2,y3,x3,y4);p.line(x0,y1,x1,y2,lit)
  if(k%6===1){const [c,d]=spot(m,r-wide/2);p.box(c-1,d-1,2,2,'ffd98f')}
 }
}
function core(p,t){
 const since=t%EVERY-WAVE,load=ease((since+1500)/1500)*(1-ease(since/500)),y0=50+2*Math.sin(t/1300),r=20+load*2
 p.glow(X,y0,56+load*10,46+load*10,'fff1dc',.4+load*.25,5)
 const spin=t/2600,rush=ease((since+1500)/3400)*2*Math.PI
 const outer=[46,7,30,.3+.08*Math.sin(t/2900),-.22,spin+rush],inner=[34,4,24,1.2+.1*Math.sin(t/2300),.62,-spin*1.3-rush]
 ring(p,y0,outer,true,['122545','1f4a6b','67a9b9']);ring(p,y0,inner,true,['122545','295f7f','88c2cb'])
 const a=t/1900,b=.45+.2*Math.sin(t/3100),ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
 const q=CORNERS.map(([x,y,z])=>{const u=x*ca+z*sa,w=z*ca-x*sa;return [X+r*u,y0+r*(y*cb-w*sb),w*cb+y*sb]})
 const seen=SIDES.map(s=>s.map(i=>q[i])).filter(([m,n,o])=>(n[0]-m[0])*(o[1]-m[1])-(n[1]-m[1])*(o[0]-m[0])>0)
 for(const [m,n,o] of seen){
  const d=(m[2]+n[2]+o[2])/3,up=(y0-(m[1]+n[1]+o[1])/3)/r
  p.poly(AMBER[Math.max(0,Math.min(5,Math.round(.6+d*3.6+up*1.7+load*2)))],m[0],m[1],n[0],n[1],o[0],o[1])
 }
 for(const [m,n,o] of seen){p.line(m[0],m[1],n[0],n[1],'fff6d8');p.line(n[0],n[1],o[0],o[1],'fff6d8');p.line(o[0],o[1],m[0],m[1],'fff6d8')}
 ring(p,y0,inner,false,['0d1734','295f7f','cfefee']);ring(p,y0,outer,false,['0d1734','1f4a6b','cfefee'])
 const v=color('f5a75c'),w=color('ffe9c0'),slide=Math.floor(t/260)
 for(let y=Y+25;y<150;y++){
  const k=(y-Y)/92,j=y>>1,beat=(j*7+slide)%11
  if(beat<k*4)continue
  const off=Math.round(Math.sin(j*1.7+t/520)*k*2),half=Math.round((3+k*6)*(beat>8?1.5:1))
  for(let x=-half;x<=half;x++)veil(p,X+x+off,y,Math.abs(x)<half*.5?w:v,.88-k*.3)
 }
}
// A small robot that looks after the machines. It comes out of the hall and leaves over our heads.
function robot(p,t){
 const u=(t%EVERY-14200)/4200
 if(u<0||u>1)return
 const z=4.2*(.42/4.2)**u,[x,y]=at(z,.36*Math.sin(u*5.6+.5),-.08-.1*u*u*u*u+.02*Math.sin(u*14)),r=6.2/z,s=Math.max(1,r*.3)
 const v=color('ffe2b0'),dx=Math.cos(t/500)*.5
 for(let j=0;j<r*5;j++){const w=r*.3+j*.45;for(let i=Math.ceil(-w);i<w;i++)veil(p,x+dx*j+i,y+r*.8+j,v,.3*(1-j/r/5))}
 p.box(x-r*1.9,y-r*.9,r*3.8,s,'122545');for(const k of [-1.9,1.9]){p.box(x+k*r-r*.7,y-r*1.1+(Math.floor(t/50)&1),r*1.4,Math.max(1,s*.6),'cfefee');p.box(x+k*r-s/2,y-r,s,r*.6,'122545')}
 p.oval(x,y,r*1.1+1,Math.round(r*.95)+1,'122545');p.oval(x,y,r*1.1,Math.round(r*.95),'acdadd');p.oval(x-r*.1,y-r*.25,r*.8,Math.round(r*.55),'edfffb')
 p.oval(x,y+r*.1,r*.75,Math.round(r*.4),'122545');p.box(x-r*.4+dx*r*.5,y-s*.2,s,s,'67e0e0');p.box(x+r*.15+dx*r*.5,y-s*.2,s,s,'67e0e0');p.box(x-s,y+r*.85,s*2,s,'ffb45c')
}
function mist(p,t){
 const v=color('d6f6f6')
 for(let i=0;i<13;i++){
  const k=noise(i,30),b=2+Math.round(k*5),a=30+noise(i,31)*50,y=Y+26+k*62,x=(noise(i,32)*560+t*(.004+.012*k)*(i&1?1:-1))%560,x0=x<0?x+480:x-80
  for(let j=-b;j<=b;j++){const w=a*Math.sqrt(1-(j/(b+.3))**2);for(let q=Math.ceil(x0-w);q<x0+w;q++)veil(p,q+j*3,y+j,v,.17)}
 }
}
export default {
 id:'server',name:'Core Zero',
 still(p){p.copy(whole)},
 live(p,t){
  lamps(p,t);pulses(p,t);core(p,t);wave(p,t);mist(p,t);robot(p,t)
  for(const i of front)p.pixels[i]=whole.pixels[i]
  for(const x of [92,308]){
   const beat=Math.floor(t/170)%16
   for(let k=0;k<16;k++){const a=k*Math.PI/8,d=((x<200?k:8-k)+32-beat)%16;p.box(x+Math.round(60*Math.cos(a))-1,126+Math.round(12*Math.sin(a)),3,2,d<2?'fff0c8':d<4?'ffb45c':'67c9cb')}
  }
 }
}
