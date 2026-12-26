// Kraken Storm: the deck of an old ship at night, and the thing that found it.
import {color,noise,speck,SKY,W} from './pen.js'

const AIR=['0d1730','142341','1d3553','2a4d68','42707f','74a39a','b5d9b4']
const SKIN=['1d1638','30245a','4a3474','6b4a88','96698f','cf9a9a','8fc4ae']
const BLAZE=['30245a','4a3474','6f63a0','9a9ac0','c9d8dc','f4fff0','f4fff0']
const WOOD=['2a1b2e','452a38','65403f','875947','ad7a50','dba866']
const CLOTH=['2c3a52','465670','6f7f8c','a3aba2']
const FOAM=['e4f6dc','a4d8c0']
const FIRE=['c8581e','f2952e','ffd05e','fff6c4']
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ink=ramp=>ramp.map(c=>color(c)|0)
const bump=(x,y,cx,cy,a,b,h)=>{const d=1-((x-cx)/a)**2-((y-cy)/b)**2;return d>0?h*Math.sqrt(d):0}
const swell=(x,y,cx,cy,a,b,h)=>{const d=1-((x-cx)/a)**2-((y-cy)/b)**2;return d>0?h*d:0}

// Chisels a shape out of heights and keeps it as tones: 0 is empty, 1 the darkest. A height below 0 is empty.
function chisel(w,h,z,light){
 const tones=new Uint8Array(w*h),up=(x,y,o)=>{const v=x<0||y<0||x>=w||y>=h?-1:z[y*w+x];return v<0?o:v}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const o=z[y*w+x]
  if(o<0)continue
  const dx=clamp((up(x+1,y,o-3)-up(x-1,y,o-3))/2,-3,3),dy=clamp((up(x,y+1,o-3)-up(x,y-1,o-3))/2,-3,3)
  tones[y*w+x]=clamp(Math.floor(light(x,y,dx,dy,1/Math.hypot(dx,dy,1))),0,5)+1
 }
 return {w,h,tones}
}
const HEAD=(()=>{
 const w=132,h=120,z=new Float32Array(w*h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x-66,m=Math.abs(u),lean=u-(62-y)*.16
  const mantle=Math.max(bump(lean,y,0,50,43,49,42),bump(lean,y,0,30,30,30,36)),brow=bump(m,y,28,88,23,20,20),neck=bump(u,y,0,112,48,44,34)
  let v=Math.max(mantle,brow&&brow+20,neck)||-1
  if(v>0){
   v+=(1.1*Math.sin(m*.42+Math.sin(y*.09)*1.5))*clamp((y-34)/30,0,1)-swell(m,y,28,92,15,10,16)+swell(m,y+(m-28)*.3,27,75,21,5.5,10)
   for(let i=0;i<5;i++){const r=2+noise(i,3)*2.4;v+=swell(m,y,12+i*6.5,66-i*2.6-noise(i,2)*5,r,r*.8,2.6)}
  }
  z[y*w+x]=v
 }
 const head=chisel(w,h,z,(x,y,dx,dy,n)=>(dx*(x<66?.35:-.35)+dy*.75+.36)*n*4.6+.9),t=head.tones
 for(let i=0;i<15;i++)for(const s of [-1,1]){
  const cx=70+s*(7+noise(i,5)*34),cy=9+noise(i,6)*44,r=.9+noise(i,7)*2.6
  for(let y=-4;y<5;y++)for(let x=-6;x<7;x++){const j=Math.round(cy+y)*w+Math.round(cx+x);if(Math.hypot(x/1.5,y)<r&&t[j]>1&&t[j]<6)t[j]++}
 }
 // The light behind it draws a thin edge.
 for(let x=0;x<w;x++){let y=0;while(y<86&&!t[y*w+x])y++;if(y<86){t[y*w+x]=7;if(y<60&&x%5)t[(y+1)*w+x]=Math.max(5,t[(y+1)*w+x])}}
 return head
})()

