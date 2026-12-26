// Dragon's Forge: a colossal dragon asleep around a lava lake, inside a volcano.
import {W,color,noise,speck} from './pen.js'

const CAVE=['120916','1d0d20','2e1229','451a30','632536','83353a','a44a3d','c4633f']
// From the cool light of the crater on its back, through shadow, to the lava below it.
const HIDE=['7fb5a3','4d8a83','2f676e','20505e','183b4d','142a3c','33233f','6b3040','ad4730','e87b2c','ffc05a']
const BONE=['b9b79c','8f8a86','66596a','4a3a50','5f3b48','94523f','d98a45','ffd27a']
const WING=['6d5a86','4c3a68','38274f','2c1c3d','4a2140','7a2f3f','b24a35','f08a35']
// Live moves the lava on by passing these colours along, so nothing else may use them.
const LAVA=['c42e18','dc4419','ee5f1c','f97d22','ffa02f','ffc648','ffe37a','ffc549','ff9f30','f87c23','ed5e1d','db4318']
const FALL=['8e2218','a92c18','c63d19','de551c','f07322','f99433','f07222','de541c','c63c19','a92b18']
const CRACK='e0601e',HEAT=['5c1f24','842b22','b8401c','e0651f','f98d2c','ffbf4f']
const FALLS=[[20,17,-50,86],[52,5,-50,84],[361,15,-50,86],[384,6,-50,88]]
const wrap=(n,m)=>((Math.floor(n)%m)+m)%m

const [Z,S,V,R]=[0,1,2,3].map(()=>new Float32Array(W*150))
// Fills a body made of balls along curves, like clay, and shades every pixel by the way it faces.
function clay(p,parts,paint,edge){
 Z.fill(0)
 let x0=W,x1=0,y0=149,y1=0
 const ball=(x,y,r,along=0,tx=0,ty=1,flat=1)=>{
  x0=Math.min(x0,x-r);x1=Math.max(x1,x+r);y0=Math.min(y0,y-r*flat);y1=Math.max(y1,y+r*flat)
  for(let j=Math.max(0,Math.ceil(y-r*flat));j<=Math.min(149,y+r*flat);j++)for(let i=Math.max(0,Math.ceil(x-r));i<=Math.min(W-1,x+r);i++){
   const dx=i-x,dy=(j-y)/flat,h=r*r-dx*dx-dy*dy,k=j*W+i
   if(h>Z[k]){Z[k]=h;S[k]=along+dx*tx+dy*ty;V[k]=dy*tx-dx*ty;R[k]=r}
  }
 }
 for(const q of parts){
  if(typeof q[0]==='number'){ball(...q);continue}
  let along=0
  for(let i=0;i<q.length-1;i++){
   const [a,b,c,d]=[q[Math.max(0,i-1)],q[i],q[i+1],q[Math.min(q.length-1,i+2)]],m=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/2)
   const [A,B,C]=[0,1,2].map(e=>[c[e]-a[e],2*a[e]-5*b[e]+4*c[e]-d[e],3*b[e]-a[e]-3*c[e]+d[e]])
   for(let k=0;k<m;k++){
    const t=k/m,at=(e,[f,g,h])=>b[e]+.5*(f*t+g*t*t+h*t**3),to=([f,g,h])=>f+2*g*t+3*h*t*t,l=Math.hypot(to(A),to(B))
    ball(at(0,A),at(1,B),at(2,C),along,to(A)/l,to(B)/l);along+=l/2/m
   }
  }
 }
 x0=Math.max(1,Math.floor(x0));x1=Math.min(W-1,x1+1);y0=Math.max(1,Math.floor(y0));y1=Math.min(149,y1+1)
 for(let y=y0-1;y<=y1;y++)for(let k=y*W+x0-1;k<=y*W+x1;k++)Z[k]=Math.sqrt(Z[k])
 const q={}
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
  const k=y*W+x
  if(!Z[k])continue
  const l=Z[k-1],m=Z[k+1],n=Z[k-W],o=Z[k+W],gx=(l||Z[k])-(m||Z[k]),gy=(n||Z[k])-(o||Z[k]),g=Math.sqrt(gx*gx+gy*gy+4)
  q.x=x;q.y=y;q.nx=gx/g;q.ny=gy/g;q.s=S[k];q.v=Math.asin(Math.max(-1,Math.min(1,V[k]/R[k])))*R[k];q.top=!n;q.bottom=!o
  p.dot(x,y,paint(q))
  if(edge){if(!l)p.dot(x-1,y,edge);if(!m)p.dot(x+1,y,edge);if(!n)p.dot(x,y-1,edge);if(!o)p.dot(x,y+1,edge)}
 }
}
const ramp=(colors,tone,x,y)=>{const i=Math.floor(tone);return colors[Math.max(1,Math.min(colors.length-1,speck(x,y,(tone-i-.5)*2.4+.5)?i+1:i))]}
const hide=(size,shift=0)=>({x,y,nx,ny,s,v,top,bottom})=>{
 if(top)return HIDE[1]
 if(bottom&&ny>.3)return HIDE[9]
 let tone=4.6+ny*(ny>0?5:2.7)-nx*.5+shift
 const row=Math.floor(v/size),a=s/(size*1.5)+(row&1)/2,f=(a-Math.floor(a))*2-1,g=v/size-row+f*f*.75
 if(g>1)tone+=tone>5.5?1.3:-1
 else if(g>.78)tone+=tone>5.5?-1:1
 return ramp(HIDE,tone,x,y)
}
const bone=({x,y,ny,s,top})=>top?BONE[0]:ramp(BONE,3+ny*(ny>0?5:2.5)+(Math.floor(s/4)%2?.8:0),x,y)

