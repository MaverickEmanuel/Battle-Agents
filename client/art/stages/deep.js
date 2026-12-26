// Sunken City: a marble avenue on the sea floor, and the head of the giant who once guarded it.
import {color,noise,SKY,W} from './pen.js'

const FLOOR=86
const WATER=['e4fff0','a4f2dc','62dccb','3cc3c3','2eabb8','2796ab','23859f','237c97']
const CITY=['2b9fb0','2790a6','2f8ea2']
const NEAR=['0f3352','17506a','2f7890','4fa09c','86c6ac','c4eac6']
const MARBLE=['225a7a','2f7890','4a9aa5','78bdb2','aedcc4','e6f7dc']
const HAZE=['25738f','2a83a0','3795a9','4fabb2','6cbfb9','8fd3c4']
const GOLD=['7a4a3c','a8703a','d99a3e','f6c655','ffe98c','fffbd0']
const TEAL=['0f3352','17506a','1f7480','35a08f','6fd0a4','c0f5c0']
const EMBER=['5a2a44','94413f','d0663c','f3933f','ffc25e','fff0a8']
const CORAL=['5a2458','8c2f6a','c84a7c','f2718c','ffa39a','ffd9b8']
const pick=(ramp,v)=>ramp[Math.max(0,Math.min(ramp.length-1,Math.floor(v)))]

// Chisels a shape: high(x,y) says how far each point stands out, below 0 is empty. Light falls on the slopes from the upper left.
function carve(p,x0,y0,x1,y1,high,ramp){
 const w=x1-x0+2,z=new Float32Array(w*(y1-y0+2))
 for(let y=y0-1;y<=y1;y++)for(let x=x0-1;x<=x1;x++)z[(y-y0+1)*w+x-x0+1]=high(x,y)
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
  const i=(y-y0+1)*w+x-x0+1
  if(z[i]<0)continue
  const dx=Math.max(-3,Math.min(3,(z[i+1]-z[i-1])/2)),dy=Math.max(-3,Math.min(3,(z[i+w]-z[i-w])/2))
  const lit=(dx*.42+dy*.72+.62)/Math.hypot(dx,dy,1)
  p.dot(x,y,pick(ramp(x,y),(lit+.3)*4.7))
 }
}
const bump=(x,y,cx,cy,a,b,h)=>{const d=1-((x-cx)/a)**2-((y-cy)/b)**2;return d>0?h*Math.sqrt(d):0}
const swell=(x,y,cx,cy,a,b,h)=>{const d=1-((x-cx)/a)**2-((y-cy)/b)**2;return d>0?h*d:0}

