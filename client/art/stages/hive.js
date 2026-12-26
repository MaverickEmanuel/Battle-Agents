// The Great Hive: the queen of the swarm on her throne, in a cathedral of honeycomb.
import {createPen,noise} from './pen.js'

const X=200,Y=42,TAU=Math.PI*2
const both=draw=>{draw(-1);draw(1)}
const ease=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
const hexagon=(x,y,r,squash=1)=>[0,1,2,3,4,5].flatMap(i=>[x+r*Math.sin(i*TAU/6),y-r*squash*Math.cos(i*TAU/6)])
// The hive is a tunnel. A place on its wall is an angle and a distance from the eye.
const wall=(a,z)=>[X+125*Math.cos(a)/z,Y+100*Math.sin(a)/z]
// From the window outwards: edge in the light, wax, inside of a cell, its bottom, honey, honey in the light
const LIGHT=[
 ['e89a35','cf7c28','b8661f','a35620','dc8a28','f7b440'],
 ['d5873a','b5682f','9c5229','85452b','d07d28','f5ab3c'],
 ['b06c42','8f4f38','7b4133','693638','b9672b','e6963a'],
 ['93564a','74403f','633540','532c40','9c5034','cf7c3a'],
 ['774550','5b2f48','4a2644','3d1f42','7c3f42','b0633f'],
 ['5a3458','432651','361e49','2b1840','5c3049','8a4a4c']]
