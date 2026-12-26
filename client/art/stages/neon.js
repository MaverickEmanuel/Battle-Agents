// Neon Rooftops: two wet roofs high above the city, and a boxing bee made of light between them.
import {W,SKY,color,createPen,noise} from './pen.js'

const X=200,Y=44,EDGE=74 // the middle of the bee, and the height of the horizon
// Two colours, with a from 0 to 1 of the second. Red and blue are done in one go, because live does this very often.
const mix=(o,v,a)=>{
 const k=a*256|0,l=256-k
 return ((o&0xff00ff)*l+(v&0xff00ff)*k>>>8&0xff00ff|(o>>>8&255)*l+(v>>>8&255)*k&0xff00|0xff000000)>>>0
}
// The pixels a drawing covers.
function cover(draw){
 const q=createPen(),at=[];draw(q)
 for(let i=0;i<q.pixels.length;i++)if(q.pixels[i])at.push(i)
 return at
}
const lay=(p,from,at)=>{for(const i of at)p.pixels[i]=from.pixels[i]}
const flip=x=>399-x

// The city below is made of boxes in one-point perspective, painted from far to near.
const F=92,GROUND=3.3
const HAZE=[
 {z:9,front:'7a78ac',side:'6d6da2',roof:'8c86b8',pane:'a596bd',lit:'c9a9bd'},
 {z:6,front:'5a639c',side:'4e5890',roof:'7075ad',pane:'8a85b5',lit:'e3b59f'},
 {z:4,front:'414f88',side:'36447a',roof:'56639c',pane:'6f78ab',lit:'ffc987'},
 {z:0,front:'2d3a70',side:'243061',roof:'435089',pane:'4c5c94',lit:'ffd68f'}
]
function city(p){
 p.fade(EDGE-8,150,['b98bb0','9a80b0','7672a8','565f9a','3e4a86'])
 for(let y=EDGE+14;y<150;y++){
  const s=(y-EDGE)/GROUND,c=y<98?'f0b6b0':y<108?'e393a6':y<120?'b86f9f':y<134?'86588f':'634b86'
  p.box(X-1.5*s,y,3*s,1,c)
  for(const k of [-1.12,-.1,.1,1.12])p.box(X+k*s,y,Math.max(1,s*.06),1,Math.abs(k)>1?'ffb98f':'ffe0b8')
 }
 for(let z=13;z>1.9;z-=1){
  const c=HAZE.find(h=>z>h.z),s=F/z
  for(let n=0;n<44;n++){
   const side=n&1?1:-1,k=n>>1,left=1.5+k*1.05,wide=.62+.2*noise(k*31+z*7,side+4)
   if(left*s>215)continue
   const up=noise(k*17+Math.round(z)*5,side+2),top=n<2&&z<7?1.9-up*1.1:2.5-up*3.1-(z>8?.9:0),back=z+.6
   const a=X+side*left*s,b=X+side*(left+wide)*s,y=EDGE+top*s,low=EDGE+GROUND*s,x0=Math.min(a,b),w=Math.abs(b-a)
   const a2=X+side*left*F/back,b2=X+side*(left+wide)*F/back,y2=EDGE+top*F/back
   if(y2<y){p.poly(c.roof,a,y,b,y,b2,y2,a2,y2);if(z<7&&w>12){p.box((a+b+a2+b2)/4-3,(y+y2)/2-3,6,4,c.side);p.box((a+b+a2+b2)/4-3,(y+y2)/2-4,6,1,c.pane)}}
   p.poly(c.side,a,y,a2,y2,a2,EDGE+GROUND*F/back,a,low)
   p.box(x0,y,w,low-y,c.front)
   if(top>0)p.box(x0,y,w,1,c.pane)
   const step=z>8?3:z>4?4:5
   for(let j=3;j<Math.min(60,low-y-2);j+=step)for(let i=2;i<w-2;i+=step-1)if(noise(i+n*50+j*7,Math.round(z))>.62)p.box(x0+i,y+j,z>5?1:2,z>5?1:2,noise(i*3+j,n)>.6?c.lit:c.pane)
  }
 }
}
const PANE=['ffd28a','ffb27d','7fd9e6']
function tower(p,x,y,w,{seed,body='26336a',shade='1d2858',edge='4c5fa0',lamps=.3}){
 p.box(x,y,w,130-y,body);p.box(x,y,Math.round(w*.3),130-y,shade)
 p.box(x-1,y,w+2,2,edge);p.box(x-1,y+2,w+2,1,shade)
 for(let j=6;j<110-y;j+=5)for(let i=3;i<w-3;i+=4){
  const n=noise(i+j*41,seed),low=y+j>62
  if(n>1-lamps)p.box(x+i,y+j,2,2,low?'5a69a4':PANE[Math.floor(noise(i*7+j,seed+1)*3)])
  else if(n>.3)p.box(x+i,y+j,2,2,'33427a')
 }
 for(let i=12;i<110-y;i+=25)p.box(x,y+i,w,1,shade)
}
// Street light that rises between the houses, in flat steps. It keeps the part behind the fighters soft.
function mist(p){
 [.12,.22,.32,.4,.46,.4,.48,.56,.62].forEach((a,k)=>{for(const x of [0,264])p.tint(x,58+k*5,136,5,k<5?'5b62a0':'9a80b0',a)})
}
// Letters of no language.
function letters(p,x,y,n,c,seed){
 for(let k=0;k<n;k++){
  const top=y+k*8
  for(const [i,j,w,h] of [[0,0,5,1],[0,0,1,5],[4,0,1,5],[0,2,5,1],[0,5,5,1],[2,0,1,6],[1,3,3,1]])if(noise(k*7+i+j*3+w,seed)>.42)p.box(x+i,top+j,w,h,c)
 }
}
function sign(p,x,y,n,c,back,seed){
 const h=n*8+5
 p.box(x-1,y-1,11,h+2,'141a3c');p.box(x,y,9,h,c);p.box(x+1,y+1,7,h-2,back)
 letters(p,x+2,y+3,n,c,seed)
}
const BOWL=['....s..s....','...s..s.....','....s..s....','............','nnnnnnnnnnnn','.nwnwnwnwnn.','bbbbbbbbbbbb','bbbbbbbbbbbb','.bbbbbbbbbb.','..bbbbbbbb..','....bbbb....']
function paintFar(p){
 p.fade(-50,EDGE+8,['070a1c','0b1029','101838','18234c','233163','36417a','574f8c','8a689f','c08cab'])
 for(const [x,y,w] of [[40,-32,90],[150,-20,70],[300,-36,110],[250,-6,80],[70,2,96],[352,10,80],[180,22,120]]){
  p.oval(x,y,w/2,4,'1c2856');p.oval(x+w*.1,y-3,w/4,4,'1c2856');p.oval(x+4,y+3,w/2.6,2,'2b3a70')
 }
 city(p)
}
function paintMid(p){
 tower(p,0,-50,30,{seed:1,body:'222e62',shade:'1a2453'})
 tower(p,38,34,30,{seed:5,body:'2f3d76',shade:'263268',lamps:.2})
 tower(p,76,48,34,{seed:9,body:'34437e',shade:'2a386f',lamps:.2})
 tower(p,113,20,24,{seed:3})
 tower(p,262,30,24,{seed:4})
 tower(p,292,52,32,{seed:8,body:'34437e',shade:'2a386f',lamps:.2})
 tower(p,328,38,28,{seed:6,body:'2f3d76',shade:'263268',lamps:.2})
 tower(p,368,-50,32,{seed:2,body:'222e62',shade:'1a2453'})
 p.box(124,2,2,18,'4c5fa0');p.box(121,10,8,1,'4c5fa0')
 p.box(273,14,1,16,'4c5fa0');p.box(276,20,1,10,'4c5fa0')
 p.box(113,24,1,40,'5fe8ee');p.box(285,34,1,34,'ff6fae');p.box(38,38,1,30,'ffb35c');p.box(355,42,1,28,'5fe8ee')
 sign(p,138,27,5,'ff6fae','4a1a4e',3)
 sign(p,252,38,4,'5fe8ee','12436a',8)
 sign(p,20,8,7,'5fe8ee','12436a',5)
 sign(p,372,16,6,'ff6fae','4a1a4e',12)
 // the noodle bar
 p.box(293,28,30,22,'141a3c');p.box(294,29,28,20,'ffb35c');p.box(295,30,26,18,'5a2247');p.box(299,50,2,3,'141a3c');p.box(315,50,2,3,'141a3c')
 p.art(BOWL,{n:'ffe0a0',w:'ffb35c',b:'ff6fae'},302,34)
 // honey
 p.box(79,26,28,20,'141a3c');p.box(80,27,26,18,'ffd45e');p.box(81,28,24,16,'4a2f52');p.box(84,46,2,3,'141a3c');p.box(100,46,2,3,'141a3c')
 for(const [x,y] of [[88,33],[97,33],[92,39]])p.art(['..hh..','.h..h.','.h..h.','..hh..'],{h:'ffd45e'},x-3,y-2)
 // the house the bee shines from
 p.box(188,95,24,55,'2b3870');p.box(188,95,7,55,'222d60');p.box(185,92,30,3,'6a78b8');p.box(189,89,22,3,'46558f');p.box(192,87,16,2,'ffc04a');p.box(195,86,10,1,'fff4cf')
 for(let j=0;j<9;j++)for(let i=0;i<4;i++)if(noise(i+j*9,77)>.35)p.box(190+i*5,99+j*6,3,3,noise(i+j*9,78)>.6?'ffd28a':'4c5c94')
}
function lights(p){
 for(const [x,y,rx,ry,c,a] of [[142,50,20,36,'ff6fae',.3],[256,56,18,32,'5fe8ee',.24],[24,38,20,44,'5fe8ee',.22],[376,42,20,42,'ff6fae',.26],[93,36,26,20,'ffc04a',.2],[308,39,28,22,'ff8f7a',.24],[200,88,30,12,'ffcf6a',.4]])p.glow(x,y,rx,ry,c,a,3)
}
const ROOF='1b2450',POOL='25326a'
// What the signs and the bee leave on the wet roofs, as columns of colour.
const SHINE=[[24,7,'5fe8ee'],[52,4,'ffb35c'],[93,12,'ffc04a'],[113,3,'5fe8ee'],[139,9,'ff6fae'],[158,8,'ffc04a'],[242,8,'ffc04a'],[257,8,'5fe8ee'],[285,3,'ff6fae'],[308,12,'ff8f7a'],[350,3,'5fe8ee'],[374,8,'ff6fae']]
function paintNear(p){
 for(const side of [0,1]){
  const m=x=>side?flip(x):x,box=(x,y,w,h,c)=>p.box(side?400-x-w:x,y,w,h,c)
  p.poly(ROOF,m(0),102,m(134),102,m(172),150,m(0),150)
  for(const [x,y,a,b] of side?[[30,112,34,4],[8,135,22,5],[150,143,24,4],[128,108,14,2]]:[[52,110,40,3],[6,128,16,6],[140,111,12,2],[60,147,40,3],[160,142,10,3]])p.oval(m(x),y,a,b,POOL)
  p.poly('0e1430',m(134),102,m(139),102,m(179),150,m(172),150)
  p.line(m(135),101,m(174),149,'ffc766')
  box(0,96,136,6,'222c5c');box(0,95,137,1,'9a92cc');box(0,101,136,1,'121937')
  for(let x=10;x<130;x+=20)box(x,97,1,4,'36437a')
 }
 // cooling at the back of the left roof, water at the back of the right one
 p.box(4,72,30,26,'1d2757');p.box(4,71,30,2,'6d79ba');p.box(31,73,3,25,'2f3b75');p.oval(17,85,10,10,'121a3c');p.oval(17,85,8,8,'2a3568')
 p.box(38,86,4,11,'1d2757');p.box(36,83,8,3,'3a4a86')
 for(const x of [358,372,386])p.box(x,84,2,14,'1d2757')
 p.line(359,97,387,85,'1d2757');p.line(359,85,387,97,'1d2757')
 p.box(355,58,36,27,'2a356b');p.box(355,58,8,27,'46558f');p.box(383,58,8,27,'1d2757');for(let x=359;x<390;x+=6)p.box(x,59,1,26,'1d2757')
 p.box(354,64,38,1,'6d79ba');p.box(354,78,38,1,'6d79ba')
 p.poly('35437c',352,58,373,48,394,58);p.poly('5566a6',352,58,373,48,374,49,360,58);p.box(352,58,42,1,'121937')
 // the front corners
 p.poly('0b1026',0,150,0,130,6,122,16,122,22,130,22,150);p.box(6,121,10,1,'5fe8ee');p.line(16,121,22,129,'35638c')
 for(let y=132;y<150;y+=5)p.box(0,y,19,2,'1f2a55')
 p.poly('0b1026',400,150,400,116,394,114,386,122,380,136,383,140,390,140,392,150);p.line(393,113,380,135,'ff6fae');p.line(379,120,388,128,'0b1026');p.box(378,119,3,3,'ffc766')
 for(const [x0,x1,y,sag] of [[-4,113,-14,26],[-4,140,-30,30],[285,404,-22,30]])for(let i=0;i<=80;i++){const u=i/80;p.box(x0+(x1-x0)*u,y+sag*2*u*(1-u)+u*14,2,1,'0a0f26')}
 for(const x of [92,308]){
  p.ring(x,{top:'3d4c84',light:'8f98d0',rim:'2a3768',side:'182146',dark:'0c1129'})
  for(let a=-10;a<=10;a++){const u=a/14;p.box(x+(x<X?1:-1)*Math.round(60.5*Math.cos(u))-1,121+Math.round(12.4*Math.sin(u)),2,1,Math.abs(a)<7?'ffd98a':'c9a3a0')}
  p.oval(x,121,47,8,'5a69a4');p.oval(x,121,45,7,'3d4c84')
  p.poly('ffc766',x-16,121,x-8,117,x+8,117,x+16,121,x+8,126,x-8,126);p.poly('3d4c84',x-13,121,x-7,118,x+7,118,x+13,121,x+7,125,x-7,125)
 }
}
const whole=createPen();paintFar(whole);const mid=cover(paintMid),near=cover(paintNear)
paintMid(whole);mist(whole);lights(whole);paintNear(whole)
const wet=near.filter(i=>whole.pixels[i]===color(ROOF)||whole.pixels[i]===color(POOL)),deep=wet.map(i=>whole.pixels[i]===color(POOL))
const shine=new Uint32Array(W);for(const [x,w,c] of SHINE)shine.fill(color(c),x-w/2,x+w/2)