// The giant's head leans to one side: across and down are measured on his face, from between the eyes.
const lean=(x,y)=>{const X=(x-198)/1.08,Y=(y-46)/1.08;return [X*.985+Y*.17,Y*.985-X*.17]}
function head(x,y){
 const [u,v]=lean(x,y),m=Math.abs(u),curl=1.5*Math.sin(m*.85+2.6*Math.sin(v*.21+m*.05))
 let z=-1
 const face=bump(u,v,0,4,17,26,17)
 if(face)z=face+swell(m,v,8,-4,10,3.5,5)-swell(m,v,8,1,7,4.5,8)+swell(m,v,8,1.5,5,3,6)+swell(m,v,0,5,3.6,13,8)+swell(m,v,2,11.5,4,3,5)+swell(m,v,12,11,7,7,3)
 const beard=bump(m,v,0,36,24-Math.max(0,v-40)*.2,27,16)
 if(beard&&(v>17+m*.1||m>13))z=Math.max(z,beard+3+curl)
 const lip=swell(m,v,7,18.5+(m-7)*.35,10,4,9)
 if(lip)z=Math.max(z,14+lip+curl*.6)
 if(m<5&&v>21&&v<24)z=11
 const hair=Math.max(bump(m,v,0,-10,22,19,14),bump(m,v,19,8,8,25,12))
 if(hair&&(v<-12+m*.12||m>15))z=Math.max(z,hair+5+curl)
 // An old crack, from the brow over the cheek.
 if(v>-12&&v<16&&u>-14&&Math.abs(u+9.5-v*.12-1.6*Math.sin(v*.9))<.6)z-=3
 return z
}
function crown(x,y){
 const [u,v]=lean(x,y)
 if(Math.abs(u)>23)return -1
 const top=-24-8*(1-Math.abs(((u+58)%11.6)/5.8-1))-4*(1-(u/23)**2),z=26*Math.sqrt(1-(u/24)**2)
 if(v>-13+2*(1-(u/23)**2)||v<top||u>9&&u<15&&v<-22)return -1
 return z+(v>-17?2:v>-24&&v<-21?1.5:0)
}
function fist(x,y){
 let z=Math.max(-1,y>80?bump(x,0,254,0,9.5+(y-80)*.12,1,9):0,bump(x,y,256,74,10,13,9))
 for(let i=0;i<4;i++){const f=bump(x,y,248.5+i*.4,66+i*5.1,9-(i===3),3.1,6);if(f)z=Math.max(z,f+9)}
 const thumb=bump(x,y-(x-250)*.22,251,60,8.5,3.3,7)
 return Math.max(z||-1,thumb?thumb+9:-1)
}
// How an avenue of columns looks from its middle: w is the width of a column there, and the rest follows from it.
const spot=(side,w)=>[200+side*7.2*w,78-4.75*w,78+1.05*w]
function column(p,side,w,ramp,cut=0){
 const [x,whole,base]=spot(side,w),top=cut?base-cut:whole,h=Math.round(w*.3),slim=w*.84
 for(let i=0;i<slim;i++){
  const u=(i+.5)/slim*2-1,k=3-u*side*2-(w>9&&i%4===3?1:0)-Math.max(0,Math.abs(u)-.8)*4
  const from=cut?top+Math.round(noise(i>>1,w)*w*.45+(u*side+1)*w*.25):top
  p.box(x-slim/2+i,from,1,base-from,pick(ramp,k))
 }
 for(let y=whole+w*1.9;y<base-w;y+=w*1.55)if(y>top+w*.7)p.box(x-slim/2,y,slim,1,ramp[1])
 for(const [y,grow,tall] of [...cut?[]:[[top,h*.8,h],[top+h,h*.3,Math.ceil(h/2)]],[base-h,h*.4,Math.ceil(h/2)],[base-h/2,h*.9,h]]){
  p.box(x-slim/2-grow,y,slim+grow*2,tall,ramp[2]);p.box(x-slim/2-grow,y,slim+grow*2,1,ramp[4])
  p.box(side<0?x+slim/2+grow-2:x-slim/2-grow,y+1,2,tall-1,ramp[3])
 }
}
// The beam on top of the columns, from the width of one to the width of another.
function beam(p,side,a,b,ramp){
 const X=w=>200+side*7.2*w,Y=(w,k)=>78-k*w
 p.poly(ramp[2],X(a),Y(a,4.7),X(a),Y(a,6.1),X(b),Y(b,6.1),X(b-.3),Y(b,5.6),X(b+.3),Y(b,5.2),X(b-.2),Y(b,4.7))
 p.poly(ramp[1],X(a),Y(a,4.7),X(a),Y(a,4.95),X(b),Y(b,4.95),X(b-.2),Y(b,4.7))
 p.line(X(a),Y(a,6.1),X(b),Y(b,6.1),ramp[4]);p.line(X(a),Y(a,5.4),X(b),Y(b,5.4),ramp[3])
 for(let w=a+.3;w<b-.3;w+=.55)p.box(X(w),Y(w,5.9),Math.max(1,w/9),w*.45,ramp[1])
}
function drum(p,x,y,r,l,ramp){
 for(let i=0;i<l;i++)for(let j=-r;j<=r;j++)p.dot(x+i,y+j,pick(ramp,2.2-j/r*2.2-(j+r)%3*.5))
 p.oval(x+l,y,r*.55,r,ramp[3]);p.oval(x+l,y,r*.35,r-2,ramp[2]);p.box(x+l-1,y-1,2,2,ramp[0])
}
function trident(p,x){
 const bar=(X,y0,y1,w)=>{p.box(X-w/2,y0,w,y1-y0,GOLD[2]);p.box(X-w/2,y0,1,y1-y0,GOLD[4]);p.box(X+w/2-1,y0,1,y1-y0,GOLD[1])}
 bar(x,28,64,4);bar(x,82,100,4)
 for(const [dx,top] of [[-11,8],[0,1],[11,8]]){
  bar(x+dx,top+9,dx?26:30,4)
  p.poly(GOLD[4],x+dx-5,top+11,x+dx,top,x+dx,top+11);p.poly(GOLD[1],x+dx,top+11,x+dx,top,x+dx+5,top+11)
  p.box(x+dx-1,top+2,1,9,GOLD[5])
 }
 p.box(x-12,24,25,4,GOLD[2]);p.box(x-12,24,25,1,GOLD[5]);p.box(x-12,27,25,1,GOLD[0]);p.box(x-4,29,8,3,GOLD[3]);p.box(x-4,31,8,1,GOLD[1])
}
// Sand has blown against the stone and buried what is below.
function sand(p){
 for(let x=150;x<290;x++){
  const top=Math.round(95+((x-206)/58)**2*5-3*Math.exp(-(((x-172)/9)**2))-4*Math.exp(-(((x-233)/12)**2))+Math.sin(x*.4)*.7)
  if(top<104){p.box(x,top,1,105-top,'a3cb98');p.box(x,top,1,1,'d8eab4');p.box(x,top+3,1,1+x%2,'86c6ac')}
 }
}
// The avenue is paved with marble, and sand lies over most of it.
function paving(p){
 for(let y=FLOOR+4;y<150;y++){
  const w=(y-78)/1.05,far=Math.log(w)*5.2,row=Math.floor(far),near=(Math.log((y-77)/1.05)*5.2|0)!==row
  for(let x=0;x<W;x++){
   const place=(x-200)/w+(row%2)*.9,slab=Math.floor(place/1.8),u=place/1.8-slab
   if(Math.abs((x-200)/w)>7.2||Math.sin(x*.031+y*.09)+Math.sin(x*.07-y*.21+2)+noise(slab+40,row)*1.1<.75)continue
   const band=y<104?0:y<118?1:y<134?2:3,joint=near||u<.9/w
   p.dot(x,y,[['6fb8a4','86c6ac','4fa09c'],['86c6ac','a4d8ba','4fa09c'],['6fb8a4','86c6ac','4a8d90'],['4a8d90','4fa09c','24546c']][band][joint?2:noise(slab,row+7)>.5?1:0])
  }
 }
}
function fan(p,x,y,r,ramp,seed){
 for(let j=-r;j<=2;j++)for(let i=-r;i<=r;i++){
  const d=Math.hypot(i,j),a=Math.atan2(i,-j),edge=r*(.86+.1*Math.sin(a*7+seed)+.05*Math.sin(a*17))
  if(d>edge||Math.abs(a)>1.45)continue
  const rib=Math.abs((a*(d>r*.55?6:3)+Math.sin(d*.25+seed)*.3+40.5)%1-.5)*d/(d>r*.55?6:3)
  p.dot(x+i,y+j,ramp[d>edge-1.2?5:d>edge-2.4?4:rib<.8?3:rib<1.8?2:1])
 }
}
const SINE=new Float32Array(1024).map((_,i)=>Math.sin(i/1024*Math.PI*2)),wave=a=>SINE[a*162.975&1023]
// Mixes a row of pixels towards a colour, with an amount from 0 to 32.
function wash(px,x0,x1,y,v,a){
 const rb=(v&0xff00ff)*a,g=(v&0xff00)*a,b=32-a,row=(y+SKY)*W,end=row+Math.min(W,x1|0)
 for(let i=row+Math.max(0,x0|0);i<end;i++){const o=px[i];px[i]=0xff000000|((o&0xff00ff)*b+rb>>5)&0xff00ff|((o&0xff00)*b+g>>5)&0xff00}
}
// Everything behind the ruins has one of these colours. That is how the whale and the fish know where they can be seen.
const WHALE=['5fc4bf','17597c','1b6a8a','66bdb4','3a97a2','0f4468'],SCALES={a:'fff6c8',b:'ffd76a',c:'e39a4a',d:'c87a48',k:'5a3a44'}
const OPEN=new Set([...WATER,...CITY,...WHALE,...Object.values(SCALES)].map(c=>color(c)|0))
function behind(px,x,y,v){x|=0;y|=0;if(x>=0&&x<W&&y>=-SKY&&y<99&&OPEN.has(px[(y+SKY)*W+x]))px[(y+SKY)*W+x]=v}
const curve=(points,u)=>{let i=1;while(points[i][0]<u&&i<points.length-1)i++;const [a,b]=points[i-1],[c,d]=points[i];return b+(d-b)*(u-a)/(c-a)}
const BACK=[[0,1],[.03,8],[.1,13],[.25,19],[.4,21],[.55,19],[.6,19],[.64,23],[.66,16],[.78,10],[.9,5],[1,3]]
const BELLY=[[0,3],[.03,9],[.08,15],[.18,23],[.3,25],[.45,20],[.6,13],[.78,7],[.9,4],[1,3]]
function whale(px,t,from,dir){
 const [rim,back,side,belly,fold,dark]=WHALE.map(color),L=250
 const nose=dir>0?from:400-from,mid=u=>30+Math.sin(t/1500)*3+Math.sin(t/900-u*4)*u*u*9
 const paint=(x,y,v)=>behind(px,x,y,v)
 for(let i=0;i<L;i++){
  const u=i/L,x=nose-dir*i,m=mid(u),a=Math.round(m-curve(BACK,u)),b=Math.round(m+curve(BELLY,u)),lip=m+2+u*22
  if(x<0||x>=W)continue
  for(let y=a;y<=b;y++){
   const v=(y-a)/(b-a)
   let c=v<.5-u*.1?back:v<.62?side:belly
   if(y-a<2)c=y===a?rim:side
   if(c===belly&&u<.5&&(b-y)%4===0)c=fold
   if(u<.17&&Math.abs(y-lip)<.8)c=dark
   if(b-y<1)c=fold
   paint(x,y,c)
  }
 }
 const ex=nose-dir*46,ey=mid(.18)+9
 for(const [dx,dy,c] of [[-1,-1,rim],[0,-1,rim],[1,-1,rim],[-1,0,dark],[0,0,dark],[1,0,dark],[0,1,dark],[2,0,rim]])paint(ex+dx,ey+dy,c)
 for(let i=0;i<9;i++)for(let k=0;k<2;k++)paint(nose-dir*(6+noise(i,70)*34)+k,mid(.05)-6+noise(i,71)*9,rim)
 // The long fin hangs from the chest and beats slowly.
 const beat=Math.sin(t/1300)*.35
 for(let i=0;i<64;i++){
  const s=i/64,x=nose-dir*(74+i*.86),y=mid(.3)+17+Math.sin(s*1.9+beat)*24*s+beat*18*s,h=Math.round(10*Math.sqrt(1-s)*(.6+.6*Math.min(1,s*5)))
  for(let j=0;j<h;j++)paint(x,y+j-h/2,j<1?rim:j<h*.55?side:belly)
 }
 for(const up of [-1,1])for(let i=0;i<40;i++){
  const s=i/40,y=mid(1)+up*s*s*15+up*s*3-Math.sin(t/900-4)*9*s,h=Math.round(11*Math.sin(Math.min(1,s*.92+.12)*Math.PI)**.8)
  for(let j=0;j<h;j++)paint(nose-dir*(L-8+i),y+j-h/2,j<1?rim:up<0?j<h-2?back:side:j<h*.6?side:back)
 }
}
const FISH=[['d.aab.','.baakb','d.ccc.'],['..aab.','dbaakb','..ccc.']],TURN=['a','a','b']
function school(px,t,x,y,wide,tall,pace,seed,many){
 for(let i=0;i<many;i++){
  const dx=(noise(i,seed)-.5)*54,dy=(noise(i,seed+1)-.5)*20,a=t/pace+seed-dx*.012-dy*.01,go=Math.cos(a)
  const X=x+Math.sin(a)*wide+dx*(.75+.25*Math.sin(t/2300+seed)),Y=y+Math.sin(a*2.4)*tall+dy+Math.sin(t/300+i*2)*.8
  const rows=Math.abs(go)<.14?TURN:FISH[t/130+i&1],n=rows[0].length
  for(let j=0;j<3;j++)for(let k=0;k<n;k++){const c=SCALES[rows[j][k]];if(c)behind(px,X+(go<0?n-1-k:k),Y+j,color(c))}
 }
}
function jelly(p,t,x,y,r,seed){
 const a=t/(620+seed*90)+seed*2,beat=Math.sin(a),w=r+Math.round(beat*1.4),h=Math.round(r*.8-beat*1.2),X=x+Math.sin(t/4100+seed)*7,Y=Math.round(y+Math.sin(t/5200+seed*3)*9-Math.sin(a+.9)*2)
 for(let k=-2;k<=2;k++)for(let j=0;j<r*2.1;j++){
  const sway=Math.sin(j*.32-t/330+k+seed)*(1+j*.09)
  p.box(X+k*w*.38+sway,Y+j,k%2?1:2,1,j>r*1.5?CORAL[2]:k%2?CORAL[4]:CORAL[3])
 }
 for(let j=-h;j<=1;j++){const c=Math.round(w*Math.sqrt(1-Math.max(0,-j/(h+.4))**2));p.box(X-c,Y+j,c*2+1,1,j<-h*.6?CORAL[5]:j<-h*.2?CORAL[4]:CORAL[3])}
 p.box(X-w*.45,Y-h*.45,w*.9,2,CORAL[5]);p.box(X-w*.6,Y-h+2,2,1,'fff6ea')
 for(let k=-w;k<=w;k+=3)p.box(X+k,Y+2,2,1,CORAL[2])
}
// Grows behind the corals, so it leaves their colours alone.
const FRONT=new Set([...CORAL,...EMBER].map(c=>color(c)|0))
function kelp(px,t,x,y,tall,seed){
 const [edge,dark,mid,lit]=TEAL.slice(1).map(color)
 for(let j=0;j<tall;j++){
  const s=j/tall,X=Math.round(x+Math.sin(t/1700+seed-s*2.6)*10*s*s+Math.sin(t/900+seed*2-s*6)*2.5*s),w=Math.round(2+5*Math.sin(Math.min(1,s*.85+.15)*Math.PI)**.7),row=(y-j+SKY)*W
  const a=Math.round(X-(w>>1)-(j+seed*3)%9*.25),b=Math.round(X+(w>>1)+(j+4+seed*3)%9*.25)
  for(let i=Math.max(0,a);i<Math.min(W,b);i++)if(j>34||!FRONT.has(px[row+i]))px[row+i]=i===b-1?lit:i===X&&w>3?edge:i>X?mid:dark
 }
}
export default {
 id:'deep',name:'Sunken City',
 still(p){
  p.fade(-50,FLOOR+4,WATER)
  // The city far behind, only just there.
  for(const [x,w,h,kind] of [[2,30,34,0],[40,18,50,1],[74,34,27,2],[112,20,42,1],[134,30,30,0],[236,30,44,2],[272,20,56,1],[300,32,30,0],[330,24,46,1],[362,36,30,2]]){
   const c=CITY[kind%2],top=FLOOR-h
   if(kind===2){p.oval(x+w/2,top+8,w*.42,9,c);p.box(x+w/2-1,top-7,2,7,c)}
   if(kind===1){p.poly(c,x-2,top+7,x+w/2,top-4,x+w+2,top+7);p.box(x-1,top+6,w+2,3,c)}
   if(kind===0)for(let i=0;i<4;i++)p.box(x-9+i*6,FLOOR-h*(i+1)/4,w+18-i*12,h/4+1,c)
   else p.box(x,top+8,w,h,c)
   for(let i=3;i<w-3;i+=6)p.box(x+i,top+16,2,h-20,CITY[2])
  }
  p.fade(FLOOR,150,['2f909c','4fa09c','86c6ac','add29c','a3cb98','6fb8a4','4a8d90','2f7890','24546c'])
  for(let x=0;x<400;x++){const h=3+2.4*Math.sin(x*.035)+1.6*Math.sin(x*.09+2);p.box(x,FLOOR+1-h,1,h+1,'2f909c');p.box(x,FLOOR+1-h,1,1,'4fa09c')}
  for(let i=0;i<70;i++){const y=94+noise(i,8)*54,k=(y-80)/60;p.box(noise(i,9)*400,y,(8+noise(i,10)*22)*k,1,y<120?'c6dea6':y<136?'a3cb98':'4a8d90');p.box(noise(i,9)*400+3,y+1,(8+noise(i,10)*18)*k,1,y<120?'86c6ac':y<136?'6fb8a4':'24546c')}
  paving(p)
  beam(p,-1,6.3,15.2,HAZE);beam(p,1,13.2,17.6,HAZE)
  for(const w of [7,10])column(p,-1,w,HAZE)
  column(p,1,10,HAZE,26)
  column(p,-1,14,HAZE);column(p,1,14,HAZE)
  column(p,-1,19,HAZE);column(p,1,19,HAZE,62)
  column(p,-1,27.4,NEAR);column(p,1,27.4,NEAR)
  carve(p,160,-4,240,104,head,()=>MARBLE)
  carve(p,160,-4,240,44,crown,()=>GOLD)
  carve(p,236,50,272,104,fist,()=>MARBLE)
  trident(p,247)
  sand(p)
  drum(p,146,99,6,13,['17506a','3795a9','4fabb2','6cbfb9','8fd3c4'])
  for(const x of [92,308]){
   p.ring(x,{top:'86c6ac',light:'e6f7dc',rim:'4fa09c',side:'2f7890',dark:'17506a'})
   for(let a=.08;a<3.1;a+=.105){const X=x+61*Math.cos(a),Y=125+13*Math.sin(a);p.box(X,Y,1,4,'2f7890');p.box(X+1,Y,1,4,'78bdb2')}
   p.oval(x,121,48,8,GOLD[2]);p.oval(x,121,46,7,'78bdb2');p.oval(x,121,30,4,GOLD[2]);p.oval(x,121,28,3,'86c6ac')
   for(let k=0;k<20;k++){const a=k*Math.PI/10;p.box(x+Math.round(38*Math.cos(a))-1,121+Math.round(5.7*Math.sin(a)),3,1,k%2?'a4d8ba':GOLD[3])}
  }
  // A wine jar that rolled here a long time ago.
  p.oval(183,146,12,2,'24546c')
  p.art(['...cbbk...','....bk....','.cc.bk.kk.','c.cbbdk..k','c.cbbdk..k','.cbbbbddk.','.cbbbbddk.','.kkkkkkkk.','.caabaadk.','.kkkkkkkk.','..cbbbdk..','...cbdk...','....bk....'],{a:GOLD[4],b:EMBER[2],c:EMBER[4],d:EMBER[1],k:EMBER[0]},178,134)
  p.oval(183,147,8,1,'a3cb98')
  for(const side of [0,1]){
   const X=x=>side?399-x:x
   fan(p,X(20),153,side?19:16,side?CORAL:EMBER,4+side)
   p.oval(X(4),153,34,13,NEAR[0]);p.oval(X(2),154,30,13,NEAR[1]);p.oval(X(-2),154,25,12,NEAR[2])
   fan(p,X(5),149,side?26:30,side?EMBER:CORAL,side)
   for(let i=0;i<5;i++){const x=X(17+i*4),h=[7,12,9,13,6][i];p.box(x-1,151-h,4,h,TEAL[2]);p.box(x-1,151-h,2,h,TEAL[3]);p.box(x-1,151-h,4,1,TEAL[5]);p.box(x,151-h,2,1,TEAL[0])}
  }
 },
 live(p,t){
  const px=new Int32Array(p.pixels.buffer),cycle=t%25000,pass=(cycle-5000)/12000
  if(pass>0&&pass<1)whale(px,t,pass*700-20,Math.floor(t/25000)%2?-1:1)
  const dim=Math.max(0,Math.min(1,Math.min(pass,1-pass)*4))
  for(let i=0;i<16;i++){const x=(t/90+noise(i,30)*60)%520-60,y=58+noise(i,31)*14+Math.sin(t/800+i)*1.5;p.box(x,y,3,1,'1d7a94');p.box(x-1,y+(t/160+i&1),1,1,'1d7a94')}
  school(px,t,205,32,130,14,3900,1,38)
  jelly(p,t,34,40,9,1);jelly(p,t,368,50,8,2);jelly(p,t,152,18,5,3);jelly(p,t,104,-26,8,4);jelly(p,t,292,-30,6,5)
  for(const [x,h,s] of [[-1,134,0],[10,72,2],[4,98,4.1],[400,118,1],[390,64,3.4],[396,86,5.2]])kelp(px,t,x,149,h,s)
  for(let i=0;i<34;i++){const l=(6+noise(i,5)*26)*(1+.5*Math.sin(t/700+i*2));p.box((noise(i,4)*460+t/(90+i))%460-30-l/2,-50+noise(i,3)**1.7*24,l,1,'ffffff')}
  const ray=color('d8fff0')
  for(let k=0;k<6;k++){
   const top=22+k*70,sway=wave(t/3100+k*1.9)*9+wave(t/7300+k)*8,force=(.55+.45*wave(t/2500+k*2.3+9))*(1-dim*.85)
   for(let y=-50;y<98;y++){
    const s=(y+50)/150,x=top+((top-200)*.42+sway)*s,w=5+s*15,a=Math.round((5-Math.floor(s*5))*force*1.35)
    if(a>0){wash(px,x-w,x+w,y,ray,a);wash(px,x-w*.45,x+w*.3,y,ray,a)}
   }
  }
  const glint=color('f4ffdc')
  if(dim<1)for(let y=97;y<150;y++){
   const k=60/(y-78),row=wave(y*.31+t/1300)*1.3,a=Math.round((1-dim)*8)
   for(let x=0;x<W;x++){const c=wave(x*k*.075+row+t/1900+20)+wave(x*k*.043-row*1.4-t/2300+y*.2+60);if(c>-.11&&c<.11)wash(px,x,x+1,y,glint,a)}
  }
  if(dim)for(let y=-50;y<150;y++)wash(px,0,W,y,color('0c3c62'),Math.round(dim*4)*2)
  // While the whale is above him, the giant looks back.
  if(pass>.36&&pass<.66)for(const [x,y] of [[189,48],[206,51]]){
   p.glow(x,y,9,6,'ffe98c',.45,3);p.box(x-4,y,8,2,'ffe98c');p.box(x-3,y-1,6,1,'f6c655');p.box(x-2,y,4,2,'fffbd0')
  }
  for(let i=0;i<22;i++){
   const life=(t/(5200+noise(i,20)*4200)+noise(i,21))%1,x=[24,166,236,376][i%4]+noise(i,22)*12+Math.sin(life*22+i)*2.5,y=122-life*176,r=i%3
   if(r)p.art([['.a.','a.b','.b.'],['.aa.','a..b','a..b','.bb.']][r-1],{a:'f4fff6',b:'9fe8dc'},x,y);else p.box(x,y,1,1,'d8fff0')
  }
 }
}
