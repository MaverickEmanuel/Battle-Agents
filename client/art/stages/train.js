// Night Express: a fight on the roof of a train that never stops.
import {createPen,noise} from './pen.js'

const TAU=Math.PI*2,W=400
// A piece of country, some screens wide, whose end fits its beginning. draw gets a pen that moves everything sideways.
function strip(screens,draw){
 const wide=screens*W,pixels=new Uint32Array(wide*200)
 for(let k=0;k<screens;k++){
  const p=createPen()
  for(const by of [-wide-k*W,-k*W,wide-k*W])draw({
   box:(x,...a)=>p.box(x+by,...a),oval:(x,...a)=>p.oval(x+by,...a),art:(r,c,x,...a)=>p.art(r,c,x+by,...a),
   poly:(c,...at)=>p.poly(c,...at.map((v,i)=>i%2?v:v+by)),line:(a,b,c,...d)=>p.line(a+by,b,c+by,...d)
  },wide)
  for(let y=0;y<200;y++)pixels.set(p.pixels.subarray(y*W,y*W+W),y*wide+k*W)
 }
 let top=0,end=200
 while(top<end&&!pixels.subarray(top*wide,top*wide+wide).some(v=>v))top++
 while(end>top&&!pixels.subarray(end*wide-wide,end*wide).some(v=>v))end--
 return {pixels,wide,top,end}
}
function pass(p,{pixels,wide,top,end},by,x0=0,x1=W){
 const to=p.pixels,off=((Math.round(by)%wide)+wide)%wide
 for(let y=top;y<end;y++)for(let x=x0,i=y*W+x0,j=(off+x0)%wide;x<x1;x++,i++){const v=pixels[y*wide+j];if(v)to[i]=v;if(++j===wide)j=0}
}
// The same for something that only comes by once, with its left edge at x
const place=(p,s,x)=>pass(p,s,-x,Math.max(0,Math.round(x)),Math.min(W,Math.round(x)+s.wide))
function peak(p,x,base,h,w,[lit,snow,shade,rock]){
 const X=v=>x+v*w,Y=v=>base-h*v
 p.poly(shade,X(-1),Y(0),X(-.55),Y(.4),X(-.4),Y(.46),X(-.12),Y(.86),X(0),Y(1),X(.1),Y(.9),X(.3),Y(.56),X(.46),Y(.48),X(1),Y(0))
 p.poly(rock,X(.12),Y(.5),X(.3),Y(.34),X(.42),Y(.4),X(.8),Y(.1),X(.6),Y(0),X(-.1),Y(0),X(.2),Y(.24))
 p.poly(snow,X(-1),Y(0),X(-.55),Y(.4),X(-.4),Y(.46),X(-.12),Y(.86),X(0),Y(1),X(.03),Y(.8),X(-.06),Y(.66),X(.07),Y(.5),X(-.1),Y(.36),X(-.02),Y(.2),X(-.3),Y(0))
 p.poly(lit,X(-.4),Y(.46),X(-.12),Y(.86),X(0),Y(1),X(-.05),Y(.8),X(-.14),Y(.66),X(-.12),Y(.52),X(-.24),Y(.4),X(-.3),Y(.48))
}
const far=strip(2,p=>{
 for(const [x,h,w] of [[40,38,70],[150,30,62],[236,46,84],[340,33,66],[430,42,78],[545,29,60],[620,48,86],[716,35,68]])peak(p,x,88,h,w,['dbe8fb','b4c9ee','8ba7de','7391cd'])
 p.box(0,84,800,8,'9db7e6')
})
const near=strip(3,(p,wide)=>{
 for(const [x,h,w] of [[70,30,64],[190,22,58],[300,33,72],[420,20,52],[520,28,66],[640,34,74],[770,21,56],[880,30,68],[1010,24,60],[1110,31,66]])peak(p,x,92,h,w,['a9c1ec','86a3da','5f7fc0','4f6fb2'])
 for(let x=0;x<wide;x+=4){const h=5+noise(x,3)*5+3*Math.sin(x/wide*TAU*5);tree(p,x,90,h,['5e7dbd','4a68aa'])}
})
function tree(p,x,y,h,[snow,dark]){
 for(let j=0;j<h;j++){const r=Math.floor(j*.24+(j%4)*.4);p.box(x-r,y-h+j,2*r+1,1,dark);if(j%4<2)p.box(x-r,y-h+j,r+(j%4?0:1),1,snow)}
}
function house(p,x,y,w,h,k){
 p.box(x,y-h,w,h,'3a4a80');p.box(x+w-3,y-h,3,h,'2d3a6a')
 p.poly('c9d9f5',x-2,y-h+1,x+3,y-h-6,x+w-3,y-h-6,x+w+2,y-h+1);p.box(x-2,y-h+1,w+4,1,'7f98cc')
 p.box(x+w-7,y-h-9,3,5,'2d3a6a');p.box(x+w-7,y-h-10,3,1,'e6effc')
 for(let i=0;i<Math.floor((w-3)/5);i++)if(noise(i,k)<.75){p.box(x+2+i*5,y-h+4,3,3,'ffc65c');p.box(x+2+i*5,y-h+4,1,1,'fff0b0');p.box(x+1+i*5,y,5,1,'f3dcb4')}
}
const village=strip(4,(p,wide)=>{
 for(let x=0;x<wide;x++){const y=Math.round(91+1.6*Math.sin(x/wide*TAU*4)+Math.sin(x/wide*TAU*11));p.box(x,y,1,20,'8fabdd');p.box(x,y,1,1,'c3d6f5')}
 for(const at of [0,610,1130])for(let i=0;i<13;i++){
  const x=at+90+i*21+noise(i,at)*7,w=13+Math.round(noise(i,at+1)*8)
  if(i===6){p.box(x,72,9,20,'3a4a80');p.box(x+6,72,3,20,'2d3a6a');p.poly('c9d9f5',x-1,73,x+4,56,x+10,73);p.box(x+4,51,1,6,'ffd98a');p.box(x+3,53,3,1,'ffd98a');p.box(x+3,76,3,5,'ffc65c')}
  else house(p,x,92+(i%3),w,9+Math.round(noise(i,at+2)*4),i+at)
  if(i%2)tree(p,x-3,95,11+noise(i,at+3)*5,['9db7e6','40599a'])
 }
 for(let i=0;i<60;i++){const x=noise(i,70)*wide;tree(p,x,96,8+noise(i,71)*8,['9db7e6','40599a'])}
})
const pines=strip(3,(p,wide)=>{
 for(let i=0;i<70;i++){const x=i*17+noise(i,80)*9;if(noise(Math.floor(i/5),81)<.35)continue;tree(p,x,108,12+noise(i,82)*13,['6f8cc8','26386f'])}
 for(let x=0;x<wide;x++){const y=Math.round(102+1.5*Math.sin(x/wide*TAU*6)+Math.sin(x/wide*TAU*17));p.box(x,y,1,50,'b3c8ee');p.box(x,y,1,1,'e6effc')}
})
const POLE=260
function poles(p,t){
 const by=t*.31%POLE
 for(let i=-1;i<3;i++){
  const x=Math.round(i*POLE-by+POLE)
  for(let k=0;k<3;k++)for(let j=0;j<POLE;j+=2){const u=j/POLE,X=x+j+(k-1)*5;if(X>-2&&X<W)p.box(X,44+k*5+Math.round(36*u*(1-u)),2,1,'2b3b74')}
  p.box(x-1,38,3,70,'1d2857');p.box(x-1,38,1,70,'6f8cc8');p.box(x-9,43,19,2,'1d2857');p.box(x-7,50,15,2,'1d2857');p.box(x-9,42,19,1,'e6effc')
  for(const k of [-8,-3,3,8])p.box(x+k,40,1,2,'b3c8ee')
 }
}
const ROOF=[[104,'d3e1f8'],[105,'9db3dc'],[109,'8098c6'],[115,'6d85b5'],[122,'5b72a3'],[130,'4a5f90'],[137,'384a78']]
// The seams run towards the moon, so the roof lies flat.
const lean=(x,y)=>Math.round(200+(x-200)*(1+(y-104)*.0065))
function roof(p){
 for(const s of [-1,1]){
  const from=y=>s<0?0:lean(209,y),to=y=>s<0?lean(191,y):400,row=(y,c)=>p.box(from(y),y,to(y)-from(y),1,c)
  for(let y=104;y<140;y++)row(y,ROOF.findLast(([at])=>y>=at)[1])
  for(let i=1;i<9;i++){
   const x=200+s*(9+i*25)
   for(let y=105;y<139;y++){p.box(lean(x,y),y,1,1,'4a5f90');p.box(lean(x,y)+1,y,1,1,'9db3dc');if(y%5===3)for(const d of [-3,4])p.box(lean(x+d,y),y,1,1,'c3d4f2')}
  }
  for(let y=104;y<140;y++)p.box(s<0?to(y)-2:from(y),y,2,1,y<118?'d3e1f8':'9db3dc')
  for(let x=from(104);x<to(104);x++){const h=2.2+1.6*Math.sin(x*.11)+1.4*Math.sin(x*.29+2);if(h>1){p.box(x,105-h,1,h+1,'eef4ff');p.box(x,106,1,1,'c3d4f2')}}
  for(const [y,c] of [[139,'e8bf6a'],[140,'a8743a'],[141,'5c1c38'],[142,'8f2a42'],[143,'c9973f'],[144,'8f2a42'],[145,'8f2a42'],[146,'8f2a42'],[147,'8f2a42'],[148,'8f2a42'],[149,'8f2a42']])row(y,c)
  for(let i=0;i<7;i++){const x=s<0?150-i*30:230+i*30;p.box(x,146,20,4,'ffcf6b');p.box(x+1,145,18,1,'ffcf6b');p.box(x+1,146,18,1,'fff0b0');p.box(x+9,145,2,5,'8f2a42')}
 }
 // The coupling between the two cars
 p.box(181,128,38,4,'1a2148');p.box(181,128,38,1,'6f8cc8');p.box(195,125,10,10,'1a2148');p.box(196,126,8,1,'8ba7de');p.box(198,129,4,3,'4a5f90')
 for(const s of [-1,1]){p.box(200+s*14-2,123,4,14,'26386f');p.box(200+s*14-2,123,1,14,'8ba7de');for(let i=0;i<9;i++)p.box(200+s*(12-i*1.5),134+Math.round(5*Math.sin(i/8*Math.PI)),2,2,'1a2148')}
}
function hatch(p,x){
 p.ring(x,{top:'8ea2cd',light:'ffe3a0',rim:'d19a48',side:'7d4a3c',dark:'2a3766'})
 p.oval(x,121,44,7,'7389b8');p.oval(x,121,42,6,'97abd4')
 for(let i=0;i<16;i++){const a=i*TAU/16;p.box(x+50*Math.cos(a)-1,121+8.6*Math.sin(a),2,1,'dbe6fa')}
 for(let i=0;i<9;i++){const a=(i+.5)/9*Math.PI;p.box(x+61*Math.cos(a)-2,127+11*Math.sin(a),4,2,'5a2f3a');p.box(x+61*Math.cos(a)-1,127+11*Math.sin(a),2,2,'ffe3a0')}
}
// Lamps on the ends of the cars, and what stands in the front corners
function fittings(p){
 for(const x of [178,222]){p.box(x-1,82,2,24,'1a2148');p.box(x-1,82,1,24,'6f8cc8');p.box(x-3,104,6,3,'26386f');p.box(x-4,80,8,2,'1a2148');p.box(x-3,82,6,8,'e8a040');p.box(x-2,83,4,6,'ffe38a');p.box(x-1,85,2,3,'fffbe0');p.box(x-4,90,8,1,'1a2148');p.box(x-3,79,6,1,'eef4ff')}
 for(const s of [-1,1]){
  const X=v=>s<0?v:399-v,shape=(c,...at)=>p.poly(c,...at.map((v,i)=>i%2?v:X(v)))
  shape('1a2148',-2,150,-2,134,3,126,22,126,28,134,28,139,20,139,20,150);shape('26386f',0,139,20,139,20,150,0,150)
  shape('3f5494',0,133,4,127,21,127,26,133);shape('eef4ff',0,129,3,125,8,123,18,123,23,126,25,130,20,128,14,130,8,128,4,131,0,130);shape('6f8cc8',18,139,20,139,20,150,18,150)
  for(let i=0;i<3;i++)p.box(X(4+i*5)-1,142,2,6,'141a3c')
 }
}
const top=createPen()
roof(top);hatch(top,92);hatch(top,308);fittings(top)
function lay(p,from){
 const to=p.pixels
 for(let i=0;i<to.length;i++)if(from[i])to[i]=from[i]
}
// Two pixels mixed, with k from 0 to 256
const blend=(a,b,k)=>((a&0xff00ff)+(((b&0xff00ff)-(a&0xff00ff))*k>>8)&0xff00ff|(a&0xff00)+(((b&0xff00)-(a&0xff00))*k>>8)&0xff00|0xff000000)>>>0
// Smoke from the engine, somewhere ahead on the right. The fire lights it from below while it is young.
// How old it is, its glowing belly, the smoke, and its top in the moonlight
const SMOKE=[[.09,'ffb45c','d0564a','f08a5a'],[.18,'ff8a4a','a8445a','d0605e'],[.28,'e0564c','7a4070','a3587a'],[.4,'a84c72','5c4680','8460a0'],[.52,'6f4f8c','51508e','7478b4'],[.66,'57508c','505796','7884ba'],[1,'465088','53639f','7d92c8']]
const LOBES=[[0,0,1],[-.75,-.3,.6],[.6,-.45,.55],[.35,.4,.62]]
function smoke(p,t,cave){
 const n=26,puffs=[]
 for(let i=0;i<n;i++){
  const at=i+1-t/230%1,id=(Math.floor(t/230)-n+i+2)&4095,u=1-at/n,x=432-u*520
  const r=(8+18*u)*(u>.8?(1-u)*5:1)*(.8+.4*noise(id,90)),inside=x>cave+150&&x<cave+1050
  puffs.push([x,16-58*u+(3+4*u)*Math.sin(id*1.9),r,SMOKE.find(([old])=>u<(inside?old*2.2:old))??SMOKE.at(-1),id])
 }
 for(const part of [1,2,3])for(const [x,y,r,tone,id] of puffs)for(const [k,[dx,dy,size]] of LOBES.entries()){
  const b=Math.round(r*size*(part===3?.62:1)),X=x+dx*r*(.7+.5*noise(id,k)),Y=y+dy*r
  if(b<2||part===3&&k===3)continue
  if(part===1)p.oval(X,Y+3,b,Math.round(b*.8),tone[1]);else if(part===2)p.oval(X,Y,b,Math.round(b*.8),tone[2]);else p.oval(X-b*.25,Y-b*.5,b,Math.round(b*.6),tone[3])
 }
 for(let i=0;i<14;i++){const u=(t/2600+noise(i,91))%1;if(u<.5)p.box(430-u*520,20-58*u+22*(noise(i,92)-.5)+5*Math.sin(t/200+i),2,1,u<.25?'ffe38a':'ff8a4a')}
}
// Everything between the rails and the roof is a blur.
function ground(p,t){
 for(let y=100;y<150;y++){
  p.box(180,y,40,1,y<112?'b3c8ee':y<120?'8fabdd':'5a72ab')
  const v=.12+(y-100)*.006,len=14+noise(y,5)*30,x=180+80-(t*v+noise(y,6)*300)%(80+len)
  p.box(Math.max(180,x),y,Math.min(len,220-x),1,y<112?'e6effc':y<120?'b3c8ee':y%4?'7f98cc':'2d3a6a')
 }
 p.box(180,114,40,1,'26386f');p.box(180,120,40,1,'1a2148');p.box(180,139,40,2,'1a2148');p.box(180,138,40,1,'dbe8fb')
}
function snow(p,t,cave){
 for(let i=0;i<44;i++){
  const near=i%4===0,v=near?.5+.2*noise(i,20):.16+.1*noise(i,21),y0=noise(i,22),x=460-(t*v+noise(i,23)*520)%520,y=(near?y0<.5?-50+y0*180:104+(y0-.5)*90:-50+y0*200)+(460-x)*.05
  if(x>cave+145&&x<cave+1055){if(i%3===0)p.box(x,y,near?5:2,1,near?'ffb45c':'d9544a')}
  else p.box(x,y,near?7:2,1,near?'c3d4f2':'9db3dc')
 }
}
function pennant(p,x,y,t){
 for(let i=0;i<16;i++){const h=Math.max(1,5-Math.floor(i/4)),dy=Math.round(Math.sin(i*.55-t/85)*i*.13+i*.12);p.box(x-i,y+dy,1,h,i%8<4?'d8433f':'b02f45');p.box(x-i,y+dy,1,1,'ff7a5c')}
}
const STONE=[[-50,'14112f'],[-8,'1d1840'],[20,'2c2350'],[44,'43325e'],[64,'5f4668'],[80,'7d5c70'],[94,'96716f']]
// A tunnel, 1200 wide: the mountain comes close, then its wall lit by our own windows, then out again.
const tunnel=strip(3,p=>{
 for(let y=-50;y<150;y++)p.box(150,y,900,1,STONE.findLast(([at])=>y>=at)[1])
 for(let j=0;j<16;j++){
  const y=-50+j*10,line=['0f0c26','161232','221a42','35284e','4d3859','684b62','805e64'][STONE.findLastIndex(([at])=>y>=at)]
  p.box(150,y,900,1,line);for(let x=150+(j&1)*14;x<1050;x+=28)p.box(x,y,1,10,line)
 }
 for(let x=190;x<1040;x+=140){p.box(x,-50,9,200,'2a2148');p.box(x,20,9,130,'4d3a60');p.box(x,64,9,90,'8a6672');p.box(x,-50,2,200,'6b4f70')}
 for(let x=260;x<1000;x+=280){
  p.oval(x,46,40,24,'6b4a5e');p.oval(x,45,27,16,'9a6456');p.oval(x,44,15,9,'d9924e');p.box(x-5,38,11,2,'14112f');p.oval(x,42,4,3,'fff0b0')
 }
 for(const s of [0,1]){
  const X=v=>s?1200-v:v,shape=(c,...at)=>p.poly(c,...at.map((v,i)=>i%2?v:X(v)))
  shape('4f6fb2',0,150,0,104,22,84,38,58,62,40,78,4,104,-18,120,-50,152,-50,152,150)
  shape('c9d9f5',0,104,22,84,38,58,62,40,78,4,104,-18,120,-50,140,-50,118,-8,96,14,88,46,66,58,48,86,24,104,10,112)
  shape('8ba7de',60,150,66,100,92,70,104,24,126,0,130,40,112,80,100,150);shape('3f5a9a',104,150,116,96,134,60,140,150)
  for(let y=-50;y<150;y+=10){const wide=y/10&1?22:28,x=s?1200-136-wide:136;p.box(x,y,wide,10,'7f8fbd');p.box(x,y,wide,1,'c3d4f2');p.box(x,y+9,wide,1,'3a4678');p.box(s?x:x+wide-3,y,3,10,'56659a')}
 }
})
// The night train the other way
const express=strip(3,p=>{
 p.box(92,84,60,22,'1a2148');p.oval(98,94,7,9,'1a2148');p.box(104,80,16,5,'26386f');p.box(96,84,56,1,'8ba7de');p.box(108,74,6,7,'1a2148');p.box(126,76,24,9,'26386f');p.box(130,78,6,4,'ffcf6b');p.oval(93,94,3,3,'fff8dc');p.box(92,101,60,2,'b02f45')
 for(let i=0;i<9;i++){
  const x=156+i*112
  p.box(x,82,108,24,'2b3568');p.box(x,82,108,2,'dbe8fb');p.box(x,84,108,1,'8ba7de');p.box(x,99,108,2,'c9973f');p.box(x+108,94,4,8,'1a2148')
  for(let k=0;k<6;k++){p.box(x+6+k*17,88,12,8,'ffc65c');p.box(x+6+k*17,88,12,2,'fff0b0');if(noise(i,k+50)<.4){p.box(x+10+k*17,91,4,5,'8f4a4a')}}
 }
})
// Inside, the light is warm, each lamp slides over the roof, and the noise runs along the wall.
function inside(p,t,cave){
 const from=Math.max(0,Math.round(cave+150)),to=Math.min(W,Math.round(cave+1050))
 for(let x=from;x<to;x++){
  const d=Math.abs(((x-cave-260)%280+420)%280-140),k=d<22?120:d<46?92:66
  for(let y=100;y<150;y++)p.put(x,y,blend(p.at(x,y),0xff3f6ad9,k))
 }
}
function noises(p,t,cave){
 for(let i=0;i<7;i++){
  const x=460-(t*.62+i*76)%532
  for(let y=-6;y<100;y++)for(let k=0;k<3;k++){const X=Math.round(x+18*((y-47)/53)**2)+k;if(X>cave+160&&X<cave+1040&&X>=0&&X<W)p.put(X,y,blend(p.at(X,y),0xff9ab8e8,i%3?22:40))}
 }
}
const cloud=(p,x,y,w)=>{p.box(x+6,y-2,w*.5,2,'8ba7de');p.box(x,y,w,2,'6f8cc8');p.box(x+w*.3,y+2,w*.55,2,'5a7abc');p.box(x+w*.45,y-1,w*.3,1,'8ba7de')}
// The light in front of the other train falls apart with the distance.
function beam(p,x){
 for(let i=0;i<110;i++){
  const h=3+i*.11,k=i<30?150:i<60?105:i<85?65:30
  for(let y=Math.round(94-h);y<94+h;y++)if(x-i>=0&&x-i<W)p.put(x-i,y,blend(p.at(x-i,y),0xffa8e9ff,k))
 }
}
const RUSH=.42,TURN=36000
export default {
 id:'train',name:'Night Express',
 still(p){
  p.fade(-50,88,['0b1036','101a4c','182a68','233f88','3560a8','5f88c8','93b2e2'])
  p.box(0,88,400,62,'8fabdd')
  for(let i=0;i<90;i++){const x=noise(i)*400,y=-50+noise(i,1)*105;if(Math.hypot(x-200,y-34)>54)p.box(x,y,1,1,i%7?'7f9ad8':'e6effc')}
  p.glow(200,34,74,74,'a9c4f2',.35,3)
  p.oval(200,34,38,38,'fff8dc');p.oval(205,37,33,33,'f0e8cc');p.oval(201,33,35,35,'fff8dc')
  for(const [x,y,r] of [[187,22,8],[213,40,10],[192,50,6],[217,16,5],[178,38,4],[203,60,4],[203,8,3]]){p.oval(x,y,r,r-1,'e3dcc6');p.oval(x+1,y+1,r-1,Math.max(1,r-2),'d5cfc0')}
 },
 live(p,t){
  const now=t%TURN,cave=430-(now-11500)*RUSH,other=440-(now-28500)*.56
  for(const [x,y,w,v] of [[180,22,84,.0031],[330,44,60,.0042],[60,52,70,.0036],[480,8,66,.0027]])cloud(p,Math.round((x-t*v)%560+560)%560-100,y,w)
  pass(p,far,t*.005)
  pass(p,near,t*.013)
  pass(p,village,t*.042)
  pass(p,pines,t*.15)
  poles(p,t)
  if(other<400&&other>-1200){place(p,express,other);beam(p,Math.round(other+91))}
  ground(p,t)
  const dark=cave<400&&cave>-1200
  if(dark){place(p,tunnel,cave);noises(p,t,cave)}
  smoke(p,t,dark?cave:9999)
  lay(p,top.pixels)
  if(dark)inside(p,t,cave)
  for(const x of [178,222]){p.glow(x,86,12,11,'ffe2b0',.5,2);pennant(p,x-2,75,t+x*9)}
  snow(p,t,dark?cave:9999)
 }
}