// The bee is made of balls: x, y, depth, width, height and what it is.
const BODY=[
 [0,30,-10,12,17,'stripe'],[0,46,-12,3,6,'gold'],[0,10,-2,13,11,'stripe'],[0,-10,6,19,16,'gold'],
 [-9,-12,19,7,7,'eye'],[9,-12,19,7,7,'eye'],[0,-1,20,8,4,'teeth'],
 [-7,-26,8,2,3,'gold'],[-10,-30,9,2,2,'gold'],[-14,-33,10,3,3,'gold'],[7,-26,8,2,3,'gold'],[10,-30,9,2,2,'gold'],[14,-33,10,3,3,'gold'],
 [-16,12,6,4,4,'gold'],[16,12,6,4,4,'gold']
]
const GOLD=['7c5340','c98a3e','ffc04a','ffe48c','fffbe0'].map(color),PINK=['6d2f63','c2437f','ff6fae','ffa6cd','ffe6f2'].map(color)
const WIDE=128,HIGH=100,depth=new Float32Array(WIDE*HIGH),parts=new Uint8Array(WIDE*HIGH)
function bee(p,t){
 depth.fill(-99);parts.fill(0)
 const yaw=.5*Math.sin(t/2300),c=Math.cos(yaw),s=Math.sin(yaw),lift=Math.round(2.4*Math.sin(t/900))
 const jab=k=>{const u=(t+k*340)%5200/420;return u<1?Math.sin(u*Math.PI):0}
 const gloves=[-1,1].map(k=>{const j=jab(k<0?0:1);return [k*(27-j*13),8-j*4,16+j*16,10+j*5,10+j*5,'glove']})
 const cuffs=gloves.map(([x,y,z])=>[x*.86,y+9,z-5,6,4,'cuff'])
 for(const [x,y,z,r,h,kind] of [...BODY,...cuffs,...gloves]){
  const cx=WIDE/2+x*c+z*s,cy=46+y,cz=z*c-x*s
  for(let j=Math.ceil(cy-h);j<=cy+h;j++)for(let i=Math.ceil(cx-r);i<=cx+r;i++){
   const u=(i-cx)/r,v=(j-cy)/h,d=1-u*u-v*v
   if(d<0||i<0||j<0||i>=WIDE||j>=HIGH)continue
   const n=Math.sqrt(d),k=j*WIDE+i
   if(cz+n*r<=depth[k])continue
   depth[k]=cz+n*r
   let l=1.5+(1-n)*2.6-v*.7
   if(kind==='stripe'&&(j-cy+40)%8<4)l=n<.45?1:.2
   if(kind==='eye'){const out=Math.sign(x)*u;l=v<-.05-out*.55?(v<-.45-out*.55?1.6:.2):Math.hypot(u+Math.sign(x)*.15,v-.25)<.36?.2:4.4}
   if(kind==='teeth')l=Math.abs(v)<.5&&Math.abs(u)<.85?(Math.round(i-cx+20)%4?4.4:.2):.2
   if(kind==='cuff')l=3.4
   const pink=kind==='glove'
   if(pink&&v<-.25&&v>-.7&&u<-.1&&u>-.6)l=4.4
   parts[k]=1+Math.min(4,Math.max(0,Math.round(l)))+(pink?8:0)
  }
 }
 const slip=t%6700,torn=slip<260
 const top=Y+SKY-46+lift,scan=Math.floor(t/110)
 for(let j=0;j<HIGH;j++){
  const y=top+j,off=torn?Math.round((noise(j>>2,slip/65|0)-.5)*14*(noise(j>>3,slip/65|0)>.5)):0
  for(let i=0;i<WIDE;i++){
   const v=parts[j*WIDE+i]
   if(!v)continue
   const l=(v&7)-1,x=X-WIDE/2+i+off,k=y*W+x,line=(j+scan)%4===0
   p.pixels[k]=mix(p.pixels[k],(v&8?PINK:GOLD)[l],(l?.86:.5)-(line?.3:0))
  }
 }
}
function wings(p,t){
 const beat=Math.sin(t/150),lift=Math.round(2.4*Math.sin(t/900)),edge=color('b5fff6'),skin=color('4fd2e6'),yaw=.5*Math.sin(t/2300)
 for(const side of [-1,1])for(const [len,wide,turn,by] of [[46,13,.55+beat*.13,-2],[31,9,-.12+beat*.1,5]]){
  const dx=side*Math.cos(turn)*(1-side*yaw*.3),dy=-Math.sin(turn),n=Math.hypot(dx,dy),ox=X+side*9,oy=Y+by+lift
  const reach=len+4
  for(let y=Math.floor(oy-reach);y<oy+16;y++)for(let i=0;i<reach;i++){
   const x=Math.round(ox+side*i),px=x-ox,py=y-oy,a=(px*dx+py*dy)/n/len,b=(py*dx-px*dy)/n/wide*side
   if(a<0||a>1)continue
   const r=Math.sqrt(a)*Math.sqrt(1-a)*2*(.55+.45*a),q=Math.abs(b)/r
   if(q>1)continue
   const k=(y+SKY)*W+x,rim=q>1-1.3/(wide*r)||a>.985,vein=Math.abs(b-(a-.3)*.35)<.07||Math.abs(b+(a-.2)*.5)<.06
   p.pixels[k]=mix(p.pixels[k],rim?edge:skin,rim?.8:vein?.62:(y&1?.22:.36))
  }
 }
}
function beam(p,t){
 const v=color('ffcf6a')
 for(let y=36;y<87;y++){
  const w=8+(87-y)*1.05,ring=(y+Math.floor(t/90))%17===0
  for(let x=Math.ceil(X-w);x<X+w;x++){const k=(y+SKY)*W+x,d=Math.abs(x-X)/w;p.pixels[k]=mix(p.pixels[k],v,(ring?.16:0)+(d<.35?.24:d<.7?.16:.08))}
 }
}
function searchlights(p,t){
 const v=color('b9a6d8')
 for(const [x0,y0,turn] of [[58,40,.28*Math.sin(t/5200)+.12],[322,52,.3*Math.sin(t/6300+2)-.1]])for(let y=-SKY;y<y0;y++){
  const up=y0-y,m=x0+up*turn,w=1.5+up*.09
  for(let x=Math.ceil(m-w);x<m+w;x++)if(x>=0&&x<W){const k=(y+SKY)*W+x;p.pixels[k]=mix(p.pixels[k],v,Math.abs(x-m)<w*.5?.2:.11)}
 }
}
const ship=createPen(),hull=cover(p=>{
 p.poly('2b2f66',272,-18,244,2,244,26,272,46,282,46,270,14,282,-18);p.poly('4a4f8f',272,-18,244,2,244,8,274,-8,282,-18);p.box(262,12,22,4,'353b76')
 for(let j=-28;j<=28;j++){
  const r=126*Math.sqrt(1-(j/28.3)**2)
  p.box(140-r,12+j,2*r,1,j<-20?'8f8cc6':j<-11?'5a5f9f':j<4?'434a88':j<16?'353b76':j<23?'4b3a78':'8a4f8c')
 }
 for(let i=-4;i<5;i++)for(let j=-27;j<28;j++){const w=i*27*Math.sqrt(1-(j/28.3)**2);p.box(140+w,12+j,1,1,j<-20?'7a78b8':j<-11?'4e5394':j<4?'3a4080':j<16?'2d3269':'43336c')}
 p.box(96,-2,92,24,'141a3c');p.box(97,-1,90,22,'2a1f55')
 p.box(110,40,64,9,'1d2456');p.box(114,49,54,2,'8a4f8c');for(let i=0;i<9;i++)p.box(114+i*6.6,43,4,3,'ffd28a')
 for(const x of [70,196]){p.box(x,34,18,8,'1d2456');p.box(x,33,18,1,'6d72b0');p.box(x-3,36,3,4,'8f8cc6')}
 ship.copy(p)
})
function blimp(p,t){
 const u=t%24000-7000
 if(u<0||u>11000)return
 const x=Math.round(410-u*.064),y=34
 for(const i of hull){const a=i%W+x,b=(i/W|0)+y;if(a>=0&&a<W)p.pixels[b*W+a]=ship.pixels[i]}
 for(let i=0;i<13;i++)for(let j=0;j<3;j++){
  const on=(i-j+Math.floor(t/260))%5<2,a=x+100+i*6.6+(j&1)*3,b=y+1+j*6
  if(a<x+182)p.art(['.hh.','hhhh','hhhh','.hh.'],{h:on?'ffd45e':'5a3a78'},a,b)
 }
 for(const k of [67,193]){const h=5+Math.round(3*Math.sin(t/60+k));p.box(x+k-1,y+38-h,1,2*h,'b7b5e0')}
 if(t%1200<500){p.box(x+140,y-18,2,2,'ff5f6e');p.box(x+280,y-19,2,2,'ff5f6e')}
}
function cars(p,t){
 for(let i=0;i<26;i++){const x=(noise(i,40)*460+t*.011)%460-30;p.box(x,61+(i%3),1,1,'ffe3b0');p.box(x-2,61+(i%3),1,1,'e07f9f')}
 for(let i=0;i<64;i++){
  const out=i&1,run=(noise(i,50)*9.4+t*(i<52?.0011:.0019))%9.4,z=out?3.9+run:13.3-run,s=F/z,high=i<52?GROUND:1.4+noise(i,51)*1.1
  const x=X+(out?1:-1)*(i<52?.62+.75*noise(i,52):.95)*s,y=EDGE+high*s,r=z<5?2:1
  p.box(x,y,r,r,out?'ff5f7a':'fff4d2');if(z<8)p.box(x+(z<6?3:2),y,r,r,out?'ff5f7a':'fff4d2')
 }
}
const CAR={r:'ff5f6e',b:'141a3c',c:'5a69a4',g:'5fe8ee',w:'fff3c4',p:'ff6fae'}
function lane(p,t){
 for(let i=0;i<9;i++){
  const x=((noise(i,60)*.5+i)*62-t*.034)%560,a=x<-60?x+560:x,y=52+(i%2)*5
  p.art(i%3?['...ccc...','.cccbbcc.','rcccccccw','..g...g..']:['..cccc....','rcccccbbw.','rccccccccw','..p...p...'],CAR,a,y,{flip:true})
 }
}
function mirror(p,t){
 const slide=Math.floor(t/420)
 for(let n=0;n<wet.length;n++){
  const i=wet[n],y=(i/W|0)-SKY-102,x=Math.min(W-1,Math.max(0,i%W+Math.round(Math.sin(y*1.1+t/330)*(1+y*.05))))
  const broken=(y*3+slide)%7<2,a=(deep[n]?.62:.34)*(broken?.5:1),v=shine[x]
  p.pixels[i]=mix(p.pixels[i],p.pixels[(96-Math.floor(y*1.5)+SKY)*W+x],a)
  if(v&&!broken)p.pixels[i]=mix(p.pixels[i],v,deep[n]?.5:.34)
 }
}
function rain(p,t){
 const far=color('9fb4dc'),close=color('d5e6ff')
 for(let i=0;i<90;i++){
  const y=(noise(i,20)*230+t*(.2+.05*noise(i,21)))%230-60,x=noise(i,22)*420-y*.12
  for(let j=0;j<4;j++){const k=(Math.floor(y+j)+SKY)*W+Math.floor(x-j*.12);if(y+j<120&&y+j>-SKY&&x>1&&x<W)p.pixels[k]=mix(p.pixels[k],far,.3)}
 }
 for(let i=0;i<30;i++){
  const y=(noise(i,30)*260+t*(.4+.08*noise(i,31)))%260-70,x=noise(i,32)*440-y*.14
  for(let j=0;j<11;j++){const q=Math.floor(x-j*.14),r=Math.floor(y+j);if(r>=-SKY&&r<150&&q>=0&&q<W)p.pixels[(r+SKY)*W+q]=mix(p.pixels[(r+SKY)*W+q],close,.36)}
 }
 for(let i=0;i<34;i++){
  const age=t/420+noise(i,33),n=Math.floor(age),u=age-n,left=noise(i+n*37,34)
  const y=106+noise(i+n*37,35)*42,x=left<.5?left*2*(134+(y-102)*.7):399-(left-.5)*2*(134+(y-102)*.7)
  if(u<.25)p.box(x,y-2,1,2,'d5e6ff');else if(u<.5){p.dot(x-2,y-1,'a9c0ea');p.dot(x+2,y-1,'a9c0ea')}else if(u<.75){p.box(x-2,y,5,1,'7f94cc')}
 }
}
export default {
 id:'neon',name:'Neon Rooftops',
 still(p){p.copy(whole)},
 live(p,t){
  searchlights(p,t);cars(p,t);lay(p,whole,mid)
  if(noise(Math.floor(t/400),70)>.72)p.box(140,54,5,6,'7a2a5c')
  blimp(p,t);lane(p,t);beam(p,t);wings(p,t);bee(p,t);lay(p,whole,near);mirror(p,t)
  if(t%1600<700)p.box(124,1,2,2,'ff5f6e')
  const turn=t/700;for(let k=0;k<4;k++){const a=turn+k*Math.PI/2;p.line(17+2*Math.cos(a),85+2*Math.sin(a),17+7*Math.cos(a+.5),85+7*Math.sin(a+.5),'4c5fa0',2)}
  p.box(16,84,3,3,'6d79ba')
  for(let i=0;i<7;i++){const u=(t/2600+i/7)%1,r=2+u*5;p.glow(40+u*u*13+2*Math.sin(u*7+i),81-u*30,r+1,r,'9aa0d0',.5-u*.45,1)}
  for(const x of [92,308]){
   const beat=Math.floor(t/260)%8
   for(let k=0;k<16;k++){const a=k*Math.PI/8;p.box(x+Math.round(60*Math.cos(a))-1,126+Math.round(12*Math.sin(a)),3,2,(x<200?k+16-beat:k+beat)%8<2?'fff4cf':x<200?'ff6fae':'5fe8ee')}
  }
  rain(p,t)
 }
}