const N=26,CELL=TAU/N/Math.sqrt(3)
const CELLS=[]
for(let row=8;row>=0;row--)for(let n=0;n<N;n++){
 const a=(n+row%2/2)*TAU/N,z=.42+row*CELL*1.5,[x,y]=wall(a,z),kind=noise(row*N+n,4)
 const tone=LIGHT[Math.min(5,Math.max(0,Math.floor((Math.hypot((x-X)/1.25,y-Y)-48)/20)))]
 const shape=(size,out=1)=>[0,1,2,3,4,5].flatMap(i=>{const [x,y]=wall(a+size*CELL*Math.sin(i*TAU/6),z+size*CELL*Math.cos(i*TAU/6));return [X+(x-X)*out,Y+(y-Y)*out]})
 // Only these can light up later, because nothing stands in front of them.
 const free=y<96&&x>24&&x<376&&(Math.abs(x-X)>84||y<-16)
 CELLS.push({row,n,tone,kind,shape,free,core:shape(.5,.96)})
}
function comb(p){
 for(const {tone,kind,shape,core} of CELLS){
  p.poly(tone[1],...shape(1.04))
  p.poly(tone[0],...shape(.96,.985))
  if(kind<.2){p.poly(tone[4],...shape(.8));p.poly(tone[5],...core)}
  else if(kind<.45){p.poly(tone[1],...shape(.8));p.poly(tone[2],...shape(.62,1.02))}
  else{p.poly(tone[2],...shape(.8));p.poly(tone[3],...shape(.66,1.05))}
 }
}
function glass(p){
 p.poly('5c2a33',...hexagon(X,Y,65));p.poly('8a3d22',...hexagon(X,Y,63));p.poly('ffc744',...hexagon(X,Y,60));p.poly('a8521f',...hexagon(X,Y,57))
 for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
  const x=X+(i+(j&1)/2)*18,y=Y+j*15.6,d=Math.hypot(x-X,y-Y)
  if(d>50)continue
  p.poly(d<36?'ffdb70':'ffc040',...hexagon(x,y,9.4))
  p.poly(d<36?'fff0a0':'ffdb70',...hexagon(x-1,y-1.5,5.5))
 }
}
const LAKE=[[74,'ffd866'],[92,'fbbf47'],[101,'f0a030'],[111,'dd8527'],[122,'c06a28'],[134,'a0522f'],[144,'7f4034']]
const shore=y=>(y-Y)*1.32+3*Math.sin(y*.24)+2*Math.sin(y*.6)
function lake(p){
 for(let y=74;y<150;y++){
  const w=shore(y),c=LAKE.findLast(([from])=>y>=from)[1]
  p.box(X-w,y,2*w+1,1,c)
  both(s=>{p.box(X+s*(w+1)-1,y,3,1,y<104?'8a4a26':'4b2745');p.box(X+s*(w-2)-1,y,3,1,y<96?'fff0a0':y<112?'ffd45e':'e89a35')})
 }
}
// Wax banks for the rest of the team
function banks(p){
 both(s=>{
  const x=v=>s<0?v:399-v,shape=(c,...at)=>p.poly(c,...at.map((v,i)=>i%2?v:x(v)))
  shape('3a1d45',0,120,104,118,98,132,84,150,0,150)
  shape('6b3440',0,112,104,114,100,126,70,140,0,144)
  for(let i=0;i<11;i++){const long=3+Math.round(noise(i,7)*8),at=x(22+i*6.4),y=142-i*1.7;p.box(at-2,y-4,4,long+4,'6b3440');p.box(at-1,y+long,2,2,'6b3440')}
  shape('f0a540',0,104,52,104,80,108,104,114,100,120,70,133,0,137)
  shape('b56f45',0,106,52,106,78,110,101,115,97,119,68,131,0,135)
  for(let j=0;j<5;j++)for(let i=0;i<8;i++)p.poly('c98350',...hexagon(x(4+i*13+(j&1)*6.5),109+j*5.6,6,.5))
 })
}
// The arch at the front, dark against the light
const pillar=y=>(y<0?16+(-y/6.4)**2*1.5:y<112?16-9*Math.sin(y/112*Math.PI/1.5):8+((y-112)/7.5)**2)+1.4*Math.sin(y*.11)
const DRIPS=[[17,-2,28,5],[31,-14,24,4],[45,-22,52,6],[60,-29,26,4],[76,-35,42,6]]
function arch(p){
 both(s=>{
  const x=(v,w)=>s<0?v:400-v-w
  for(const [at,y0,long,w] of DRIPS){
   for(let j=-16;j<long;j++){
    const wide=Math.round(w+8*Math.max(0,1-(j+16)/26)**2-(w-3)*Math.sin(Math.max(0,j)/long*Math.PI*.85)),left=x(at-(wide>>1),wide)
    p.box(left,y0+j,wide,1,'5a2a33');p.box(left+1,y0+j,wide-2,1,'a8521f');p.box(left+(s<0?wide-2:1),y0+j,1,1,'f0a540')
   }
   const r=(w>>1)+1;p.oval(x(at,1),y0+long,r,r+1,'5a2a33');p.oval(x(at,1),y0+long,r-1,r,'c06a28');p.oval(x(at,1)+(s<0?1:-1),y0+long-1,r-2,r-2,'f0a540');p.box(x(at+1,1),y0+long-2,1,2,'fff0a0')
  }
  for(let y=-50;y<150;y++){const w=Math.round(pillar(y));p.box(x(0,w),y,w,1,'25112f');p.box(x(w-2,2),y,2,1,y>104?'e89a35':'8a4a26')}
  for(let j=-4;j<15;j++)for(let i=0;i<9;i++){
   const hx=i*17+(j&1)*8.5-4,hy=j*14.7
   if(hx+11>pillar(hy-7)||hx+11>pillar(hy+7))continue
   p.poly('3d2149',...hexagon(x(hx,1),hy,9.3));p.poly(noise(i,j)<.2?'8a4636':'2f1739',...hexagon(x(hx,1),hy,7.4))
  }
 })
}
const GLOVE=[
'.....kkkkk....',
'...kkrrrrrkk..',
'..krrrrrpprrk.',
'.kkrrrrrrpprrk',
'krrkrrrrrrprrk',
'krrRkrrrrrrrrk',
'kRrrRkrrrrrrRk',
'.kRrrkrrrrrRRk',
'..kRRkrrrrRRk.',
'...kkRRRRRRRk.',
'....kkkkkkkk..',
'...kwwwwwwwWk.',
'...kwwwwwwWWk.',
'....kkkkkkkk..']
function queen(p){
 both(s=>{
  const x=v=>X+s*v,wing=(c,...at)=>p.poly(c,...at.map((v,i)=>i%2?v:x(v))),vein=(a,b,c,d)=>p.line(x(a),b,x(c),d,'c9701f')
  wing('7a3324',4,58,14,33,32,15,46,4,57,4,62,12,56,32,41,50,16,61)
  wing('ffbf4a',6,56,16,35,33,17,46,6,56,6,60,12,54,31,39,48,17,59)
  wing('ffd87a',16,38,30,19,46,8,54,8,43,18,32,31,17,48)
  vein(12,54,56,10);vein(24,41,36,17);vein(36,30,47,10);vein(26,41,46,41);vein(38,28,55,27)
  wing('7a3324',6,60,28,53,48,52,58,59,54,72,36,78,14,71)
  wing('e8962e',8,61,28,55,47,54,56,60,52,70,35,76,15,69)
  wing('ffbf4a',10,61,28,56,46,55,52,58,34,63,14,65)
  vein(12,62,53,61);vein(28,62,38,74);vein(38,61,50,69)
 })
 // The throne
 for(const [y,w,h] of [[84,34,8],[92,42,8],[100,52,9]]){
  p.box(X-w,y,2*w,h,'4a2033');p.box(X-w,y,2*w,2,'f2a93c');p.box(X-w,y+2,2*w,1,'a8521f')
  for(let i=-Math.floor(w/9);i<=Math.floor(w/9);i++)p.poly('6b3030',...hexagon(X+i*9,y+5.5,3))
 }
 // Her cloak
 p.poly('341a3e',X-13,54,X+13,54,X+24,66,X+33,96,X-33,96,X-24,66)
 both(s=>{
  p.poly('54295c',X+s*12,56,X+s*22,67,X+s*30,95,X+s*20,95,X+s*15,72)
  p.poly('74407a',X+s*20,66,X+s*24,72,X+s*30,95,X+s*26,95)
  p.line(X+s*13,54,X+s*24,66,'ffc744');p.line(X+s*24,66,X+s*33,96,'ffc744')
 })
 for(let y=60;y<97;y++){
  const u=(y-60)/37,w=Math.round(16*Math.sin(Math.PI*Math.min(1,.28+u*.72))**.8*(1-u*.25))
  for(let i=-w;i<=w;i++){
   const stripe=Math.floor((y+i*i*.018)/5)%2,edge=w-Math.abs(i)
   p.dot(X+i,y,edge<1?'2b1230':stripe?edge<3?'ffc744':edge<7?'d98a2a':'b0601f':edge<3?'6b3030':'3a1830')
  }
 }
 both(s=>{
  p.line(X+s*13,60,X+s*24,72,'2b1230',5);p.line(X+s*13,59,X+s*24,71,'8a4a26',2)
  p.box(X+s*30-4,78,9,20,'4a2033');p.box(X+s*30-4+(s>0?7:0),78,2,20,'f2a93c');p.oval(X+s*30,78,7,3,'8a3d22');p.oval(X+s*30,77,7,2,'f2a93c')
  p.art(GLOVE,{k:'2b1230',R:'8a1f3a',r:'c9303f',p:'ff8a6a',w:'fff0a0',W:'d9a24a'},X+s*31-7,63,{flip:s<0})
 })
 p.box(X-9,46,19,12,'3a1830')
 for(let i=-4;i<=4;i++){const y=59-Math.abs(i)*.8;p.oval(X+i*4,y,3,4,'a8521f');p.oval(X+i*4,y-1,2,3,'ffd45e')}
}
function head(p,lift,t){
 const y=Math.round(43-5*lift+.6*Math.sin(t/1500)),K='2b1230',awake=lift>.6
 both(s=>{
  const x=v=>X+s*v
  p.line(x(13),y-7,x(21),y-14,K,2);p.line(x(21),y-14,x(25),y-23,K,2);p.oval(x(25),y-25,2,2,K);p.box(x(25),y-26,1,2,'ffc744')
 })
 p.oval(X,y,20,12,K);p.oval(X,y,19,11,'a8521f');p.oval(X,y-1,17,9,'cf7c28');p.oval(X,y-4,14,5,'e2942f')
 both(s=>{
  const x=v=>X+s*v
  p.box(x(19),y-2,1,5,'ffd45e');p.box(x(18),y-5,1,3,'ffd45e')
  if(awake){
   p.poly(K,x(2),y+1,x(3),y-3,x(16),y-8,x(18),y+1,x(13),y+6,x(5),y+5)
   p.poly('fff6c8',x(5),y,x(14),y-4,x(16),y+1,x(12),y+4,x(6),y+4);p.box(x(8.5)-1,y-1,4,4,K);p.box(x(8.5),y-1,1,1,'ffffff')
  }else{
   p.poly('8a3d22',x(3),y-1,x(6),y-4,x(14),y-4,x(17),y+1,x(12),y+5,x(6),y+5)
   for(let i=3;i<=16;i++)p.box(x(i),y+2+Math.round(3*Math.sin((i-3)/13*Math.PI)),1,2,K)
  }
 })
 p.oval(X,y+8,7,2,K);both(s=>p.box(X+s*3-1,y+7,2,2,'fff0a0'))
 // The crown
 const top=y-9
 p.poly(K,X-15,top+3,X-19,top-13,X-9,top-7,X,top-19,X+9,top-7,X+19,top-13,X+15,top+3)
 p.poly(awake?'ffb52e':'d9862a',X-13,top+1,X-16,top-9,X-8,top-4,X,top-16,X+8,top-4,X+16,top-9,X+13,top+1)
 p.poly(awake?'ffe27d':'f5ab3c',X-13,top+1,X-16,top-9,X-11,top-6,X-9,top+1);p.poly(awake?'ffe27d':'f5ab3c',X-3,top+1,X-5,top-7,X,top-16,X,top+1)
 p.box(X-14,top,29,3,'a8521f');p.box(X-14,top,29,1,awake?'fff6c8':'ffc744')
 p.box(X-1,top-6,3,4,'c9303f');p.box(X-1,top-6,1,1,'ff8a6a');both(s=>p.box(X+s*9-1,top-3,2,3,'8a5fd0'))
 both(s=>p.oval(X+s*18,top-14,1,1,awake?'fff6c8':'ffc744'));p.oval(X,top-20,1,1,awake?'fff6c8':'ffc744')
}
function platform(p,x){
 p.ring(x,{top:'dba04f',light:'ffe08a',rim:'c97a2c',side:'8a4530',dark:'4a2440'})
 for(let j=-2;j<=2;j++)for(let i=-4;i<=4;i++){
  const hx=x+(i+(j&1)/2)*12,hy=121+j*4
  if(Math.hypot((hx-x)/50,(hy-121)/9)<1)p.poly('e8b562',...hexagon(hx,hy,5.4,.42))
 }
 for(let i=0;i<11;i++){const a=(i+.5)/11*Math.PI,dx=Math.round(60*Math.cos(a)),y=Math.round(124+13*Math.sin(a)),long=3+Math.round(noise(i,x)*6);p.box(x+dx-2,y-1,4,long,'c97a2c');p.box(x+dx-1,y+long-1,2,2,'c97a2c');p.box(x+dx-2,y-1,1,long-1,'ffb648')}
}
// What stands in front of the lake never moves, so it is drawn once and laid on top.
const front=createPen()
banks(front);platform(front,92);platform(front,308);arch(front)
function lay(p,layer){
 const from=layer.pixels,to=p.pixels
 for(let i=0;i<to.length;i++)if(from[i])to[i]=from[i]
}
const WORKER=['.kkkkk.','kykykkk','kykykwk','.kkkkk.'],HIDE={k:'2b1230',y:'ffcb45',w:'fff6c8'}
function worker(p,x,y,left,beat){
 x=Math.round(x);y=Math.round(y)
 p.art(WORKER,HIDE,x-3,y-1,{flip:left})
 if(beat)p.box(x-2,y-4,4,3,'fff0c0');else p.box(x-3,y-2,6,1,'fff0c0')
}
// Honey is slow. The thick parts of a fall sink about a hand's breadth a second.
function fall(p,x,t,k){
 const base=104
 for(let y=-50;y<base;y++){
  const w=3+Math.round(1.1*Math.sin(y*.09-t/900+k)+.7*Math.sin(y*.21-t/600+k*2))
  p.box(x-w,y,2*w+1,1,'e08d22');p.box(x-w,y,1,1,'8a4a26');p.box(x+w,y,1,1,'8a4a26');p.box(x-w+1,y,w,1,'ffc744')
  if((y-Math.floor(t/70)+k*17)%34<11)p.box(x-w+2,y,1,1,'fff6c8')
 }
 for(let i=0;i<3;i++){const r=(t/2600+i/3)%1;ripple(p,x,base+2,5+r*17,r<.55?'fff0a0':'fbbf47')}
 p.oval(x,base,7,2,'ffc744');p.box(x-4,base-1,6,1,'fff6c8')
}
// Two pixels mixed, with k from 0 to 256
const blend=(a,b,k)=>((a&0xff00ff)+(((b&0xff00ff)-(a&0xff00ff))*k>>8)&0xff00ff|(a&0xff00)+(((b&0xff00)-(a&0xff00))*k>>8)&0xff00|0xff000000)>>>0
// The queen upside down in the lake
function mirror(p,t){
 for(let y=109;y<150;y++){
  const w=Math.round(shore(y))-3,from=Math.round(108-(y-109)*1.05),push=Math.round(Math.sin(y*.45-t/700)*(1+(y-109)*.05)),keep=y<122?128:96
  for(let x=X-w;x<=X+w;x++)p.put(x,y,blend(p.at(x,y),p.at(x+push,from),keep))
 }
}
function ripple(p,x,y,r,c){
 for(let i=0;i<22;i++){const a=i*TAU/22,X1=x+r*Math.cos(a),Y1=y+r*.28*Math.sin(a);if(Math.abs(X1-X)<shore(Y1)-4&&(Math.abs(X1-X)>54||Y1>109))p.box(X1-1,Y1,2,1,c)}
}
// The whole swarm flies in, once and a half around the crown, and out again.
function swarm(p,u){
 for(let i=0;i<130;i++){
  const v=u*1.14-noise(i,1)*.14
  if(v<0||v>1)continue
  const a=v*3*Math.PI,r=52+190*Math.abs(2*v-1)**3,away=noise(i,2)*TAU+v*9,off=22*Math.sqrt(noise(i,3))
  const x=Math.round(X+r*Math.cos(a)+1.5*off*Math.cos(away)),y=Math.round(23+(8+r*.17)*Math.sin(a)+off*.8*Math.sin(away))
  if(i%3){p.box(x-1,y-1,3,3,'2b1230');p.box(x-2,y,5,1,'2b1230');p.box(x-1,y,1,1,'ffcb45');p.box(x+1,y,1,1,'ffcb45');p.box(x-1,y-2-(i+Math.floor(v*60))%2,2,1,'fff0c0')}
  else worker(p,x,y,Math.sin(a)>0,(i+Math.floor(v*60))%2)
 }
}
const star=(p,x,y,r)=>{p.box(x-r,y,2*r+1,1,'ffffff');p.box(x,y-r,1,2*r+1,'ffffff');if(r>2)p.box(x-1,y-1,3,3,'ffffff')}
export default {
 id:'hive',name:'The Great Hive',
 still(p){
  p.box(0,-50,400,200,'3a2047')
  comb(p)
  p.glow(X,Y,128,104,'ffc04a',.3,3)
  lake(p)
  glass(p)
  queen(p)
 },
 live(p,t){
  const now=t%20000,wake=ease((now-13500)/700)*ease((17600-now)/900)
  for(const {free,kind,core,tone,n,row} of CELLS)if(free){
   const wave=now>14200&&now<17000?1-Math.abs((now-14200)/260+row-9)/1.6:0
   if(wave>0)p.poly(wave>.5?LIGHT[Math.max(0,LIGHT.indexOf(tone)-2)][5]:tone[5],...core)
   else if(kind<.2&&Math.sin(t/1300+n*2.1+row)>.2)p.poly(tone[4],...core)
  }
  both(s=>fall(p,X+s*69,t,s))
  head(p,wake,t)
  mirror(p,t)
  for(let k=0;k<6;k++){
   const y=113+k*6.4,w=(10+k*2.5)*(1+.3*Math.sin(t/1100+k*2.3)),x=X+Math.sin(t/1900+k*1.7)*(8+k*2)
   p.box(x-w,y,2*w,1,k<3?'ffc744':'f0a030');p.box(x-w*.6,y+1,1.2*w,1,k<3?'fff0a0':'ffc744')
  }
  if(wake>.9)for(let i=0;i<3;i++){const b=(now-14200)/420-i*1.1;if(b>0&&b<2.6)star(p,X-18+i*18,i===1?9:15,Math.round(4*Math.sin(b/2.6*Math.PI)))}
  lay(p,front)
  if(now>5000&&now<9600)swarm(p,(now-5000)/4600)
  for(let i=0;i<9;i++){
   const a=t/(2300+i*170)+i*2.4,far=i%3,x=X+(88+i*7)*Math.cos(a),y=1+far*5+(40-far*6)*Math.cos(a)**2+5*Math.sin(a*3+i)
   worker(p,x,y,Math.sin(a)>0,Math.floor(t/70+i)%2)
  }
 }
}