// One arm from foot to tip. at(s) gives its place and direction, for s from 0 to 1. hide(s) gives the columns where something is in front of it.
const DOME=Float32Array.from({length:33},(_,i)=>Math.sqrt(1-(i/32)**2)*.35)
function arm(px,long,wide,at,skin,cups,side,hide=()=>[1,0]){
 const [edge,dark,mid,lit,shine]=skin,[cup,pit]=cups
 let next=wide*.9
 for(let d=0;d<long;d+=.75){
  const s=d/long,[x,y,a]=at(s),[from,to]=hide(s),r=Math.max(1.3,wide*(1-s)**.75),nx=-Math.sin(a),ny=Math.cos(a),slope=(nx*-.35+ny*-.8)*.9
  if(from<0&&to>W)continue
  for(let u=-r;u<=r;u+=.75){
   const X=Math.round(x+nx*u),Y=Math.round(y+ny*u)
   if(X<0||X>=W||Y<-SKY||Y>149||X>=from&&X<=to)continue
   const k=u/r,m=k<0?-k:k,l=slope*k+DOME[m*32|0]
   px[(Y+SKY)*W+X]=m>.9&&r>3?edge:l>.72?shine:l>.38?lit:l>-.02?mid:dark
  }
  next-=.75
  if(next<0&&r>2){
   next=r*.85
   const cx=x+nx*r*.52*side,cy=y+ny*r*.52*side,q=r*.36,n=Math.ceil(q)
   for(let j=-n;j<=q;j++)for(let i=-n;i<=q;i++){
    const X=Math.round(cx+i),Y=Math.round(cy+j),e=Math.hypot(i,j)
    if(e<=q&&X>=0&&X<W&&Y>=-SKY&&Y<150&&!(X>=from&&X<=to))px[(Y+SKY)*W+X]=e<q*.45?pit:cup
   }
  }
 }
}
// Grows from a point in the direction a. bend(s) says how much it turns on each step.
const free=(x,y,a,bend)=>s=>{a+=bend(s)*.75;x+=Math.cos(a)*.75;y+=Math.sin(a)*.75;return [x,y,a]}
// Comes over the rail from the left and winds around the mast. Its tip lets go, to feel around.
const turn=s=>s*15.6-1.3,EVERYWHERE=[-1,W+1]
function coil(t){
 const where=s=>{const q=turn(s),out=Math.max(0,s-.8),far=Math.max(0,.13-s),R=17+Math.sin(t/1500-s*5)*1.2+out*150+far*150;return [26+Math.sin(q)*R,97-s*91-out*26+far*20+Math.sin(t/900-s*9)*out*18]}
 return s=>{const [x,y]=where(s),[X,Y]=where(s+.004);return [x,y,Math.atan2(Y-y,X-x)]}
}
// A row of rolling waves. Each one climbs slowly and falls steeply, and its foam sits on the top.
function sea(px,t,base,tall,long,pace,seed,to,ramp){
 const [foam,mist,lit,body,deep]=ramp,heave=Math.sin(t/1900+seed)*2
 for(let x=0;x<W;x++){
  const run=x/long-t/pace+1000+seed,n=Math.floor(run),f=run-n,big=.62+.38*noise(n&1023,seed)
  const rise=f<.66?f/.66:(1-f)/.34,h=rise*rise*(3-2*rise)*rise**.35*big*tall,top=Math.round(base-h+heave+Math.sin(x*.11+t/500+seed)*1.1)
  const near=speck(x,top,1.55-Math.abs(x-200)/95),cap=h>tall*.5?Math.round((h/tall-.45)*7+noise(n*31+(f*long/3|0)&4095,seed)*4):h>tall*.25?1:0
  for(let y=Math.max(-SKY,top);y<to;y++){
   const d=y-top,fold=(d+f*9|0)%8
   px[(y+SKY)*W+x]=d<cap?near&&(d<cap-1||cap<2)?foam:mist:d<cap+3?lit:fold===0&&d<tall*1.3&&noise((x>>3)+n*7&4095,d>>2)>.35?lit:d<tall*.8?body:deep
  }
 }
}
const RAIL=84,GAP=[172,229]
function rail(p){
 for(const [a,b] of [[0,GAP[0]],[GAP[1],400]]){
  for(let x=a+6;x<b;x+=15){p.box(x,RAIL+4,5,12,WOOD[2]);p.box(x,RAIL+4,1,12,WOOD[4]);p.box(x+4,RAIL+4,1,12,WOOD[0]);p.box(x-1,RAIL+8,7,3,WOOD[3]);p.box(x-1,RAIL+10,7,1,WOOD[1])}
  p.box(a,RAIL+15,b-a,3,WOOD[2]);p.box(a,RAIL+15,b-a,1,WOOD[4])
  p.box(a,RAIL,b-a,5,WOOD[2]);p.box(a,RAIL-1,b-a,2,WOOD[4]);p.box(a,RAIL+4,b-a,1,WOOD[0])
 }
 for(const [x,s] of [[GAP[0],1],[GAP[1],-1]]){
  p.poly(WOOD[2],x-s*4,RAIL-1,x+s*7,RAIL+1,x,RAIL+2,x+s*5,RAIL+5,x-s*4,RAIL+5);p.line(x,RAIL-1,x+s*7,RAIL+1,WOOD[5])
  p.poly(WOOD[3],x-s*2,RAIL+15,x+s*8,RAIL+14,x+s*3,RAIL+17,x+s*6,RAIL+18,x-s*2,RAIL+18)
 }
}
function mast(p,from){
 for(let i=0;i<12;i++)p.box(20+i,from,1,106-from,WOOD[[0,1,1,2,2,2,3,3,4,4,5,3][i]])
 for(const y of [-30,54,88])if(y>=from){p.box(19,y,14,4,'3d4660');p.box(19,y,14,1,'6e7a90');p.box(19,y+3,14,1,'22263c')}
}
function lantern(p,t,x,side,seed){
 p.box(x-2,50,4,RAIL-50,WOOD[2]);p.box(x-2,50,1,RAIL-50,WOOD[side>0?1:4]);p.box(x+1,50,1,RAIL-50,WOOD[side>0?5:0]);p.box(x-3,48,6,3,WOOD[4]);p.box(x-3,80,6,4,WOOD[1])
 p.line(x,52,x+side*12,49,'3d4660',2)
 const a=Math.sin(t/820+seed)*.24+Math.sin(t/2300+seed)*.1,X=x+side*12+Math.sin(a)*13,Y=50+Math.cos(a)*13,f=noise(Math.floor(t/140),seed)
 p.line(x+side*12,50,X,Y-5,'6e7a90')
 p.glow(X,Y+1,19+f*2,17+f*2,FIRE[2],.3,2)
 p.art(['...kk...','..kkkk..','.kkkkkk.','.kabbak.','.kbccbk.','.kbccbk.','.kbccbk.','.kabbak.','.kkkkkk.','..kkkk..'],{k:'22263c',a:FIRE[1],b:FIRE[2],c:FIRE[3]},X-4,Y-5)
}
// The torn sail. Its lower edge flaps, and the wind runs through it in folds.
function sail(p,t){
 for(let x=-4;x<88;x++){
  const strip=Math.floor((x+4)/16),u=(x+4)%16/16,torn=[30,37,24,33,13,20][strip]
  const low=torn-Math.abs(u-.5)**1.4*22-noise(x+9,42)*2.5+Math.sin(t/270+x*.14)*1.8+Math.sin(t/610+strip*2)*1.6,hole=((x-49)/6)**2
  for(let y=5;y<low;y++){
   if(hole+((y-14)/5)**2<1)continue
   const fold=Math.sin(x*.21-t/470+y*.06)+Math.sin(x*.075+t/900)*.6
   p.box(x,y,1,1,CLOTH[y>low-1.5?0:y<8?1:fold>1.3?3:fold>.5?2:fold>-.6?1:0])
  }
 }
 p.box(-4,1,98,4,WOOD[2]);p.box(-4,1,98,1,WOOD[4]);p.box(-4,4,98,1,WOOD[0]);p.box(92,0,3,6,WOOD[1])
 for(let x=3;x<90;x+=16){p.box(x,0,3,6,CLOTH[3]);p.box(x+2,0,1,6,CLOTH[1])}
}
const EYE=ink(['1a0f22','8a2f1e','c8581e','f2952e','ffd05e','fff6c4'])
// look runs from -1, left, to 1, right. open runs from 0 to 1.
function eye(px,x,y,side,look,open){
 const [black,rim,...iris]=EYE
 for(let j=-9;j<=9;j++)for(let i=-13;i<=13;i++){
  const d=Math.hypot(i/13,j/9)
  if(d>1||j<-9+(1-open)*17-i*side*.38+2||j>9-(1-open)*4||y+j>99)continue
  const pupil=Math.hypot((i-look*5)/(1.6+open*.9),(j-1)/7.4)<1,ray=Math.hypot(i-look*5,(j-1)*1.2)
  px[(y+j+SKY)*W+x+i]=d>.88?black:pupil?black:ray<4.2?iris[3]:ray<6.8?iris[2]:ray<9.6?iris[1]:d>.74?rim:iris[0]
 }
 if(open>.6)for(const [i,j] of [[-3,-3],[-2,-3],[-3,-2],[-2,-2],[3,3]])px[(y+j+SKY)*W+x+i+Math.round(look*4)]=iris[3]
}
const HIT=[300,110,200,330,70]
const GLARE=[ink(['142341','1d3553','2a4d68','42707f','74a39a','b5d9b4','e4f6dc']),ink(['1d3553','2a4d68','42707f','74a39a','b5d9b4','e4f6dc','f4fff0'])].map(to=>new Map(ink(AIR).map((c,i)=>[c,to[i]])))
// One flash lights one part of the clouds. Then, for a moment, you see what stands behind them.
function lightning(p,px,t){
 const n=Math.floor(t/7100),q=t%7100-2600,x=HIT[n%5]
 if(q<0||q>640)return 0
 const level=q<130?2:q<210?1:q<400?2:1,to=GLARE[level-1]
 for(let y=-SKY;y<92;y++)for(let i=Math.max(0,x-104);i<Math.min(W,x+104);i++){
  const at=(y+SKY)*W+i,d=Math.hypot((i-x)/104,(y-14)/96),c=d<.7||speck(i,y,(1-d)/.3)?to.get(px[at]):0
  if(c)px[at]=c
 }
 if(x!==200){
  const s=x<200?1:-1,dark=color(level>1?'1d3553':'142341')|0
  arm(px,193,20,free(x-s*42,99,-1.57,u=>s*(.001+(u>.27?.021:0)+(u>.68?.035:0))),[dark,dark,dark,dark,dark],[color(level>1?'2a4d68':'1d3553')|0,dark],s)
 }
 if(level>1)for(let k=0,X=x+14,Y=-50;k<13;k++){
  const NX=X+(noise(k,n%5+50)-.5)*22,NY=Y+9
  p.line(X,Y,NX,NY,'f4fff0',k<9?2:1)
  if(k%4===2)p.line(NX,NY,NX+(noise(k,51)-.5)*46,NY+15,'b5d9b4')
  X=NX;Y=NY
 }
 return x===200?level:0
}
const SWELL=[ink([...FOAM,'4a8594','2f5f76','264e68']),ink([...FOAM,'4f9c98','27707c','1c5468']),ink([...FOAM,'62b8a0','2b7f80','1b5a68'])]
export default {
 id:'kraken',name:'Kraken Storm',
 still(p){
  p.fade(-50,100,['142341','1d3553','42707f','74a39a','42707f','2a4d68','1d3553'])
  // Clouds turn around the one hole in the storm. They are light on the side of the hole.
  const z=new Float32Array(400*140).fill(-1)
  const puff=(a,b,r,lift)=>{for(let y=Math.max(0,Math.ceil(b-r*.8));y<Math.min(140,b+r*.8);y++)for(let x=Math.max(0,Math.ceil(a-r*1.6));x<Math.min(400,a+r*1.6);x++){const d=bump(x,y,a,b,r*1.6,r*.8,r)+lift;if(d>lift&&d>z[y*400+x])z[y*400+x]=d}}
  for(let ring=4;ring>=0;ring--)for(let i=0,n=11+ring*5;i<n;i++){
   const a=(i+noise(i,ring)*.7+ring*.4)/n*Math.PI*2,r=ring*44+82+noise(i,ring+9)*16,x=200+Math.cos(a)*r*1.05,y=70+Math.sin(a)*r*.48,big=11+ring*3+noise(i,ring+20)*7
   for(let k=0;k<7;k++)puff(x+(k-3)*big*.62,y+(k-3)*Math.cos(a)*Math.sign(Math.sin(a))*-big*.16+noise(i*9+k,ring)*5,big*(1-Math.abs(k-3)*.17)*(.8+noise(i*9+k,ring+3)*.4),(4-ring)*7)
  }
  const bank=chisel(400,140,z,(x,y,dx,dy,n)=>{const X=200-x,Y=70-y,far=Math.hypot(X,Y*2),k=1/(far+1);return ((-dx*X-dy*Y*1.6)*k*.75+.3)*n*3.6+2.2-far/110+(speck(x,y,.5)?.2:0)})
  for(let i=0;i<bank.tones.length;i++)if(bank.tones[i])p.dot(i%400,Math.floor(i/400)-50,AIR[bank.tones[i]-1])
  // The deck.
  for(let y=99;y<150;y++)for(let x=0;x<400;x++){
   const w=(y-30)/60,plank=Math.floor((x-200)/w/11+100),u=(x-200)/w/11+100-plank,far=Math.abs(x-200)/200,cut=(y*1.7/w+noise(plank,2)*60|0)%34===0
   const l=2.9-far*1.5-(y>136?(y-136)/14:0)+noise(plank,1)*.8+(speck(x,y,.5)?.25:-.25)
   p.dot(x,y,u<.75/w/11*1.1||cut?WOOD[l>2.2?1:0]:WOOD[clamp(Math.floor(l),1,4)])
  }
  // A round hatch with a rope around it for each fighter.
  for(const x of [92,308]){
   p.ring(x,{top:WOOD[3],light:WOOD[4],rim:WOOD[1],side:WOOD[1],dark:WOOD[0]})
   for(let a=0;a<Math.PI*2;a+=.026){const X=x+61*Math.cos(a),Y=123+12.5*Math.sin(a),k=Math.floor(a/.052)%2;p.box(X-1,Y-1,2,3,k?WOOD[5]:WOOD[4]);if(k)p.box(X-1,Y+1,2,1,WOOD[3])}
   p.oval(x,121,55,9,'3d4660');p.oval(x,120,55,9,'6e7a90');p.oval(x,121,53,8,WOOD[3])
   for(let i=-44;i<=44;i+=11){const h=Math.round(8*Math.sqrt(1-(i/54)**2));p.box(x+i,121-h,1,h*2+1,WOOD[2])}
   for(const i of [-49,-27,27,49])p.box(x+i,121,2,1,'22263c')
  }
  // The mast.
  mast(p,-50)
  // Ropes to the top of the mast.
  for(const [x,y,x1,y1] of [[31,-50,176,-50],[24,-10,-2,30]])p.line(x,y,x1,y1,WOOD[1])
  // A barrel and a chest that nobody closed.
  for(let i=0;i<30;i++){
   const u=(i-14.5)/15,b=Math.round(3*(1-u*u)),c=WOOD[[0,0,1,1,1,2,2,3,4,2][Math.floor(i/3)]]
   p.box(i-9,116-b,1,40,i%6?c:WOOD[0]);p.box(i-9,114-b,1,3,WOOD[2])
   for(const y of [121,136])p.box(i-9,y+b,1,4,i>19&&i<26?'6e7a90':i>10?'3d4660':'22263c')
  }
  p.oval(5,115,13,3,WOOD[1]);p.oval(5,115,11,2,WOOD[2]);p.box(-1,115,12,1,WOOD[1])
  p.poly(WOOD[0],368,134,372,113,404,108,404,134);p.poly(WOOD[1],371,132,375,117,404,112,404,132);p.line(372,113,404,108,WOOD[4],2);p.line(368,133,372,113,WOOD[4],2)
  p.oval(389,134,17,9,FIRE[0]);p.oval(388,133,16,8,FIRE[1])
  for(let i=0;i<34;i++){const a=noise(i,60)*6.3,d=Math.sqrt(noise(i,61)),x=388+Math.cos(a)*d*14,y=130+Math.sin(a)*d*5;p.box(x,y,3,1,FIRE[2]);if(i%4===0)p.box(x,y,1,1,FIRE[3])}
  p.box(367,135,37,16,WOOD[2]);p.box(367,135,37,2,WOOD[4]);p.box(367,142,37,1,WOOD[0]);p.box(367,137,1,14,WOOD[3])
  for(const x of [371,389]){p.box(x,135,5,16,'3d4660');p.box(x,135,1,16,'6e7a90');p.box(x+2,139,1,1,'a9c9cc');p.box(x+2,146,1,1,'a9c9cc')}
  // A grating over the cabin. Somebody down there has left a light on.
  p.poly(WOOD[0],176,128,224,128,232,146,168,146);p.poly(WOOD[4],178,129,222,129,229,145,171,145);p.poly(FIRE[0],181,131,219,131,225,143,175,143);p.poly(FIRE[1],186,133,214,133,219,143,181,143)
  for(let i=0;i<=8;i++)p.line(181+i*4.75,131,175+i*6.25,143,WOOD[1],2)
  for(const y of [131,134,138,143])p.box(181-(y-131)*.5-1,y,40+(y-131),y>137?2:1,WOOD[2])
 },
 live(p,t){
  const px=new Int32Array(p.pixels.buffer),cups=[color('d9a59a')|0,color('4a3474')|0],flash=lightning(p,px,t),skin=ink(flash>1?BLAZE:SKIN)
  // Every 21 seconds the head comes up to see who is still fighting.
  const q=t%21000-9000,up=clamp(q/1500,0,1)*clamp((7600-q)/1500,0,1),rise=up*up*(3-2*up)
  arm(px,108,9,free(122,76,-1.75,s=>-.004-.012*Math.sin(t/2100-s*3)-(s>.55?.36*(s-.55):0)),skin,cups,-1)
  arm(px,112,9,free(278,76,-1.39,s=>.004+.012*Math.sin(t/2400-s*3+2)+(s>.55?.36*(s-.55):0)),skin,cups,1)
  sea(px,t,72,12,118,5200,3,90,SWELL[0])
  const top=Math.round(7+Math.sin(t/1600)*2.4-rise*39)
  for(let y=0;y<HEAD.h;y++)for(let x=0;x<HEAD.w;x++){const c=HEAD.tones[y*HEAD.w+x];if(c&&top+y<100&&top+y>=-SKY)px[(top+y+SKY)*W+134+x]=skin[c-1]}
  if(rise>.1){
   const look=q<2300?0:q<3700?-1:q<5200?1:0,blink=Math.abs(q-3700)<130||Math.abs(q-5900)<110?0:1
   for(const s of [-1,1])eye(px,200+s*28,top+92,s,look,(.25+.55*rise)*blink)
   for(let i=0;i<24;i++){const x=146+noise(i,80)*108,y=top+80+(t/9+noise(i,81)*60)%34;if(q<3200||i<5)p.box(x,y,1,3+i%4,FOAM[i%2])}
  }
  sea(px,t,83,13,150,-6100,5,100,SWELL[1])
  arm(px,215,15,free(375,99,-1.66,s=>-.0025+.005*Math.sin(t/1900-s*4)-(s>.38?.028:0)-(s>.66?.2*(s-.6):0)),ink(SKIN),cups,-1)
  sea(px,t,93,11,104,4300,8,100,SWELL[2])
  rail(p);mast(p,46);sail(p,t)
  const wind=coil(t),plum=ink(SKIN)
  for(const front of [false,true])arm(px,350,11,wind,plum,cups,1,s=>Math.cos(turn(s))>0!==front?EVERYWHERE:front?[1,0]:[20,31])
  lantern(p,t,146,-1,1);lantern(p,t,254,1,4)
  for(const x of [142,258])for(let i=0;i<9;i++){const w=(15-i*1.2)*(.55+.45*Math.sin(t/260+i*1.9+x));p.box(x+(i%3-1)*1.5-w/2,102+i*2,w,1,i<2?FIRE[2]:i<5?WOOD[5]:WOOD[4])}
  for(let i=0;i<90;i++){
   const near=i%3===0,v=near?1:.6,x=(noise(i,90)*500-t*.42*v)%500,y=(noise(i,91)*230+t*.5*v)%230-60,X=x<0?x+500:x
   for(let k=0;k<(near?8:5);k++)p.box(X-k,y+k*1.2,1,2,near?'a9c9cc':'5f8294')
  }
  for(let i=0;i<18;i++){const k=t/420+noise(i,95),n=Math.floor(k),x=noise(i*50+n&4095,96)*400,y=102+noise(i*50+n&4095,97)*46,o=k-n;if(o<.5){p.box(x-1-o*4,y-o*3,1,1,'a9c9cc');p.box(x+1+o*4,y-o*3,1,1,'a9c9cc');if(o<.25)p.box(x-1,y,3,1,'74a39a')}}
 }
}