function cave(p){
 for(let y=-50;y<112;y++)for(let x=0;x<W;x++){
  const d=Math.sqrt(((x-200)/290)**2+((y-84)/(y<84?125:70))**2),near=Math.max(0,1-Math.sqrt((x<200?x-34:x-372)**2/1500+(y-74)**2/4600)),
   t=Math.max(0,Math.min(6.99,Math.max(7-d*6,1.5+near*3.6)+Math.sin(x*.09+y*.04)*.18)),i=Math.floor(t)
  p.dot(x,y,CAVE[Math.min(7,speck(x,y,(t-i-.5)*2+.5)?i+1:i)])
 }
 // The crater, open to the evening.
 for(let y=-50;y<-14;y++){
  const w=52*Math.sqrt(1-((y+50)/37)**2)+4*Math.sin(y*.9)
  p.box(206-w-5,y,2*w+10,1,CAVE[1]);p.box(206-w-3,y,2*w+6,1,'3a4a5e');p.box(206-w,y,2*w,1,y<-38?'1f4a63':y<-27?'2f6b7b':'5a9a94')
 }
 for(let i=0;i<16;i++)p.dot(168+noise(i,3)*78,-49+noise(i,4)*18,'cfeadf')
 for(const [x,w,c] of [[62,20,3],[338,22,3],[104,15,2],[354,12,2],[24,24,2],[384,26,2]]){
  for(let y=-50;y<98;y++){
   const r=Math.round(w*(.34+.42*((y-36)/60)**2)+noise(y>>2,x)*2),e=x<200?1:-1
   p.box(x-r,y,2*r+1,1,CAVE[c]);p.box(e>0?x+r-4:x-r+2,y,3,1,CAVE[c+1]);p.box(e>0?x+r-1:x-r,y,2,1,CAVE[c+3])
  }
 }
 for(const [x,y,w,h,c] of [[84,-50,26,92,3],[122,-50,30,66,2],[150,-50,20,54,3],[262,-50,22,52,3],[290,-50,30,62,2],[322,-50,24,88,3]])
  spike(p,x,y,w,h,CAVE[c],CAVE[c+3])
 // Somebody once lived and worked in these walls.
 for(const [x,y] of [[60,30],[65,30],[62,40],[337,26],[342,26],[334,37],[341,48],[105,46],[106,58]]){p.box(x-1,y-1,3,4,CAVE[1]);p.box(x,y,1,3,'ffc05a')}
 for(const [x0,x1,y] of [[70,98,52],[70,98,53]])for(let x=x0;x<=x1;x++){
  const h=y+Math.round(5*Math.sin((x-x0)/(x1-x0)*Math.PI));p.dot(x,h,y===52?CAVE[6]:CAVE[1]);if(x%4===0)p.box(x,h-3,1,3,CAVE[1])
 }
 for(const [x,w,y0,y1] of FALLS){
  for(let y=y0;y<y1;y++){
   const wide=Math.round(Math.sin(y*.05+x)*1.4+Math.max(0,y-66)**1.6*.02),bend=Math.round(Math.sin(y*.07+x)*1.2)
   for(let i=-1-wide;i<=w+wide;i++){
    const e=Math.min(i+1+wide,w+wide-i)
    p.dot(x+i+bend,y,e<1?'6e1c1a':FALL[wrap(noise(i,x)*10-y/(5+noise(i,x+1)*5)+Math.sin(y*.05+i),10)])
   }
  }
  for(let j=-3;j<=3;j++){
   const r=Math.round((w*.9+5)*Math.sqrt(1-(j/3.4)**2));for(let i=-r;i<=r;i++)p.dot(x+w/2+i,y1+2+j,LAVA[wrap(Math.sin(i*.3+j)*2+Math.abs(i)*.3+j,12)])
  }
  // A ledge in its way.
  const y=x<200?22:12;p.poly(CAVE[1],x-7,y+7,x-5,y,x+w+4,y-2,x+w+8,y+5,x+w/2,y+11);p.line(x-5,y,x+w+4,y-2,'f07322');p.line(x-6,y+7,x+w/2,y+11,CAVE[4])
 }
}
function spike(p,x,y,w,h,dark,lit){
 const n=Math.sign(200-x)
 for(let j=0;j<h;j++){
  const r=Math.round(w/2*(1-j/h)**1.4+(j<h-4?noise(j>>2,x)*2:0))
  p.box(x-r,y+j,2*r+1,1,dark);p.box(n>0?x+r-1:x-r,y+j,2,1,lit)
 }
}
function dragon(p){
 const spine=(q,c,edge)=>{for(const [x,y,dx,dy,w] of q){p.poly(c,x-dy*w,y+dx*w,x+dx,y+dy,x+dy*w,y-dx*w);p.line(x-dy*w,y+dx*w,x+dx,y+dy,edge)}}
 // The far wing, then the tail, the body and the near wing.
 p.poly(WING[3],236,30,214,-14,206,-20,204,-12,160,-10,128,6,134,12,118,28,150,60)
 for(const [x,y] of [[160,-10],[128,6],[118,28]]){p.line(206,-14,x,y,WING[2],2);p.line(206,-15,x,y-1,WING[1])}
 const arc=(cx,cy,rx,ry,from,to,n,long)=>Array.from({length:n},(_,i)=>{
  const a=from+(to-from)*i/(n-1),h=long*(.7+.3*Math.sin(i/(n-1)*Math.PI))
  return [cx+rx*Math.cos(a),cy+ry*Math.sin(a),Math.cos(a)*h,Math.sin(a)*h,.42]
 })
 spine([[118,68,-6,-7,.5],[104,72,-5,-8,.5],[90,76,-4,-8,.5]],HIDE[4],HIDE[2])
 clay(p,[[[160,78,20],[130,83,16],[104,86,12],[82,88,9],[66,84,7],[58,74,5],[62,66,3]]],hide(5,.2))
 p.poly(INK,64,69,53,63,58,47,70,58,67,68);p.poly(HIDE[5],64,67,55,62,59,50,68,58,66,67);p.poly(HIDE[3],59,50,63,66,55,62);p.line(59,50,64,66,HIDE[1])
 p.line(67,59,65,67,HIDE[8])
 spine(arc(230,74,90,60,-2.5,-1.05,11,13),HIDE[4],HIDE[2])
 clay(p,[[232,76,88,0,0,1,.68],[172,78,33,0,0,1,.9]],hide(7))
 wing(p)
 spine(arc(284,60,42,44,-2.3,.35,11,11),HIDE[4],HIDE[2])
 clay(p,[[[256,34,20],[282,30,23],[312,42,22],[322,64,19],[306,84,16],[270,90,15],[240,86,14]]],hide(6))
 head(p)
}
function wing(p){
 const [wx,wy]=[240,8],tips=[[132,46],[138,66],[160,80],[192,86],[226,80]],elbow=[262,40]
 // Skin between the fingers: dark where it folds in, glowing where the lava shines through.
 for(let i=1;i<tips.length;i++){
  const [a,b]=[tips[i-1],tips[i]],mx=(a[0]+b[0])/2+7,my=(a[1]+b[1])/2-7
  const A=Math.atan2(a[1]-wy,a[0]-wx),B=Math.atan2(b[1]-wy,b[0]-wx)
  for(let y=wy;y<90;y++)for(let x=128;x<=wx;x++){
   const g=(Math.atan2(y-wy,x-wx)-A)/(B-A)
   if(g<0||g>1)continue
   const [c,d,e]=g<.5?[a,[mx,my],g*2]:[[mx,my],b,g*2-1],out=Math.hypot(c[0]+(d[0]-c[0])*e-wx,c[1]+(d[1]-c[1])*e-wy),u=Math.hypot(x-wx,y-wy)/out
   if(u>1)continue
   const tone=u>1-1.6/out?7:1.6+Math.sin(g*Math.PI)**.7*(1.2+u*u*3.4)-(g<.25?1:0)+(y-40)*.012
   p.dot(x,y,ramp(WING,tone,x,y))
  }
 }
 p.poly(WING[3],wx,wy,...tips[4],...elbow)
 for(const [x,y] of tips){p.line(wx,wy,x,y,WING[1],2);p.line(wx,wy-1,x,y-1,WING[0]);p.poly(BONE[6],x-1,y-2,x-3,y+3,x+2,y)}
 p.line(wx,wy,...elbow,WING[1],5);p.line(wx+2,wy,elbow[0]+2,elbow[1],WING[0],1)
 clay(p,[[[241,10,4],[234,3,3],[232,-6,1]]],bone,'1d1430')
}
const [X,Y]=[140,51],INK='0f1a2a'
function head(p){
 const at=q=>q.map(([x,y,r])=>[x+X,y+Y,r]),near=hide(5,-.2)
 clay(p,[[[296,74,13],[276,86,8],[264,90,6]],[[276,86,6],[258,91,4]],[[280,89,6],[272,94,4]]],hide(5),INK)
 for(const [x,y] of [[250,91],[262,94],[275,95]])clay(p,[[[x+4,y,3],[x-1,y+1,2.4],[x-5,y+4,1]]],bone,INK)
 clay(p,[at([[84,4,5],[98,-5,4],[112,-18,2.4],[118,-28,1]])],q=>{q.ny-=.25;return bone(q)},INK)
 clay(p,[at([[86,28,7],[100,26,4],[114,17,1]]),at([[84,36,6],[96,37,3.4],[106,32,1]]),at([[88,19,6],[102,13,3.6],[114,3,1]])],bone,INK)
 clay(p,[at([[13,38,3.5],[32,41,4.5],[58,40,8],[80,33,11]]),at([[20,41,3],[17,45,1]]),at([[34,43,3],[31,48,1]]),at([[50,44,3],[48,50,1]])],hide(4,.6),INK)
 clay(p,[at([[22,15,4],[19,7,2.6],[12,0,1]])],bone,INK)
 clay(p,[at([[13,27,6.5],[28,25,9],[44,20,12],[62,18,16],[78,20,16]]),at([[10,22,6.5]])[0],at([[66,27,15]])[0]],q=>q.x<X+34?smooth(q):near(q),INK)
 for(const [x,h] of [[12,5],[18,3],[25,4],[32,3],[40,4],[47,3]]){
  const y=Y+34+(x>24?1:0)
  for(let j=0;j<h;j++)p.box(X+x-(h-j>>1),y+j,Math.max(1,h-j),1,BONE[j<h-2?0:5])
 }
 p.poly(INK,X+5,Y+20,X+8,Y+18,X+13,Y+19,X+12,Y+22,X+8,Y+23);p.box(X+8,Y+21,3,1,HIDE[8])
 eye(p,0,0)
 clay(p,[at([[81,2,5.5],[92,-4,5.4],[106,-7,4.4],[120,-20,2.6],[126,-33,1]])],bone,INK)
 clay(p,[at([[34,12,2],[46,7,4],[60,4,5],[76,4,5],[86,8,3]])],hide(4,-.6),INK)
}
const smooth=({x,y,ny,s,top,bottom})=>top?HIDE[1]:bottom?HIDE[9]:ramp(HIDE,4.3+ny*(ny>0?5.4:2.6)+(Math.floor(s/5)%2?.5:0),x,y)
// open goes from 0 to 1, look from -1 (left) to 1.
function eye(p,open,look){
 const x=X+53,y=Y+20,up=Math.round(6*open)
 p.oval(x,y,12,7,INK);p.oval(x,y,11,6,HIDE[3])
 p.oval(x,y-1,10,4,HIDE[2]);p.box(x-6,y-5,12,1,HIDE[0]);p.box(x-8,y-4,16,1,HIDE[1])
 if(!open){
  for(let i=-11;i<=11;i++){const j=Math.round(4*Math.sqrt(1-(i/12)**2));p.box(x+i,y+j-1,1,2,INK);p.dot(x+i,y+j+1,HIDE[Math.abs(i)<8?9:8])}
  for(const i of [-8,-3,3,8])p.box(x+i+Math.sign(i),y+5-(Math.abs(i)>5?2:0),1,2,INK)
  return
 }
 for(let j=-up;j<=Math.min(5,up+1);j++){
  const w=Math.round(11*Math.sqrt(1-(j/(up+1.3))**2))
  p.box(x-w,y+j,2*w+1,1,'2b4a12');if(w>1)p.box(x-w+1,y+j,2*w-1,1,j<-up*.4?'9ad83a':'d8f75a')
  const c=Math.round(x+look*6),r=Math.max(0,5-Math.abs(j))
  if(r)p.box(c-r,y+j,2*r+1,1,j<0?'5fb52c':'8fd634')
  if(Math.abs(j)<6)p.box(c-(Math.abs(j)<3?1:0),y+j,Math.abs(j)<3?3:1,1,'0b1420')
 }
 if(open>.6)p.box(x+Math.round(look*6)-4,y-3,2,2,'fbffe0')
}
function ground(p){
 const ids=new Int32Array(38*(W+1)),gaps=new Float32Array(ids.length)
 for(let y=113;y<151;y++)for(let x=0;x<=W;x++)stone(x,y,ids,gaps,(y-113)*(W+1)+x)
 for(let y=88;y<150;y++)for(let x=0;x<W;x++){
  const off=Math.abs(x-200),shore=100+(off<72?12*(1-(off/72)**2)**.75+Math.sin(x*.4)+Math.sin(x*.17)*.8:0)
  if(y>99&&y<shore){
   const n=Math.sin(x*.05+y*.3)*2+Math.sin(x*.021-y*.5)*3+Math.sin(x*.13+y)*.8+y*.6
   p.dot(x,y,LAVA[wrap(n,12)]);continue
  }
  if(y<100&&(y<96+Math.sin(x*.3)+Math.sin(x*.11)*1.2))continue
  if(y<100){p.dot(x,y,off<62&&y===99?'b8401c':'1f1020');continue}
  if(y<113+Math.max(0,off-104)*.36){p.dot(x,y,(y+Math.round(noise(x>>5,y>>2)*3))%5?'251528':'1c1020');continue}
  const n=(y-113)*(W+1)+x,id=ids[n],gap=gaps[n]
  const warm=Math.max(0,Math.min(4,Math.floor((132-y)/26-off/260+(gap<.13?.8:0)+noise(id)*.8+.9)))
  p.dot(x,y,id!==ids[n+1]||id!==ids[n+W+1]||y>132&&gap<.05?CRACK:['1a0f1f','251528','331b2e','4a2434','6b2f37'][warm])
 }
 // Two streams run from the pools to the lake.
 for(const [x0,y0,x1,y1,n] of [[-6,103,132,106,4],[404,102,268,107,5]])for(const lit of [0,1])for(let i=0;i<=140;i++){
  const u=i/140,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u+Math.sin(u*9+n)*2.4
  if(lit)p.box(x-1,y,2,1,LAVA[wrap(x0<0?-i/5:-i/5+4,12)]);else p.box(x-1,y,3,2,'5c1f24')
 }
 for(const x of [92,308])seal(p,x)
 front(p)
}
// Six-sided basalt columns, cut flat, with a channel of fire around the top.
function seal(p,x){
 p.ring(x,{top:'5d4854',light:'7f5d62',rim:'4a3041',side:'2b1a2b',dark:'0d0612'})
 const lit=x<200?1:-1
 for(let i=-60;i<=60;i++){
  const y=124+Math.round(13*Math.sqrt(1-(i/62)**2)),k=wrap(i+3,9),glow=i*lit>8
  p.box(x+i,y-1,1,3+Math.round(noise(Math.floor((i+3)/9),x)*2),k?glow?'8a4a48':'5a3c4a':'160b17')
  p.box(x+i,y+2,1,3,k?k<3&&!glow||k>6&&glow?'4a3041':'2f1d30':'160b17')
  p.box(x+i,y+5,1,2,k?glow?'6b2f37':'2b1a2b':'c4431c')
 }
 for(let i=-60;i<=60;i++){const y=121+Math.round(12*Math.sqrt(1-(i/60.5)**2));if(i*lit>14)p.dot(x+i,y,i%9?'d98a5a':'7f5d62');else if(i%9)p.dot(x+i,y,'977073')}
 for(let k=0;k<12;k++){const a=k*Math.PI/6+.26;p.line(x+50*Math.cos(a),121+8.6*Math.sin(a),x+59*Math.cos(a),121+11.6*Math.sin(a),'3f2b3a')}
 for(let k=0;k<420;k++){const a=k/420*Math.PI*2;p.dot(x+48*Math.cos(a),121+8*Math.sin(a),LAVA[wrap(k/420*36,12)])}
 p.oval(x,121,45,6,'544050');p.oval(x,121,43,6,'614b56')
}
function front(p){
 const near='0b0510',rock='1d1020',rim='e0651f'
 for(const [x,w,h] of [[-2,44,78],[24,26,62],[52,20,52],[402,46,74],[372,28,64],[344,18,51]]){
  for(let j=0;j<h;j++){
   const r=Math.round(w/2*(1-j/h)**1.2+(j<h-5?noise(j>>2,x)*3:0)),e=x<200
   p.box(x-r,j-50,2*r+1,1,near);p.box(e?x+r-3:x-r+1,j-50,3,1,rock);if(j>12)p.box(e?x+r:x-r,j-50,1,1,j>h*.55?rim:'8a3322')
  }
 }
 const chain=(x,y1)=>{
  for(let y=-50;y<y1;y+=5){p.box(x-1,y,3,4,near);p.dot(x,y+1,'5a2a2c');p.dot(x,y+2,'5a2a2c');p.box(x,y+4,1,1,near);p.box(x+(x<200?1:-1),y+1,1,2,'b8542c')}
 }
 chain(41,34);chain(361,26)
 p.poly(near,38,33,45,33,45,38,41,42,36,39,38,39,41,40,43,37);p.box(355,25,12,3,near);p.box(357,28,8,5,near);p.box(355,25,2,1,rim)
 // An anvil somebody left behind, with a blade that never cooled.
 p.poly(near,-4,150,-4,141,12,139,29,143,40,150);p.line(12,139,29,143,'8a3322');p.line(29,143,40,150,'8a3322')
 const metal={a:'6d5560',b:'c09a8c',c:'4a3446',d:'33223a',r:'f07322'}
 p.art([' bbbbbbbbbbbbbbbbbb        ','baaaaaaaaaaaaaaaaabbbbbbb  ','aaaaaaaaaaaaaaaaaaaaaaaaarr','accccccccccccccccccccccrr  ',' cccccccccccccccccccrr     ',
  '   ddccccccccccrrr         ','      dcccccccr            ','      dcccccccr            ','      dcccccccr            ','     ddccccccccr           ',
  '   dccccccccccccar         ','  aaaaaaaaaaaaaaaar        ','  ccccccccccccccccr        '],metal,1,128)
 p.box(5,126,15,1,'ffe37b');p.box(5,127,15,1,'ff9f31');p.box(20,127,4,1,'ffe37b');p.box(3,125,2,4,'c09a8c');p.box(0,126,3,2,'6d5560')
 p.poly(near,404,150,404,140,392,138,378,144,370,150);p.line(392,138,378,144,'8a3322');p.line(378,144,370,150,'8a3322')
 for(let j=0;j<24;j++){p.box(388-j*.4,122+j,4,1,j%5?'4a3038':'7a4a42');p.box(388-j*.4,122+j,1,1,'f07322')}
 p.art(['  bbbbbbbbbbbbbbbbbb  ',' raaaaaaaaaaaaaaaaaab ','raacaaaaaaaaaaaaaacaab','raacccccccccccccccccaa','raaccccaccaccaccccccaa','rccccccaccaccacccccccd',
  'rccccccaccaccacccccccd','rccdccccccccccccccdccd','rrdddddddddddddddddddd',' rrrrrrrrrrrrddddddd  '],metal,376,113)
}
// Which stone each place belongs to, and how far it is from the next one.
function stone(x,y,ids,gaps,n){
 const u=(x-200)*2.3/(y-72)+40,v=330/(y-72)
 let a=9,b=9,id=0
 for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){
  const cx=Math.floor(u)+i,cy=Math.floor(v)+j,d=(cx+.15+noise(cx,cy)*.7-u)**2+(cy+.15+noise(cx+99,cy)*.7-v)**2
  if(d<a){b=a;a=d;id=cx*31+cy}else if(d<b)b=d
 }
 ids[n]=id;gaps[n]=Math.sqrt(b)-Math.sqrt(a)
}
function flow(p,t){
 const heat=HEAT.map(color),crack=color(CRACK),step=Math.floor(t/130),fast=Math.floor(t/70)
 const to=new Map([...LAVA.map((c,i)=>[color(c),color(LAVA[(i+step)%12])]),...FALL.map((c,i)=>[color(c),color(FALL[(i+fast)%10])])])
 const pass=(x0,y0,w,h)=>{
  for(let y=y0;y<y0+h;y++)for(let x=x0;x<Math.min(W,x0+w);x++){
   const i=(y+50)*W+x,c=p.pixels[i]
   if((c&255)<0x8e)continue
   if(c===crack)p.pixels[i]=heat[Math.round(2.5+1.7*Math.sin(x*.035+y*.09-t/1100)+.7*Math.sin(x*.05-t/2300))]
   else{const n=to.get(c);if(n!==undefined)p.pixels[i]=n}
  }
 }
 for(const [x,w,y0,y1] of FALLS)pass(x-3,y0,w+6,y1-y0)
 pass(0,97,W,53)
}
const breath=t=>{const q=t%5600/5600;return q<.42?.5-.5*Math.cos(q/.42*Math.PI):.5+.5*Math.cos((q-.42)/.58*Math.PI)}
// Its side rises by stretching the finished picture upwards, column by column.
function breathe(p,t){
 const up=3.4*breath(t)
 if(up<.4)return
 for(let x=126;x<338;x++){
  const over=x<208?62:x<262?64-(x-208)*.7:62,most=up*Math.sin((x-126)/212*Math.PI)**.8
  if(most<.5)continue
  const q=p.pixels
  for(let y=-34;y<over;y++){
   const d=Math.round(most*Math.min(1,(y+34)/20,(over-y)/40))
   if(d)q[(y+50)*W+x]=q[(y+50+d)*W+x]
  }
 }
}
const puff=(p,x,y,r,c,light=c)=>{p.oval(x,y,r,Math.max(1,Math.round(r*.8)),c);if(r>2)p.oval(x+1,y+1,r-2,Math.round(r*.8)-2,light)}
function wake(p,t){
 const s=(t+6000)%19000-14500,ease=(a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)))
 const out=(t%5600/5600-.45)/.5
 if(out>0&&out<1)for(let i=0;i<3;i++){const a=out*1.3-i*.16;if(a>0&&a<1)puff(p,X+4-a*13,Y+20-a*a*9,1+Math.round(a*2),a<.4?'8a5560':a<.75?'6f3f4e':'5b3040')}
 if(s<0||s>5200)return
 const open=s<2900?ease(0,420):1-ease(2900,3250)
 if(open>0)eye(p,Math.max(.1,open),-ease(420,700)+2*ease(1500,2050)-ease(2600,2900))
 for(let i=0;i<9;i++){
  const a=(s-3300-i*70)/1500
  if(a<=0||a>=1)continue
  const [dark,light]=a<.12?['e87b2c','ffc05a']:a<.3?['b0706a','d69a86']:a<.65?['7d525e','9c6d73']:['65404c','7d525e']
  puff(p,X+4-a*(26+noise(i,60)*16),Y+19-a*(10+noise(i,61)*22),Math.round(1+Math.sin(a*Math.PI)*(3+noise(i,62)*3)),dark,light)
 }
}
function bubbles(p,t){
 for(let i=0;i<6;i++){
  const long=2600+i*430,n=Math.floor(t/long+i*.37),a=t/long+i*.37-n,x=Math.round(152+noise(n,i)*96),y=103+Math.round(noise(n,i+20)*5)
  if(a<.45){
   const r=Math.ceil(a*9);p.oval(x,y,r,Math.ceil(r*.6),'ed5e1d');p.oval(x,y-1,Math.max(1,r-1),Math.ceil(r*.5),'ffc648');p.dot(x-1,y-Math.ceil(r*.5),'fff3b0')
  }
  else if(a<.7){
   const b=(a-.45)/.25,w=Math.round(4+b*6)
   p.box(x-w,y,2,1,'ffe37a');p.box(x+w-1,y,2,1,'ffe37a');p.box(x-w+3,y+1,2*w-5,1,'ffa02f')
   for(const k of [-1,0,1])p.box(x+k*b*7,y-Math.sin(b*Math.PI)*(9-Math.abs(k)*3),b<.6?2:1,b<.6?2:1,b<.5?'ffe37a':'f97d22')
  }
 }
 for(const [x,w,,y] of FALLS)for(let i=0;i<4;i++){
  const a=(t/700+i/4+x*.1)%1;if(a<.75)p.oval(x+w*(.15+.7*noise(i,x))+(i-1.5)*a*3,y-a*5,Math.round(2+a*w*.12),Math.round(1+a),a<.4?'ffc05a':'f07323')
 }
}
function embers(p,t){
 for(let i=0;i<44;i++){
  const long=4200+noise(i,30)*5200,n=Math.floor(t/long+noise(i,31)),a=t/long+noise(i,31)-n,side=noise(n,i+32),x=i%4?i%2?side*120:280+side*120:140+side*120
  const y=112-a*(70+noise(i,33)*110),X=x+Math.sin(a*7+i)*7+a*8
  if(y<-50||a>.94)continue
  p.box(X,y,i%5||a>.5?1:2,i%5||a>.5?1:2,a<.25?'ffe08a':a<.55?'ffa02f':a<.8?'d8481c':'8a2622')
 }
}
export default {
 id:'forge',name:"Dragon's Forge",
 still(p){cave(p);dragon(p);ground(p)},
 live(p,t){
  breathe(p,t);flow(p,t);wake(p,t);bubbles(p,t);embers(p,t)
 }
}
