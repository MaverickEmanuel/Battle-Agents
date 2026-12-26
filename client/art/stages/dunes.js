// The Buried Giant: an ancient machine up to its chest in the desert, and the people who camp in its shade.
import {W,color,noise,speck} from './pen.js'

const SKY=['0e7ba3','1a97b8','37b3c6','66cbcd','9cdfd3','d3efd4']
const SAND=['5d3a63','8a5072','b56f79','d6946f','ecb768','f8d684','fff0b8']
const RUST=['34203a','552b3e','7f3b3c','a9553d','cf7d4c','eeb377']
const PAINT=['51415f','7b6a7d','a89a97','d0c3a6','ece2c0','fffbe2']
const TEAL=['27435c','356474','4f8b8c','7db3a2','aed4b6','dcf0cf']
const pick=(colors,tone,x,y)=>{const i=Math.floor(tone);return colors[Math.max(0,Math.min(colors.length-1,speck(x,y,(tone-i-.5)*2.2+.5)?i+1:i))]}
// Soft hills between random heights, for flaking paint and dents.
function patch(x,y,k){
 const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,n=(a,b)=>noise(i+a+(j+b)*131,k),s=f*f*(3-2*f),r=g*g*(3-2*g)
 return (n(0,0)*(1-s)+n(1,0)*s)*(1-r)+(n(0,1)*(1-s)+n(1,1)*s)*r
}
const FAR=['b98fa6','cfa5a6','e2c1a8','f0dcb4','f8ecc8'],INK='2b1a35',RED=['6e2740','a8364a','d9523f','f08258']
const LIGHT=[-.6,-.72,.35]
// A rounded box, leaning by tilt. paint gets the place on it and how much sun it has, from 0 to 5.
function pod(p,{x,y,a,b,n=3,tilt=0,cut=150},paint){
 const c=Math.cos(tilt),s=Math.sin(tilt),r=Math.ceil(Math.hypot(a,b))
 for(let j=Math.max(-50,Math.floor(y-r));j<Math.min(cut,y+r);j++)for(let i=Math.max(0,Math.floor(x-r));i<Math.min(W,x+r);i++){
  const u=(i-x)*c+(j-y)*s,v=(j-y)*c-(i-x)*s,U=Math.abs(u/a),V=Math.abs(v/b),f=U**n+V**n
  if(f>1)continue
  let gx=Math.sign(u)*U**(n-1)/a,gy=Math.sign(v)*V**(n-1)/b
  const g=Math.hypot(gx,gy)||1,m=f**1.5*.97;gx=gx/g*m;gy=gy/g*m
  const sun=(gx*c-gy*s)*LIGHT[0]+(gx*s+gy*c)*LIGHT[1]+Math.sqrt(1-m*m)*LIGHT[2],q=paint(u,v,1.95+sun*3.3,i,j)
  if(q)p.dot(i,j,q)
 }
}
// A straight limb from one joint to the next.
function beam(p,x0,y0,x1,y1,r0,r1,paint){
 const l=Math.hypot(x1-x0,y1-y0),tx=(x1-x0)/l,ty=(y1-y0)/l,r=Math.max(r0,r1)
 for(let j=Math.max(-50,Math.floor(Math.min(y0,y1)-r));j<Math.min(150,Math.max(y0,y1)+r);j++)
  for(let i=Math.max(0,Math.floor(Math.min(x0,x1)-r));i<Math.min(W,Math.max(x0,x1)+r);i++){
  const u=(i-x0)*tx+(j-y0)*ty,v=(j-y0)*tx-(i-x0)*ty,w=r0+(r1-r0)*u/l
  if(u<0||u>l||Math.abs(v)>w)continue
  const m=(v/w)**3*.97,k=Math.abs(m),sun=-ty*m*LIGHT[0]+tx*m*LIGHT[1]+Math.sqrt(1-k*k)*LIGHT[2],q=paint(u,v,1.95+sun*3.3,i,j)
  if(q)p.dot(i,j,q)
 }
}
// Old paint on rust. much says how much of it is left.
const worn=(colors,much,k,size=7)=>(u,v,sun,x,y)=>{
 const n=patch(u/size+40,v/size+40,k)*.7+patch(u/2.4+90,v/2.4+90,k+1)*.3,run=noise(Math.floor(u+200),k+2)>.86&&noise(Math.floor(v/9+30)+Math.floor(u+200)*7,k)>.5
 if(n>much||run&&n>much-.25)return pick(RUST,sun+(n>much+.05?-.2:-.9),x,y)
 return pick(colors,sun+(n>much-.035?.8:0),x,y)
}
const HX=199,HY=37,TILT=-.13
const onHead=(u,v)=>[HX+u*Math.cos(TILT)-v*Math.sin(TILT),HY+u*Math.sin(TILT)+v*Math.cos(TILT)]
// The other hand reaches out of the sand, open to the sky.
function reach(p){
 const ivory=worn(PAINT,.66,51),teal=worn(TEAL,.62,55),bare=worn(PAINT,.12,58)
 const plate=(q,l)=>(u,v,sun,x,y)=>u<1.4||u>l-1.4?INK:q(u,v,u>l-6&&u<l-4.6?sun-1.2:sun,x,y)
 const finger=(x0,y0,x1,y1,x2,y2,w)=>{
  const a=Math.hypot(x1-x0,y1-y0),b=Math.hypot(x2-x1,y2-y1)
  beam(p,x0,y0,x1,y1,w,w,plate(ivory,a));beam(p,x1,y1,x2,y2,w+.5,w-1.5,plate(teal,b))
  pod(p,{x:x1,y:y1,a:w*.8,b:w*.8,n:2},bare);p.oval(Math.round(x1),Math.round(y1),1,1,INK)
 }
 finger(17,82,7,60,13,41,5.5);finger(33,78,29,50,38,30,6);finger(49,78,52,51,62,33,6);finger(62,83,70,62,81,50,5)
 pod(p,{x:40,y:92,a:31,b:21,n:4.4,tilt:.05,cut:106},(u,v,sun,x,y)=>Math.abs(v+9)<.7||Math.abs(Math.abs(u)-13)<.6&&v<-9?INK:ivory(u,v,sun,x,y))
 pod(p,{x:41,y:95,a:9,b:8,n:2},bare);pod(p,{x:41,y:95,a:5,b:4,n:2},teal)
}
function giant(p){
 const ivory=worn(PAINT,.68,11),teal=worn(TEAL,.64,21),bare=worn(PAINT,.16,31),red=worn(RED,.62,41,5)
 const seam=(paint,at)=>(u,v,sun,x,y)=>{const k=at(u,v);return k===1?INK:paint(u,v,k===2?sun+.9:sun,x,y)}
 // The arm it still holds up, with the hand in the sand.
 for(const [x,y,l,q] of [[352,88,12,.5],[364,90,15,.25],[377,90,16,-.05],[390,88,15,-.3]]){
  beam(p,x,y,x-q*l,y+l,5.5,5,ivory);pod(p,{x:x-q*l,y:y+l,a:5.5,b:5,n:2},bare)
 }
 beam(p,264,70,312,20,12,10,seam(ivory,u=>{const k=Math.round(u)%23;return k===7?1:k===8?2:0}))
 beam(p,322,18,366,78,10,16,seam(teal,(u,v)=>{const k=Math.round(u);return k===16||k===58?1:k===17||k===59?2:k>62&&Math.round(Math.abs(v))%6===5?1:0}))
 pod(p,{x:370,y:85,a:23,b:11,n:2.6,tilt:.12},ivory)
 pod(p,{x:317,y:17,a:16,b:16,n:2.2},seam(teal,(u,v)=>{const d=Math.hypot(u,v);return d>9&&d<10.2?1:d>8&&d<=9?2:0}));pod(p,{x:317,y:17,a:5,b:5,n:2},bare)
 // Neck, chest and shoulders.
 beam(p,200,56,200,76,18,21,seam(bare,u=>Math.round(u)%5===0?1:0))
 pod(p,{x:200,y:102,a:68,b:37,n:3.4,cut:101},seam(ivory,(u,v)=>Math.abs(Math.abs(u)-34)<.6||Math.abs(v+22)<.6&&Math.abs(u)>34?1:Math.abs(Math.abs(u)-35.2)<.6?2:0))
 pod(p,{x:200,y:93,a:23,b:21,n:2},bare);pod(p,{x:200,y:93,a:19,b:17,n:2},teal)
 for(let k=0;k<12;k++){const a=k*Math.PI/6;p.line(200+8*Math.cos(a),93+7*Math.sin(a),200+13*Math.cos(a),93+12*Math.sin(a),RED[k%2?1:2])}
 p.oval(200,93,5,5,RED[2]);p.oval(199,92,3,3,RED[3])
 for(const [x,n] of [[134,-1],[266,1]]){
  pod(p,{x,y:78,a:25,b:24,n:2.4,tilt:n*.15,cut:101},seam(worn(TEAL,.62,n<0?83:71),(u,v)=>v>9&&v<10.4?1:v>=10.4&&v<11.6?2:0))
  for(const d of [-12,-4,4,12])p.box(x+d,92,2,2,INK),p.dot(x+d,92,PAINT[4])
 }
 head(p,{ivory,teal,bare,red,seam})
 // What the wind left on top of it.
 drift(p)
}
function head(p,{ivory,teal,bare,red,seam}){
 const at=(u,v,o)=>{const [x,y]=onHead(u,v);return {x,y,tilt:TILT,...o}}
 beam(p,...onHead(-42,-4),...onHead(-50,-58),2,1,bare);p.oval(...onHead(-50,-60).map(Math.round),2,2,RED[2])
 beam(p,...onHead(43,-8),...onHead(52,-22),2,1.5,bare);p.line(...onHead(52,-22),...onHead(58,-19),INK)
 pod(p,at(-41,0,{a:7,b:14,n:2.4}),teal);pod(p,at(41,0,{a:7,b:14,n:2.4}),teal)
 pod(p,at(0,24,{a:27,b:12,n:3}),seam(bare,(u,v)=>v>0&&Math.abs(Math.round(u))%6<2&&Math.abs(u)<22?1:0))
 pod(p,at(0,0,{a:40,b:29,n:3.2}),(u,v,sun,x,y)=>{
  if(Math.abs(v+13)<.6||Math.abs(v-13.5)<.6)return INK
  if(Math.abs(v+11.9)<.5||Math.abs(v-14.6)<.5)sun+=1
  if(v<-13)return teal(u,v,sun,x,y)
  return (u>24&&u<29&&v<13?red:ivory)(u,v,sun,x,y)
 })
 pod(p,at(0,-27,{a:30,b:6,n:2.4}),teal)
 beam(p,...onHead(0,-34),...onHead(0,-14),4,5,red)
 for(let u=-14;u<=14;u+=4){const a=onHead(u,17),b=onHead(u,24);p.line(...a,...b,INK,2);p.line(a[0]+2,a[1],b[0]+2,b[1],PAINT[4])}
 for(const [u,v] of [[-35,-9],[35,-9],[-35,9],[35,9],[-20,18],[20,18]]){const [x,y]=onHead(u,v);p.box(x-1,y-1,3,3,INK);p.box(x-1,y-1,2,2,PAINT[4])}
 pod(p,at(24,1,{a:7,b:7,n:2}),bare);const [bx,by]=onHead(24,1).map(Math.round);p.oval(bx,by,4,4,INK);p.line(bx,by+2,bx+3,by+13,INK);p.dot(bx+3,by+14,RED[2])
 pod(p,at(-6,0,{a:17,b:16,n:2}),bare)
 eye(p,0,0,0)
}
const [EX,EY]=onHead(-6,0).map(Math.round)
// lit goes from 0 to 1, look from -1 (left) to 1.
function eye(p,lit,look,open){
 p.oval(EX,EY,13,12,INK);p.oval(EX,EY,11,10,lit>.5?'1d4a6b':'3b2a4a')
 if(lit<=.5)p.oval(EX+1,EY+1,8,7,'2f2140')
 if(lit>0){
  const x=EX+Math.round(look*5),y=EY+Math.round(Math.abs(look)*3)
  if(lit>.5){p.oval(EX,EY,9,8,'24789a');p.oval(x,y,7,6,'3cc4d8');p.oval(x,y,5,4,'a8fff0');p.oval(x-1,y-1,2,2,'ffffff')}else p.oval(x,y,4,3,'2f8fae')
 }
 // Two shutters, half closed since it stopped.
 const lid=Math.round(6*(1-open))
 for(let j=-12;j<-12+lid+3;j++){const w=Math.round(13*Math.sqrt(1-(j/12.3)**2));p.box(EX-w,EY+j,2*w+1,1,j===-10+lid?INK:j===-11+lid?RUST[4]:RUST[2])}
 p.line(EX-5,EY-6+lid,EX-7,EY-3+lid,'8a7a9a');p.box(EX+4,EY+4,3,1,lit>.5?'a8fff0':'6d5a80');p.box(EX+6,EY+2,1,2,lit>.5?'a8fff0':'6d5a80')
}
function drift(p){
 for(const [x,y,w,h] of [[134,55,34,5],[266,55,32,5],[178,14,20,3],[317,3,16,3],[226,8,14,2]])for(let i=-w/2;i<=w/2;i++){
  const t=1-(i/(w/2))**2,X=Math.round(x+i);let Y=-50
  while(Y<110&&SKIES.has(p.at(X,Y)))Y++
  const k=Math.round(h*t+noise(X>>1,y)*1.2);if(Y<110&&Math.abs(Y-y)<14)for(let j=-1;j<k;j++)p.dot(X,Y+j,j<0?SAND[6]:j<k-1?SAND[5]:SAND[3])
 }
}
const SKIES=new Set(SKY.map(color))
const crest=({x,y,base,left,right},i)=>{
 const t=i<x?1-(x-i)/left:1-(i-x)/right;return t<0?base:Math.round(base-(base-y)*(i<x?t**1.25:t**1.5*(1.15-.15*t))+Math.sin(i*.31)*.4)
}
// A dune: sun on the left of its winding ridge, shadow on the right.
function dune(p,d,colors,light,shade){
 const {x,y,base,left,right,bend=8}=d
 for(let i=Math.max(0,x-left);i<Math.min(W,x+right);i++){
  const top=crest(d,i)
  for(let j=top;j<base;j++){
   const k=(j-y)/(base-y),ridge=x+bend*Math.sin(k*4.4)*(.4+k)+k*bend*1.4,sun=i<ridge
   let tone=sun?light-k*.7+(i-ridge)*.012:shade+k*.7
   if(j===top||Math.abs(i-ridge)<.8)tone=light+.9
   else if(sun&&Math.sin(j*1.9+Math.sin(i*.09)*2.4+i*.05)>.82)tone-=.6
   p.dot(i,j,pick(colors,tone,i,j))
  }
 }
}
const WALK={x:96,y:73,base:96,left:130,right:130}
function desert(p){
 for(const [q,c] of [[30,'22a0bd'],[25,'4fbfcc'],[20,'9cdfd3'],[16,'fff0b8'],[13,'fffdf0']])p.oval(92,-33,q,q,c)
 for(const [x,y,w] of [[128,-24,34],[262,-36,40],[330,-18,20]])for(let k=0;k<6;k++){
  const a=w*(.2+noise(k,x)*.2),b=w*(.09+noise(k,x+1)*.14),i=x+(k-2.5)*w*.27;p.oval(i,y-b,Math.round(a),Math.round(b),'fffdf0');p.box(i-a,y,a*2,1,'d3efd4')
 }
 dune(p,WALK,FAR,3,1)
 dune(p,{x:318,y:69,base:96,left:120,right:110,bend:14},FAR,3,1)
 for(let y=92;y<150;y++)for(let x=0;x<W;x++){
  const rip=Math.sin(y*(3.4-y*.014)+Math.sin(x*.045+y*.1)*2.2+x*.02)
  p.dot(x,y,pick(SAND,3.6+(y>124?(y-124)*-.02:0)+(rip>.7?-.7:rip<-.8?.6:0)+Math.sin(x*.02+y*.06)*.3,x,y))
 }
 dune(p,{x:98,y:84,base:109,left:150,right:86,bend:13},SAND,4.1,2.3)
 dune(p,{x:346,y:82,base:111,left:120,right:130,bend:-12},SAND,4.1,2.3)
}
function camp(p){
 // Sand that buried it, up to the chest.
 for(let x=104;x<300;x++){
  const top=Math.round(97+Math.sin(x*.05)*2.2+Math.sin(x*.17)-Math.max(0,1-Math.abs(x-134)/24)*3-Math.max(0,1-Math.abs(x-264)/26)*4
   +Math.max(0,1-(x-104)/16)*9+Math.max(0,1-(299-x)/16)*9)
  for(let y=top;y<109;y++)p.dot(x,y,pick(SAND,y===top?5.6:x>215&&y<top+5?2.4:4.6-(y-top)*.1,x,y))
 }
 for(let x=0;x<92;x++){
  const top=Math.round(100+Math.sin(x*.2)*1.6+Math.sin(x*.07)*1.5+Math.max(0,x-66)*.36);for(let y=top;y<109;y++)p.dot(x,y,pick(SAND,y===top?5.6:4.4-(y-top)*.12,x,y))
 }
 for(let x=318;x<W;x++){
  const top=Math.round(102.5+Math.sin(x*.21)*1.4+Math.max(0,346-x)*.32);for(let y=top;y<111;y++)p.dot(x,y,pick(SAND,y===top?5.6:4.2-(y-top)*.12,x,y))
 }
 tent(p,176,112,15,17,RED,PAINT);tent(p,228,111,13,14,['27435c','356474','35648f','5f9cc0'],PAINT);tent(p,203,116,17,19,['7a4a3a','b5762e','e8a63a','ffd566'],PAINT)
 folk(p);lookout(p)
}
function tent(p,x,y,w,h,cloth,trim){
 p.poly(SAND[2],x-w,y+1,x+w+h*.9,y+2,x+w+h*.6,y+4,x-w+2,y+3)
 for(let j=0;j<h;j++){
  const k=j/h,r=w*(k<.55?k*.8:.44+(k-.55)*1.24),Y=y-h+j
  for(let i=-Math.round(r);i<=r;i++){
   const u=i/r,n=Math.floor((u+1)*3.5)%2;p.dot(x+i,Y,(n?trim:cloth)[Math.max(0,Math.min(n?5:3,Math.floor((n?4.6:3.2)-(u+.6)*(n?2.2:1.7))))])
  }
 }
 for(let i=-w;i<w;i+=4)p.box(x+i+1,y-Math.round(h*.45)+1,2,2,cloth[1])
 p.poly(INK,x-3,y,x,y-Math.round(h*.4),x+3,y);p.line(x,y-h-4,x,y-h,INK)
}
function lookout(p){
 for(const x of [121,125])p.line(x,63,x-3,98,'7a4536');for(let y=66;y<98;y+=4)p.box(118+(98-y)*.09,y,5,1,PAINT[4])
 p.box(131,47,2,4,RED[2]);p.box(131,45,2,2,'8a4f42');p.box(131,51,1,3,INK);p.box(132,51,1,3,INK);p.box(130,44,4,1,PAINT[5]);p.line(133,49,136,46,'8a4f42')
 p.line(142,53,142,38,INK)
}
function folk(p){
 for(const [x,y,c] of [[189,113,RED[2]],[193,114,'35648f'],[216,113,PAINT[4]],[244,112,'e8a63a'],[160,113,PAINT[5]]]){
  p.box(x,y-4,2,4,c);p.dot(x+1,y-4,INK);p.box(x,y-6,2,2,'8a4f42');p.box(x,y-6,2,1,c);p.box(x+1,y,3,1,SAND[2])
 }
 // A camel that has seen it all.
 p.art(['..........aa.','.........aaab','...aa....aa..','..aaaa..aa...','.aaaaaaaaa...','aaaaaaaaa....','bbaaaaabb....','..bbbbb......'],
  {a:'a8683f',b:'7a4536'},248,106)
}
// A cogwheel that fell out of the giant, half sunk in the sand.
function cog(p,x){
 const rim=grow=>Array.from({length:88},(_,i)=>{
  const a=(Math.floor(i/4)+[.02,.2,.52,.7][i%4])*Math.PI/11,q=(i%4===1||i%4===2?68:59)+grow
  return [x+q*Math.cos(a),q*.2*Math.sin(a)]
 })
 const layer=(dy,c,grow=0)=>p.poly(c,...rim(grow).flatMap(([X,Y])=>[X,121+Y+dy]))
 layer(11,SAND[2],1);for(let i=9;i>1;i--)layer(i,TEAL[i>6?0:1]);layer(1,TEAL[4]);layer(0,TEAL[3])
 for(const [X,Y] of rim(0))if(Y>5)p.line(X,122+Y,X,129+Y,X<x?TEAL[2]:TEAL[0])
 p.oval(x,121,56,10,TEAL[4]);p.oval(x+1,121,55,10,'6f9f9a');p.oval(x,121,46,8,TEAL[1]);p.oval(x+1,122,45,7,'74a69d')
 for(let k=0;k<12;k++){const a=k*Math.PI/6+.26,X=Math.round(x+51*Math.cos(a)),Y=Math.round(121+9*Math.sin(a));p.box(X-1,Y,3,2,TEAL[1]);p.box(X-1,Y-1,2,1,TEAL[5])}
 for(let i=0;i<17;i++){
  const a=noise(i,x)*6.28,u=.72+noise(i,x+1)*.25,X=Math.round(x+62*u*Math.cos(a)),Y=Math.round(121+11*u*Math.sin(a)),w=2+Math.floor(noise(i,x+2)*6)
  p.box(X,Y,w,1,RUST[3]);p.box(X+1,Y+1,w-1,1,RUST[2])
 }
 // Sand creeps over the edges.
 for(let i=-70;i<=70;i++){
  const e=Math.sqrt(1-(i/72)**2),low=Math.round(131+11*e),n=patch(i/11+60,3,x),k=Math.round(n*9-2+Math.abs(i)*.035)
  for(let j=0;j<k;j++)p.dot(x+i,low-j,j===k-1?SAND[6]:j>k-3?SAND[5]:SAND[4])
 }
}
function front(p){
 const near=(from,to,top)=>{
  for(let x=from;x<to;x++){const y0=Math.round(top(x));for(let y=y0;y<150;y++)p.dot(x,y,pick(SAND,y===y0?5.4:y===y0+1?3.6:2.4-(y-y0)*.09,x,y))}
 }
 near(0,74,x=>133+x*.05+(x/74)**3*13+Math.sin(x*.12)*1.4);near(322,W,x=>133+(W-x)*.05+((W-x)/78)**3*13+Math.sin(x*.11)*1.4)
 // Jars and a rug for sale, though nobody ever comes.
 const jar=(x,y,w,h,c)=>{
  for(let j=0;j<h;j++){
   const k=j/h,q=j<2?w*.45:j<4?w*.3:w*(.45+.55*Math.sin(Math.min(1,(k-.15)*1.2)*Math.PI));p.box(x-q-1,y-h+j,2*q+3,1,INK);p.box(x-q,y-h+j,2*q+1,1,c[0])
   p.box(x-q,y-h+j,Math.max(1,q*.8),1,c[1]);p.box(x-q+1,y-h+j,1,1,c[2])
  }
  p.box(x-w,y,2*w+1,1,INK)
 }
 jar(26,147,6,15,['8f4538','b8623f','e39a62']);jar(8,146,8,21,['35566f','4f8b9c','93cfc4']);p.box(2,134,13,1,PAINT[4]);p.box(2,137,13,1,RED[2])
 // A nut as tall as a house.
 p.poly(INK,366,146,361,134,370,124,389,123,398,133,394,146);p.poly(RUST[2],367,146,363,134,371,126,388,125,396,133,393,146)
 p.poly(RUST[4],363,134,371,126,388,125,381,134);p.line(363,134,371,126,RUST[5]);p.line(371,125,388,124,RUST[5]);p.poly(RUST[3],363,134,381,134,379,147,367,146)
 p.oval(380,130,7,2,INK);p.oval(381,131,5,1,RUST[1])
 near(352,W,x=>144+Math.sin(x*.16)*1.6);near(0,40,x=>146+Math.sin(x*.2)*1.2)
 for(const [x,y] of [[52,143],[56,144],[345,142],[349,143]])for(let i=-2;i<3;i++)p.line(x+i,y,x+i*2.4,y-6-noise(i+5,x)*5,i%2?'6f7a4a':'98a05a')
}
const SKYLINE=new Set([...SKY,...FAR,'fffdf0'].map(color))
// The giant wakes for a moment: how far into it we are, or -1.
const waking=t=>{const s=t%22000-9000;return s<5600?s:-1}
const step=(s,a,b)=>{const k=Math.max(0,Math.min(1,(s-a)/(b-a)));return k*k*(3-2*k)}
function wake(p,t){
 const s=waking(t)
 if(s<0)return
 if(s<600||s>5250){eye(p,s<260||s>5250?.4:0,0,s>5250?.2:0);return}
 const look=-step(s,1100,1700)+2*step(s,2700,3500)-step(s,4500,4900),open=step(s,600,1100)-step(s,4800,5250)
 p.glow(EX,EY,22,20,'5fe0e8',.45,3)
 eye(p,1,look,open)
 p.oval(200,93,5,5,'24789a');p.oval(200,93,4,4,'3cc4d8');p.oval(199,92,2,2,'a8fff0')
 // Old sand falls off its brow.
 for(let i=0;i<16;i++){const a=(s-500-i*110)/900;if(a>0&&a<1)p.box(166+noise(i,70)*66,12+noise(i,71)*8+a*a*74,1,2+a*3,SAND[a<.5?6:5])}
}
function birds(p,t){
 const s=waking(t),scare=s<0?0:step(s,300,1300)*(1-step(s,3800,5600))
 for(let i=0;i<8;i++){
  const a=t/(2300+(i%3)*260)+i*.8,near=Math.sin(a),x=Math.round(200+Math.cos(a)*(66+i*4)*(1+scare*.45)),
   y=Math.round(16+near*10-(i%4)*4-scare*14+Math.sin(t/500+i)*2),c=near>0?INK:'5f5378'
  const flap=Math.floor(t/170+i*1.7)%4,dots=[[-1,0],[0,0],[1,0]]
  for(const n of [-1,1])dots.push([n*2,flap===0?-1:flap===2?1:0],[n*3,flap===0?-2:flap===2?1:0])
  if(near>0)dots.push([0,1],[-4,flap===0?-3:flap===2?2:0],[4,flap===0?-3:flap===2?2:0])
  // Those at the back pass behind the head.
  for(const [i,j] of dots)if(near>0||SKYLINE.has(p.at(x+i,y+j)))p.dot(x+i,y+j,c)
 }
}
const CAMEL=[['....aa','.aa.a.','aaaaa.','aaaa..','a..a..'],['....aa','.aa.a.','aaaaa.','aaaa..','.aa...']]
function caravan(p,t){
 for(let n=0;n<5;n++){
  const x=Math.round((t/1000*1.5+30)%250-40-n*10),y=crest(WALK,x+2)-5
  CAMEL[Math.floor(t/420+n*.5)%2].forEach((row,j)=>{for(let i=0;i<6;i++)if(row[i]==='a'&&x+i>=0&&SKYLINE.has(p.at(x+i,y+j)))p.dot(x+i,y+j,'8a5072')})
 }
}
function shimmer(p,t){
 for(let y=72;y<93;y++){
  const d=Math.round(Math.sin(y*.8+t/270)*.9)
  if(d)for(const [a,b] of [[84,109],[292,346]]){const i=(y+50)*W;p.pixels.copyWithin(i+a+d,i+a,i+b)}
 }
}
function cloth(p,t){
 // A long banner in the arch, with a sun on it.
 for(let j=0;j<34;j++){
  const x=299+Math.round(Math.sin(t/520-j*.13)*j*.06)
  for(let i=-7;i<=7;i++){
   if(j>27&&Math.abs(i)<(j-27)*1.1)continue
   const fold=Math.sin(t/520-j*.17+i*.42),d=Math.hypot(i,j-13),mark=d<3.6||d>5&&d<6.4&&(i+j&1)||j===2||j===25||Math.abs(i)===6
   p.dot(x+i,38+j,mark?PAINT[fold>-.3?4:3]:RED[fold>.75?3:fold>-.35?2:1])
  }
 }
 p.box(290,36,19,2,INK);p.box(290,35,19,1,RUST[4])
 // The lookout's pennant.
 for(let i=0;i<11;i++){const y=39+Math.round(Math.sin(t/210-i*.6)*i*.14);p.box(143+i,y+(i>>2),1,Math.max(1,6-(i>>1)),i<3?PAINT[5]:'35648f')}
 // Small flags from the fingertips to its shoulder.
 for(let i=0;i<=38;i++)p.dot(80+i,50+i*.4+Math.sin(i/38*Math.PI)*6,INK)
 for(let k=0;k<5;k++){
  const i=4+k*7,x=80+i,y=Math.round(51+i*.4+Math.sin(i/38*Math.PI)*6),lean=Math.round(Math.sin(t/300+k*1.3)*1.4),c=[RED[2],PAINT[5],'e8a63a','35648f'][k%4]
  p.box(x-2,y,5,1,c);p.box(x-2+(lean>0?1:0),y+1,4,1,c);p.box(x-1+lean,y+2,3,1,c);p.box(x+lean,y+3,1,2,c)
 }
}
const SANDY=new Set([...SKYLINE,...SAND.map(color)])
// Clouds near the horizon drift behind everything that stands there.
function clouds(p,t){
 const white=color('fffdf0'),soft=color('d3efd4'),open=new Set([...SKY.map(color),soft])
 for(const [x0,y,w,v] of [[40,66,26,.5],[352,60,30,.35],[150,73,18,.8],[250,64,20,.6]]){
  const x=(x0+t/1000*v+60)%(W+120)-60
  for(let k=0;k<6;k++){
   const a=w*(.2+noise(k,x0)*.2),b=Math.round(w*(.09+noise(k,x0+1)*.14)),cx=x+(k-2.5)*w*.27
   for(let j=-2*b;j<=0;j++){
    const r=a*Math.sqrt(Math.max(0,1-((j+b)/(b+.3))**2))
    for(let i=Math.max(0,Math.ceil(cx-r));i<=Math.min(W-1,cx+r);i++)if(open.has(p.at(i,y+j)))p.put(i,y+j,j?white:soft)
   }
  }
 }
}
function wind(p,t){
 const streak=(x,y,w,c)=>{for(let i=0;i<w;i++)if(x+i>=0&&x+i<W&&SANDY.has(p.at(x+i,y)))p.dot(x+i,y,c)}
 for(const [x,y,l,k] of [[96,72,46,0],[318,68,50,1],[98,83,40,2],[346,81,44,3],[150,52,30,4],[232,9,34,5]])for(let i=0;i<7;i++){
  const a=(t/(1500+k*170)+i/7+k*.13)%1,b=(.5+.5*Math.sin(t/1700+k*2))
  if(a<.25+b*.7)streak(Math.round(x+a*l),Math.round(y-Math.sin(a*2.6)*3+a*a*6+(i%3)-1),a<.4?4:a<.7?3:2,a<.5?SAND[6]:SAND[5])
 }
 for(let i=0;i<13;i++){
  const long=2600+noise(i,75)*2600,n=Math.floor(t/long+noise(i,76)),a=t/long+noise(i,76)-n,y=112+noise(n,i+77)*37,x=noise(n,i+90)*380-20+a*70,
   w=Math.round(Math.sin(a*Math.PI)*(6+noise(i,78)*12))
  streak(Math.round(x),Math.round(y),w,SAND[6]);streak(Math.round(x)+3,Math.round(y)+1,w-5,SAND[5])
 }
 for(const [x,y0,y1,k] of [[343,52,101,0],[227,64,76,2]])if(Math.sin(t/2100+k*2.2)>-.35)for(let y=y0;y<y1;y++)if((y+k*3+997-Math.floor(t/45)%997)%7<4)
  p.dot(x+(noise(y-Math.floor(t/45),k)>.8?1:0),y,SAND[(y&3)?5:6])
}
export default {
 id:'dunes',name:'The Buried Giant',
 still(p){
  p.fade(-50,92,SKY)
  desert(p);reach(p);giant(p);camp(p)
  for(const x of [92,308])cog(p,x)
  front(p)
 },
 live(p,t){
  clouds(p,t);caravan(p,t);shimmer(p,t);wake(p,t);birds(p,t);cloth(p,t);wind(p,t)
 }
}
