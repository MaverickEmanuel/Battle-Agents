// Orbit Nine: the top deck of a space station, while the sun comes up behind the world below.
import {color,noise,speck,SKY,W} from './pen.js'

const SPACE=['090b20','121534','241a48','4a2258','832f58','c04f50','ec8c58']
const HULL=['1c2146','343d68','56628c','8390b4','b8c4dc','eef2fa']
const SUN=['e0633a','ff9a3c','ffc95a','fff0a8','ffffff']
const CELL=['14204e','1d3474','2c52a6','5a8ada']
const LEAF=['123a3c','1f6148','3f9450','8cc65a']
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ink=ramp=>ramp.map(c=>color(c)|0)

// The world: half a turn of it as a flat map, one byte for the ground and one for the clouds.
const EDGE=94,WORLD={x:200,y:226,r:214},MW=512,MH=352
const rough=seed=>{
 const out=new Float32Array(MW*MH)
 for(const [cell,force] of [[64,.5],[32,.26],[16,.14],[8,.07],[4,.03]]){
  const n=MW/cell,rows=MH/cell+2,grid=Float32Array.from({length:n*rows},(_,i)=>noise(i,seed+cell)*force)
  for(let y=0;y<MH;y++){
   const v=y/cell,j=v|0,b=v-j,fy=b*b*(3-2*b)
   for(let x=0;x<MW;x++){
    const u=x/cell,i=u|0,a=u-i,fx=a*a*(3-2*a),k=(i+1)%n,p=grid[j*n+i],q=grid[j*n+n+i]
    const top=p+(grid[j*n+k]-p)*fx
    out[y*MW+x]+=top+(q+(grid[j*n+n+k]-q)*fx-top)*fy
   }
  }
 }
 return out
}
const HILLS=rough(1),WISPS=rough(21)
const GROUND=new Uint8Array(HILLS.map((v,i)=>{
 const wet=WISPS[(i+90000)%(MW*MH)],town=noise((i%MW>>1)+(i/MW>>1)*400,3)
 if(v<.5)return v>.47?1:0
 return town>.93-Math.max(0,.56-v)*2.6&&wet>.44?4:v+wet*.3>.74?3:2
}))
const CLOUD=new Uint8Array(WISPS.map((v,i)=>{const c=v+(HILLS[(i+60200)%(MW*MH)]-.5)*.35;return c>.6?2:c>.555?1:0}))
// Each kind of ground in the dark, at dawn and so on to full sun.
const TINTS=[['15255c','1b3a86','2358b4','4a94dc','a8dcf4'],['1a3068','22509c','2f7cc8','6cbce6','d0f0f8'],['1c3652','2a5a5c','47885a','a0ba5c','f4dc94'],['2c3c58','4a5862','8c7c58','d4a85e','ffe4a4'],['ffc95a','e0904a','47885a','a0ba5c','f4dc94'],['2c4482','4a6eb2','80a6d8','c0dcf0','fff4dc'],['3a5494','6a8ac8','a4c2e8','e2eef8','ffffff']].map(ink)
const NIGHT=new Map([5,6].flatMap(k=>[0,1].map(i=>[TINTS[k][i],TINTS[k].slice(i+1)])))
const HOLE=color('15255c')|0
// Where every visible pixel of the world is on the map, and how much sun it gets.
const GLOBE=(()=>{
 const spots=[],roll=-.3
 for(let y=0;y<EDGE;y++)for(let x=0;x<W;x++){
  const nx=(x+.5-WORLD.x)/WORLD.r,ny=(WORLD.y-y-.5)/WORLD.r,d=nx*nx+ny*ny
  if(d>=1)continue
  const nz=Math.sqrt(1-d),along=nx*Math.cos(roll)+ny*Math.sin(roll),up=ny*Math.cos(roll)-nx*Math.sin(roll)
  const lon=Math.atan2(up,nz)*163,lat=Math.asin(along)*163+MH/2,sun=ny*.6-nz*.8+(speck(x,y,.5)?.018:-.018)
  spots.push((y+SKY)*W+x,Math.round(lon)+MW*4,clamp(Math.round(lat),0,MH-1)*MW,sun>.5?4:sun>.33?3:sun>.17?2:sun>-.04?1:0)
 }
 return Int32Array.from(spots)
})()
// A wing of solar cells. It is tall at the edge of the picture and gets smaller towards the middle.
function wing(p,side,outer,inner,long){
 for(let i=0;i<long;i++){
  const f=i/long,x=side>0?i-4:403-i,a=Math.round(outer[0]+(inner[0]-outer[0])*f),b=Math.round(outer[1]+(inner[1]-outer[1])*f),q=f**.8*6,col=q|0,seam=(f+1/long)**.8*6>=col+1
  for(let y=a;y<b;y++){
   const v=(y-a)/(b-a)*3,row=v|0,shade=noise(col*7+row,4)*1.1+f*1.3+(1-v/3)*.7
   p.dot(x,y,y<a+2||y>b-2||i>long-3?HULL[y<a+2?5:3]:seam||v-row<4/(b-a)?CELL[0]:CELL[clamp(Math.floor(shade+(speck(x,y,.5)?.2:0)),0,3)])
  }
 }
}
function plants(p){
 for(const [x,y,h] of [[362,86,20],[388,87,27]]){p.box(x,y-h,3,h,'5a3a4a');p.box(x,y-h,1,h,'a8604a');for(const [dx,dy,k] of [[-6,2,7],[7,1,7],[0,-4,8]]){p.oval(x+dx,y-h+dy,k,5,LEAF[0]);p.oval(x+dx-1,y-h+dy-2,k-1,4,LEAF[1]);p.oval(x+dx-2,y-h+dy-3,k-3,2,LEAF[2]);p.box(x+dx-4,y-h+dy-5,3,1,LEAF[3])}}
 for(let i=0;i<15;i++){const x=343+i*4.3,k=3+noise(i,7)*3;p.oval(x,86,4,k|0,LEAF[i%2]);p.box(x-2,86-k,3,1,LEAF[2+i%2]);if(i%4===1){p.box(x,83-k,2,2,SUN[1]);p.box(x,83-k,1,1,SUN[3])}}
}
const DOME={x:374,y:88,a:37,b:43}
function dome(p){
 const {x,y,a,b}=DOME
 for(let j=-b;j<=0;j++)for(let i=-a;i<=a;i++)if((i/a)**2+(j/b)**2<1)p.dot(x+i,y+j,j<-30?'1d3474':j<-16?'22509c':'2a5a78')
 plants(p)
 for(let j=-b;j<=0;j++){
  const w=a*Math.sqrt(1-(j/b)**2)
  for(const k of [-.62,0,.62])if(j%2||k)p.dot(x+w*k,y+j,k?'5a8ada':'6cbce6')
  if(j<-6&&j>-34)for(let i=0;i<5;i++)if(i!==1)p.box(x-w*.78+i+(j+20)*-.12,y+j,1,1,i>1?'6cbce6':'d0f0f8')
  p.box(x-w-1,y+j,2,1,HULL[5]);p.box(x+w,y+j,2,1,HULL[3])
 }
 for(const j of [-29,-13]){const w=a*Math.sqrt(1-(j/b)**2);for(let i=-w;i<w;i++)p.dot(x+i,y+j+2*Math.sqrt(1-(i/w)**2),'5a8ada')}
 p.box(x-12,y-b-1,24,2,HULL[5]);p.box(x-4,y-b-4,8,4,HULL[3]);p.box(x-4,y-b-4,8,1,HULL[5])
 p.box(x-a-4,y,a*2+8,12,HULL[3]);p.box(x-a-4,y,a*2+8,2,HULL[5]);p.box(x-a-4,y+9,a*2+8,3,HULL[1]);p.box(x-a-4,y+4,a*2+8,1,HULL[2])
}
function dish(p){
 p.poly(HULL[1],14,98,20,74,25,74,31,98);p.poly(HULL[3],14,98,20,74,22,74,20,98);p.line(17,88,28,88,HULL[4]);p.box(12,96,22,3,HULL[3]);p.box(12,96,22,1,HULL[5])
 // The bowl opens towards the sunrise.
 for(let y=40;y<92;y++)for(let x=0;x<50;x++){
  const X=x-24,Y=y-70,u=X*.62+Y*.78,v=X*.78-Y*.62,d=1-(u/18)**2
  if(d<=0)continue
  const rim=5.5*Math.sqrt(d)
  if(v>rim||v<-12*d)continue
  p.dot(x,y,v<-rim?HULL[u<-9?4:u<3?3:2]:v<-rim+1.4||v>rim-1.4?HULL[5]:HULL[u<-6?2:u<5?3:4])
 }
 p.line(26,68,40,57,HULL[4]);p.line(16,56,40,57,HULL[3]);p.box(39,54,5,5,HULL[5]);p.box(40,56,3,2,SUN[1])
}
const SHIP={
 freighter:['..........ccc...........','....cccccbdddb..........','aabbccccccccccccccbb....','aabbbkbbkbbkbbkbbbbccccy','aaabbbbbbbbbbbbbbbbbbb..','..aa.aaaa..aaaa..aaaa...'],
 shuttle:['...dd....','..cccc...','accccyyc.','abbbbbbbb','.aa..aa..'],
 speck:['.cc','abb']
},PAINT={a:HULL[1],b:HULL[3],c:HULL[4],d:HULL[5],k:HULL[0],y:SUN[2]}
const SUIT={w:HULL[5],s:HULL[4],d:HULL[3],k:HULL[0],o:SUN[1],v:SUN[2],g:SUN[3],m:SUN[0]}
const BODY=['.......wwwwwww.........','.....wwwwwwwwwss.......','....wwwwwwwwwwwss......','....wwkkkkkkkkkss......','...wwkvvvvvvvvmkss.....','...wwkvggvvvvvmkss.....','...wwkvggvvvvmmkss.....','...wwkvvvvvvvmmkss.....','...wwkvvvvvmmmmkss.....','....wwkkkkkkkkksd......','....wwwwwwwwwssssd.....','......wwwwwsssd........','...ddwwwwwwwwwssdd.....','..dddwwwwwwwwwsssddd...','..ddwwwwkkkkkwwsssdd...','..ddwwwwkokvkwwsssdd...','..ddwwwwkkkkkwwsssdd...','..ddwwwwwwwwwwwsssdd...','...dooooooooooooood....','....wwwwwwwwwwssss.....','....wwwwwwwwwwssss.....']
function astronaut(p,t,x,y){
 const limb=(points,hand)=>{
  for(const [c,o,thick] of [[SUIT.s,1,5],[SUIT.w,0,4]])for(let i=2;i<points.length;i+=2)p.line(x+points[i-2]+o,y+points[i-1]+o,x+points[i]+o,y+points[i+1]+o,c,thick)
  const [a,b]=points.slice(-2);p.box(x+a-2,y+b-hand,5,2,SUIT.o);p.box(x+a-2,y+b-hand-(hand>0?4:-2),5,4,SUIT.d);p.box(x+a-2,y+b-hand-(hand>0?4:-2),2,4,SUIT.s)
 }
 const wave=Math.sin(t/230)*4,kick=Math.sin(t/1300)*2
 limb([7,20,6,25,4-kick*.5,30],-1);limb([14,20,16,25,17+kick*.5,29],-1);limb([17,14,22,18,21,22],-1)
 p.art(BODY,SUIT,x,y)
 limb([4,14,-3,9,-4+wave,2],1)
}
const GLINT=new Map(ink(CELL).map((c,i)=>[c,color([CELL[1],CELL[2],CELL[3],'a8d4f8'][i])|0]))
const VOID=new Set(ink(SPACE.slice(0,4)))
// The colours of everything far away. Ships only show on these, so they pass behind the station and can be seen through the glass.
const FAR=new Set([...ink([...SPACE,...SUN,'15255c','d0f0f8','6cbce6','2f7cc8','22509c','1d3474','ffffff',...Object.values(PAINT)]),...TINTS.flat()])
function far(px,x,y,w,h,c){
 const v=color(c)|0
 for(let j=Math.round(y),b=j+h;j<b;j++)for(let i=Math.round(x),a=i+w;i<a;i++)if(i>=0&&i<W&&j>=-SKY&&j<EDGE-3&&FAR.has(px[(j+SKY)*W+i]))px[(j+SKY)*W+i]=v
}
const fly=(px,rows,x,y,flip)=>rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){const c=PAINT[row[i]];if(c)far(px,x+(flip?row.length-1-i:i),y+j,1,1,c)}})
export default {
 id:'orbit',name:'Orbit Nine',
 still(p){
  // Space, and a nebula that burns in it.
    for(let y=-50;y<EDGE;y++)for(let x=0;x<W;x++){
   const i=clamp(y+60,0,MH-1)*MW+x,band=1.12-Math.abs(y+22-(x-200)*.06+Math.sin(x*.016)*14)/74
   const v=(WISPS[i+61000]*1.5+HILLS[i+21130]*.7-.6)*clamp(band,0,1)*7.2+(speck(x,y,.5)?.25:0)
   p.dot(x,y,SPACE[clamp(Math.floor(v),0,6)])
  }
  const {x:cx,y:cy,r}=WORLD
  for(let y=-30;y<EDGE;y++)for(let x=0;x<W;x++){
   const d=Math.hypot(x+.5-cx,y+.5-cy)-r,near=Math.exp(-(((x-cx)/88)**2))+(speck(x,y,.5)?.035:-.035)
   if(d<0)p.dot(x,y,'15255c')
   else if(d<1+near*1.6)p.dot(x,y,near>.55?SUN[4]:near>.12?SUN[3]:'d0f0f8')
   else if(d<2.6+near*3)p.dot(x,y,near>.6?SUN[3]:near>.2?SUN[2]:'6cbce6')
   else if(d<4.2+near*6)p.dot(x,y,near>.5?SUN[2]:near>.2?SUN[1]:'2f7cc8')
   else if(d<6+near*11)p.dot(x,y,near>.35?SUN[1]:near>.14?SUN[0]:'22509c')
   else if(d<8+near*17)p.dot(x,y,near>.3?SPACE[speck(x,y,.5)?5:4]:near>.1?SPACE[4]:'1d3474')
   else if(d<11+near*24)p.dot(x,y,SPACE[near>.2?speck(x,y,.5)?4:3:speck(x,y,.5)?3:2])
  }
  for(let i=0;i<190;i++){const x=noise(i,70)*400,y=noise(i,71)*130-50;if(VOID.has(p.at(x,y)|0))p.dot(x,y,i%11===0?HULL[5]:i%3?HULL[2]:HULL[4])}
  // A far neighbour with a ring.
  for(let k=0;k<2;k++){
   for(let i=-19;i<=19;i+=.5){const h=5.4*Math.sqrt(1-(i/19.5)**2)*(k?1:-1);for(const o of [0,1])p.dot(82+i*(1-o*.12),8+h*(1-o*.22)-i*.28,o?SPACE[5]:SPACE[6])}
   if(!k)for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++){const d=Math.hypot(i,j);if(d<9.3)p.dot(82+i,8+j,d>8.4&&i+j>0?SPACE[3]:Math.hypot(i-3,j-4)>10?SPACE[4]:(j+20)%5===0?SUN[0]:i-j>-1?SUN[2]:SUN[1])}
  }
  wing(p,1,[-44,10],[-10,18],70);wing(p,1,[17,58],[23,46],66);p.line(-2,13,68,20,HULL[4],3);p.line(-2,14,68,21,HULL[2]);p.box(64,17,6,7,HULL[5]);p.box(66,19,6,3,SUN[1])
  wing(p,-1,[-48,-4],[-20,2],62);wing(p,-1,[3,36],[7,26],58);p.line(401,-1,340,4,HULL[4],3);p.line(401,0,340,5,HULL[2]);p.box(334,1,6,7,HULL[5]);p.box(332,3,6,3,SUN[1])
  dish(p);dome(p)
  // The deck: panels that run towards the sunrise, and its light on them.
  for(let y=EDGE;y<150;y++)for(let x=0;x<400;x++){
   const w=(y-50)/44,col=Math.floor((x-200)/w/26+.5),u=(x-200)/w/26+.5-col,far=Math.log(w)*9,row=Math.floor(far),line=Math.floor(Math.log((y-51)/44)*9)!==row||y===EDGE
   const sun=1.15-Math.abs(x-200)/(15+(y-94)*.42)-(y-94)*.006,l=2.75-Math.abs(x-200)/190-(y-94)/60+noise(col*5+row+50,8)*.55+(speck(x,y,.5)?.2:0)
   const grate=noise(col+90,row)<.13&&u>.16&&u<.88&&(u*24|0)%3===0
   p.dot(x,y,line||u<1.1/w/26||grate?HULL[l>2.1?1:0]:u<2.2/w/26?HULL[clamp(Math.floor(l)+1,1,4)]:sun>0&&noise(y>>(y>120),9)*1.25<sun&&Math.abs(x-200+(noise(y,10)-.5)*18)<w*(5+noise(y,11)*17)?y<100?SUN[4]:y<112?SUN[3]:y<132?SUN[2]:SUN[1]:HULL[clamp(Math.floor(l),1,3)])
  }
  p.box(0,EDGE-3,400,4,HULL[4]);p.box(0,EDGE-3,400,1,HULL[5]);p.box(0,EDGE+1,400,2,HULL[1])
  for(let x=2;x<400;x+=14)if(x<332)p.poly(SUN[1],x,EDGE,x+3,EDGE-2,x+8,EDGE-2,x+5,EDGE)
  for(const x of [92,308]){
   p.ring(x,{top:HULL[2],light:HULL[5],rim:HULL[3],side:HULL[1],dark:HULL[0]})
   for(let i=-60;i<=60;i++){const h=13*Math.sqrt(1-(i/61.5)**2);if(((i+60+h)/5|0)%2)p.box(x+i,125+h,1,3,SUN[1])}
   p.oval(x,121,57,10,HULL[3]);p.oval(x,121,56,10,HULL[2]);p.oval(x,121,51,8,SUN[2]);p.oval(x,121,47,7,HULL[2]);p.oval(x,121,26,4,HULL[3]);p.oval(x,121,24,3,HULL[2])
   for(let k=0;k<16;k++){const a=(k+.5)*Math.PI/8;if(Math.abs(Math.cos(a))<.9)p.line(x+Math.cos(a)*48,121+Math.sin(a)*7.6,x+Math.cos(a)*52,121+Math.sin(a)*8.4,HULL[2],2)}
   for(const s of [-1,1])for(const o of [0,5]){const X=x-s*(33+o);p.line(X,121,X-s*3,119,HULL[4]);p.line(X,121,X-s*3,123,HULL[4])}
  }
  for(let i=0;i<30;i++){const x=24+i,y=143+Math.sin(i*.24)*3-i*.06;p.box(x,y+1,1,2,HULL[0]);p.box(x,y-1,1,2,i%4?SUN[1]:SUN[0])}
  p.art(['....a....','...aba...','...bbc...','...www...','..bbbcc..','..wwwss..','.bbbbbcc.','bbbbbbbcc'],{a:SUN[3],b:SUN[1],c:SUN[0],w:HULL[5],s:HULL[4]},352,141)
  // Cargo on the left, and somebody small who looks after the deck on the right.
  p.box(-2,124,27,26,'a8463a');p.box(-2,124,27,2,SUN[2]);p.box(23,124,2,26,SUN[1]);p.box(-2,133,27,5,HULL[4]);p.box(-2,133,27,1,HULL[5]);p.box(4,126,2,24,'6e2a3c');p.box(15,126,2,24,'6e2a3c');p.box(8,140,4,3,HULL[0])
  p.box(-2,114,16,10,HULL[2]);p.box(-2,114,16,2,HULL[4]);p.box(12,114,2,10,HULL[3]);p.box(3,117,5,4,HULL[1])
  p.box(374,143,25,8,HULL[0]);p.box(376,145,4,4,HULL[2]);p.box(384,145,4,4,HULL[2]);p.box(392,145,4,4,HULL[2])
  p.box(376,126,21,17,HULL[4]);p.box(376,126,21,2,HULL[5]);p.box(376,126,2,17,HULL[5]);p.box(394,128,3,15,HULL[2]);p.box(376,139,21,2,SUN[1]);p.box(379,129,14,8,HULL[0]);p.box(385,119,1,7,HULL[3])
 },
 live(p,t){
  const px=new Int32Array(p.pixels.buffer),turn=t/330|0,wind=t/250|0
  // The stars close by move, the others stand still.
  for(let i=0;i<34;i++){const x=(noise(i,72)*400+t/700)%400,y=noise(i,73)*120-50,big=i%6===0&&Math.sin(t/600+i)>-.3;if(VOID.has(p.at(x,y)|0)){p.dot(x,y,'ffffff');if(big)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])p.dot(x+a,y+b,HULL[3])}}
  for(let k=0;k<GLOBE.length;k+=4){
   const i=GLOBE[k]
   if(px[i]!==HOLE)continue
   const u=GLOBE[k+1],row=GLOBE[k+2],air=CLOUD[row+(u+wind&MW-1)]
   px[i]=TINTS[air?air+4:GROUND[row+(u+turn&MW-1)]][GLOBE[k+3]]
  }
  // Thunderstorms flicker in the clouds of the dark side.
  const slot=t/900|0,bolt=t%900,sx0=70+noise(slot&4095,84)*250|0,sy0=62+noise(slot&4095,85)*24|0
  if(bolt<150)for(let j=-4;j<=4;j++)for(let i=-11;i<=11;i++){
   const at=(sy0+j+SKY)*W+sx0+i,d=Math.hypot(i/11,j/4.4)+noise(i+20>>1,(j+9>>1)+slot%50)*.5,to=NIGHT.get(px[at])
   if(to&&d<1)px[at]=to[d<.42?2:d<.7?1:0]
  }
  // The sun and its rays.
  const beat=Math.sin(t/900)*4+Math.sin(t/370)*1.5
  for(const [l,c,h] of [[74,SUN[2],1],[46,SUN[3],1],[26,SUN[4],2]])p.box(200-l-beat,11-(h>>1),(l+beat)*2,h,c)
  for(const [a,l] of [[.5,26],[1.05,30],[1.57,34],[2.09,30],[2.64,26]])for(let i=8;i<l+beat;i++)if(i<l*.6||i%2)p.dot(200+Math.cos(a)*i*1.3,11-Math.sin(a)*i,i<l*.5?SUN[4]:SUN[3])
  p.oval(200,11,13,6,SUN[3]);p.oval(200,11,10,5,SUN[4])
  // A freighter on its way around the world, a shuttle that comes up from it, and lights far away.
  const lamp=(x,y,c,pace,o)=>{if((t/pace+o)%1<.35)far(px,x,y,1,1,c)}
  const fx=430-(t/90)%560,fy=52+Math.sin(t/5000)*2
  for(let i=0;i<9;i++)far(px,fx+23+i*2,fy+3+(i>4?0:i%2),2,i<4?2:1,i<2?SUN[4]:i<5?SUN[2]:SUN[0])
  fly(px,SHIP.freighter,fx,fy,true);lamp(fx+12,fy-1,'ff5a5a',1100,0);lamp(fx+2,fy+6,'7affc8',1100,.5)
  const q=(t/16000)%1,sx=236+q*q*190,sy=66-q*96-q*q*30,close=q>.35
  for(let i=1;i<(close?12:5);i++)far(px,sx-i*(1+q*1.4),sy+i*(.9+q*.5)+(close?3:1),i<4&&close?2:1,i<4&&close?2:1,i<3?SUN[4]:i<6?SUN[2]:SUN[0])
  fly(px,close?SHIP.shuttle:SHIP.speck,sx,sy);lamp(sx+3,sy-1,'ff5a5a',700,0)
  for(let i=0;i<3;i++){const x=(noise(i,75)*400+t/(140+i*60)*(i%2?1:-1)+4e6)%400,y=-30+i*24+Math.sin(t/9000+i)*4;if(VOID.has(p.at(x,y)|0)){p.box(x,y,2,1,HULL[4]);lamp(x+(i%2?-1:2),y,'ff5a5a',900,i*.3)}}
  // Every 24 seconds a broken old satellite burns up over the night side.
  const fall=t%24000-7000
  if(fall>0&&fall<5200)for(let i=0;i<15;i++){
   const big=i%4===0,s=(fall-noise(i,80)*3000)/(big?2200:1500)
   if(s<0||s>1)continue
   const x=352-noise(i,81)*130-s*(big?190:140),y=28+noise(i,82)*18+s*(big?48:32+noise(i,83)*12),long=Math.round((big?46:20)*Math.sin(s*Math.PI)**.6),slope=big?-.27:-.25
   for(let k=long;k>=0;k--){const h=big?k<5?4:k<long*.35?3:k<long*.6?2:1:k<4?2:1;far(px,x+k,y+k*slope-(h>>1),1,h,k<long*.12?SUN[4]:k<long*.3?SUN[3]:k<long*.55?SUN[2]:k<long*.8?SUN[1]:SUN[0])}
   if(big&&s>.4)for(const o of [-1,1,1.7]){const d=(s-.4)*20*o;for(let k=0;k<8;k++)far(px,x+4+Math.abs(d)*.6+k,y+d*.6+k*slope,1,1,k<2?SUN[4]:k<5?SUN[2]:SUN[0])}
  }
  // And every 38 seconds somebody floats by, and slows down to wave.
  const walk=(t%38000-16000)/14000
  if(walk>0&&walk<1)astronaut(p,t,-34+(walk+.11*Math.sin(walk*Math.PI*2))*470,36-Math.sin(walk*Math.PI)*16+Math.sin(t/1500)*3)
  // Sunlight slides over the cells of the wings.
  for(let y=-48;y<60;y++)for(let i=0;i<14;i++)for(const x of [(t/45-y*.5+i+48)%420,399-(t/45-y*.5+i+258)%420]){const at=(y+SKY)*W+(x|0),c=GLINT.get(px[at]);if(c&&(x<70||x>335)&&i%12>0)px[at]=c}
  for(const x of [92,308])for(let k=0;k<13;k++){const a=(k+.5)*Math.PI/13,on=(k+13-(t/120|0)%13)%13<3;p.box(x+Math.round(63*Math.cos(a))-1,129+Math.round(12*Math.sin(a)),3,2,on?'7affc8':HULL[2])}
  for(let i=0;i<9;i++)if(i<8)p.box(20+i*40,EDGE-6,2,3,HULL[3]),p.box(20+i*40,EDGE-7,2,1,(t/260+i|0)%8===0?SUN[4]:SUN[1])
  lamp(44,53,'ff5a5a',1300,0);lamp(374,43,'ff5a5a',1300,.4);p.box(385,118,1,1,(t/700|0)%2?'7affc8':HULL[3])
  const see=Math.round(Math.sin(t/1700)*3.4+Math.sin(t/610)),shut=t%4300<160
  p.box(384+see,shut?133:131,4,shut?1:4,'7affc8');if(!shut)p.box(384+see,131,2,1,'ffffff')
 }
}
