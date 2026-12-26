// Blossom Temple: a pagoda in a still lake, and the evening when the lanterns go up.
import {createPen,noise} from './pen.js'

const TAU=Math.PI*2,SHORE=91
const layer=(...draw)=>{const p=createPen();for(const d of draw)d(p);return p.pixels}
// sway moves each row by so many pixels.
function lay(p,from,sway=()=>0){
 const to=p.pixels
 for(let y=0;y<200;y++){
  const push=sway(y-50),row=y*400
  for(let x=0;x<400;x++){const v=from[row+Math.min(399,Math.max(0,x-push))];if(v)to[row+x]=v}
 }
}
// Two pixels mixed, with k from 0 to 256
const blend=(a,b,k)=>((a&0xff00ff)+(((b&0xff00ff)-(a&0xff00ff))*k>>8)&0xff00ff|(a&0xff00)+(((b&0xff00)-(a&0xff00))*k>>8)&0xff00|0xff000000)>>>0

// The mountain gets steeper towards the top, like every old volcano.
const PEAK=136
const slope=x=>{const d=Math.max(0,Math.abs(x-PEAK)-7);return 5+86*(1-Math.exp(-d/82))}
const width=y=>7-82*Math.log(1-Math.min(85,y-5)/86)
function mountain(p){
 for(let x=0;x<400;x++)for(let y=Math.round(slope(x));y<92;y++){
  // 0 is the ridge towards us, 1 and -1 are the outlines.
  const f=(x-PEAK)/width(y),lit=f>.06+.1*Math.sin(y*.23)+.05*Math.sin(y*.61)
  const snow=y<24+11*Math.abs(Math.sin(f*6.5+.7))+4*Math.sin(f*19)+2*Math.sin(f*31)
  const gully=y>40&&y<74&&(f*7.3+40)%1<.3*(1-Math.abs(y-54-8*Math.sin(Math.floor(f*7.3)*5))/18)
  p.dot(x,y,snow?lit?'fff3ec':'dccbee':gully?lit?'b5a1dc':'9d8bcd':lit?'c6b3e4':'ab99d6')
 }
 for(let x=PEAK;x<400;x++)p.box(x,slope(x),1,1,'fffaf2')
}
function hills(p){
 for(let x=0;x<400;x++){
  const a=Math.round(76-7*Math.sin(x*.018+1.2)-3*Math.sin(x*.05)),b=Math.round(82-4*Math.sin(x*.027+4)-2*Math.sin(x*.081))
  p.box(x,a,1,92-a,'cba6d2');p.box(x,b,1,92-b,'b48cc4')
 }
}
// A ball of blossom: shade below, light above on the side of the sun
function puff(p,x,y,r,[dark,mid,light,shine],sun=1){
 const f=Math.max(1,Math.round(r*.78))
 p.oval(x,y+1,r,f,dark);p.oval(x+sun*.12*r,y-r*.14,Math.round(r*.86),Math.round(f*.8),mid)
 if(r>4){p.oval(x+sun*.25*r,y-r*.34,Math.round(r*.6),Math.round(f*.5),light)}
 if(r>8)for(let i=0;i<r*.8;i++){const a=noise(i,Math.round(x)+99)*TAU,d=noise(i,Math.round(y)+77);p.box(x+sun*.25*r+Math.cos(a)*d*r*.62,y-r*.34+Math.sin(a)*d*f*.5,2,1,shine)}
}
const FAR=['c583b2','e59cbc','f6b8cc','ffe0e6'],NEAR=['b8527f','e87fa8','ffaac5','ffe3ea'],DEEP=['8a4078','bf5d92','dd7ba8','f7a3c0']
function pagoda(p,x){
 let y=84
 p.box(x-42,y+4,85,4,'8f7fae');p.box(x-42,y+4,85,1,'d8c6dc');p.box(x-35,y,71,4,'b3a0c4');p.box(x-35,y,71,1,'f0dfe6')
 p.box(x-5,y,11,8,'d8c6dc');for(let j=0;j<4;j++)p.box(x-5,y+1+j*2,11,1,'9b89b8')
 for(let i=0;i<5;i++){
  const w=25-Math.round(i*2.8),out=44-i*4
  // Walls with three lit windows, and a balcony
  p.box(x-w,y-9,2*w+1,9,'8f2440')
  for(const k of [-1,0,1]){const wide=Math.round(w*.42),at=x+Math.round(k*w*.62)-(wide>>1);p.box(at,y-8,wide,5,'ffc862');p.box(at,y-8,wide,1,'fff0b0');p.box(at+(wide>>1),y-8,1,5,'c25a34')}
  for(const k of [-1,-.32,.32,1])p.box(x+Math.round(k*w)-(k<0?0:1),y-9,2,9,k<0?'d23c36':'f5603f')
  p.box(x-w-4,y-1,2*w+9,1,'6b1f42');p.box(x-w-4,y-3,2*w+9,1,'ff8a5c');for(let k=-w-4;k<=w+4;k+=4)p.box(x+k,y-3,1,2,'f5603f')
  y-=9
  // The roof hangs down in a curve, and its corners turn up again.
  for(let k=-out;k<=out;k++){
   const u=Math.abs(k)/out,inner=(w-3)/out
   const sag=u<inner?0:((u-inner)/(1-inner))**.62,top=Math.round(y-6+5*sag-2.6*Math.max(0,u-.8)/.2),low=Math.round(y+1-3.4*Math.max(0,u-.72)/.28)
   p.box(x+k,top,1,Math.max(1,low-top),k<0?k%4?'3b6b7e':'2d5468':k%4?'528f93':'3b6b7e')
   p.box(x+k,top,1,1,k<0?'7fb5ae':'bfe3cb')
   p.box(x+k,low,1,1,'23354f')
   if(u<.8&&k%3===0)p.box(x+k,low,1,1,'d98a4a')
  }
  for(const s of [-1,1])p.box(x+s*(out-1),y-1,1,2,'ffd36b')
  y-=6
 }
 p.box(x-4,y-1,9,2,'b5713a');p.box(x-3,y-2,7,1,'ffd36b');p.box(x,y-15,1,14,'b5713a')
 for(let i=0;i<5;i++){const w=3-Math.floor(i/2);p.box(x-w,y-4-i*2,2*w+1,1,'ffd36b')}
 p.box(x-1,y-16,3,2,'fff0b0')
}
function island(p){
 p.oval(200,91,60,3,'7f8f9a');p.oval(200,90,59,2,'a9bd8e');p.box(141,92,119,1,'5f5f8c')
 for(const [x,y,r] of [[151,81,7],[158,85,5],[145,86,5],[248,83,6],[254,87,4]]){p.box(x,y,2,9,'6b3f5c');puff(p,x,y,r,['c9699a','ef92b4','ffbccf','ffe3ea'])}
}
function bridge(p,x0,x1){
 for(let x=x0;x<=x1;x++){
  const u=(x-x0)/(x1-x0),y=Math.round(90-13*Math.sin(u*Math.PI)**.9)
  p.box(x,y,1,3,'d8432f');p.box(x,y,1,1,'ff9468');p.box(x,y+3,1,1,'8a2440')
  p.box(x,y-6,1,1,'ff7d55');p.box(x,y-3,1,1,'d8432f')
  if((x-x0)%8===0){p.box(x-1,y-7,2,8,'b5303a');p.box(x-1,y-8,2,1,'ffd36b')}
  if((x-x0)%16===8)p.box(x-1,y+4,2,Math.max(0,93-y-4),'a52a3a')
 }
}
function shore(p){
 for(let i=0;i<46;i++){
  const x=i*9+noise(i,3)*5
  if(x>146&&x<254)continue
  puff(p,Math.round(x),Math.round(86-noise(i,4)*5),6+Math.round(noise(i,5)*4),FAR)
 }
 p.box(0,90,400,2,'a87fb8')
}
// A gate that stands in the water
function gate(p,x){
 for(const s of [-1,1]){p.box(x+s*8-1,73,3,19,s<0?'c93a34':'f5603f');p.box(x+s*8-1,88,3,4,'3a2348')}
 p.box(x-11,76,23,2,'d8432f');p.box(x-11,76,23,1,'ff8a5c');p.box(x-1,72,3,4,'a52a3a')
 for(let k=-15;k<=15;k++){const y=69-Math.round((k/9)**2*.8);p.box(x+k,y,1,2,'e2472f');p.box(x+k,y-1,1,1,'3a2348')}
}
const middle=layer(shore,p=>bridge(p,256,328),p=>gate(p,116),island,p=>pagoda(p,200))
const WATER=['ffd9c0','f9c3c4','ecb0cc','d3a2d4','b597d6','988ed2','8087ca']
function platform(p,x){
 p.ring(x,{top:'eccba4',light:'fff0d8',rim:'e2472f',side:'a52a3a',dark:'5f5896'})
 for(let j=-8;j<=8;j+=4){const w=Math.round(55*Math.sqrt(1-(j/10.5)**2));p.box(x-w,121+j,2*w,1,'d9ac84');for(let i=j%8?-36:-20;i<w;i+=32)if(i>-w)p.box(x+i,122+j,1,3,'d9ac84')}
 for(let i=0;i<13;i++){const a=(i+.5)/13*Math.PI;p.box(x+59*Math.cos(a)-1,126+11*Math.sin(a),2,2,'ffd36b')}
}
function banks(p){
 for(const s of [0,1]){
  const x=v=>s?399-v:v,shape=(c,...at)=>p.poly(c,...at.map((v,i)=>i%2?v:x(v)))
  shape('6a5f9a',0,106,60,106,92,114,80,132,46,146,0,149)
  shape('7d8d94',0,104,52,104,86,111,78,127,44,140,0,146)
  shape('a9bd8e',0,103,50,103,82,110,74,121,40,132,0,138)
  shape('c9d6a2',0,104,44,104,70,109,52,115,0,120)
  for(let i=0;i<9;i++){const at=x(8+i*9.5),y=143-i*3.1+noise(i,s+40)*2,r=4+Math.round(noise(i,s+41)*3);p.oval(at,y,r,r-1,'7a6ba3');p.oval(at,y-1,r-1,r-2,'b3a0c4');p.box(at-2,y-r+1,4,1,'e3d3e6')}
  for(let i=0;i<30;i++)p.box(x(noise(i,s+50)*74),105+noise(i,s+51)*24,2,1,i%3?'f7b6cb':'ffdfe8')
 }
}
// A bough full of blossom: many small balls, the upper ones in the light
function bough(p,x,y,r,[dark,mid,light,shine],sun){
 const f=r*.8
 p.oval(x,y,Math.round(r*.9),Math.round(f*.9),dark)
 const balls=[]
 for(let i=0;i<r*1.7;i++){const a=i*2.4,d=Math.sqrt((i+.5)/(r*1.7)),k=Math.round(x*7+y);balls.push([x+Math.cos(a)*d*r,y+Math.sin(a)*d*f,2.6+r*.11+noise(i,k)*1.6,noise(i,k+1)])}
 balls.sort((a,b)=>a[1]-b[1])
 for(const [bx,by,size,n] of balls){
  const high=(y-by)/f+(bx-x)/r*sun*.45+n*.5,b=Math.round(size),c=high>.62?light:high>-.3?mid:dark
  p.oval(bx,by+1,b,b-1,high>-.3?dark:'7a3a72');p.oval(bx,by,b,b-1,c)
  p.box(bx-1+sun,by-b+1,3,1,high>.62?shine:high>-.3?light:mid)
  if(high<-.3)p.box(bx-b+2,by+1,2,1,'7a3a72')
  if(high>.9)p.box(bx-2+sun,by-b+2,4,1,shine)
 }
}
function tree(p,right){
 const x=v=>right?399-v:v,limb=(w0,w1,...at)=>{
  for(let i=0;i+3<at.length;i+=2){
   const n=Math.ceil(Math.hypot(at[i+2]-at[i],at[i+3]-at[i+1])),m=at.length/2-1
   for(let k=0;k<=n;k++){
    const u=(i/2+k/n)/m,w=Math.round(w0+(w1-w0)*u),cx=Math.round(at[i]+(at[i+2]-at[i])*k/n),y=Math.round(at[i+1]+(at[i+3]-at[i+1])*k/n)
    const left=right?399-cx-(w>>1):cx-(w>>1)
    p.box(left,y,w,2,'4a2a4e');if(w>3){p.box(right?left:left+w-2,y,2,2,'9a6076');p.box(right?left+2:left+w-4,y,2,2,'6f4060')}
   }
  }
 }
 const BACK=right?[[8,40,15],[34,18,16],[62,-4,16],[90,-22,15],[118,-38,13],[12,2,22],[44,-20,22],[80,-42,20]]:[[10,44,15],[34,24,16],[64,6,17],[96,-10,15],[122,-26,13],[12,4,24],[48,-16,22],[86,-38,20]]
 const FRONT=right?[[2,54,10],[20,30,13],[46,8,14],[74,-14,13],[102,-30,11],[126,-44,10],[4,20,17],[28,-2,18],[58,-28,18],[10,-24,22],[30,-44,18]]:[[4,58,11],[24,36,12],[50,18,14],[80,0,14],[108,-16,12],[134,-32,10],[6,24,18],[32,4,18],[66,-18,19],[12,-20,22],[40,-40,20],[100,-42,14]]
 for(const [a,b,r] of BACK)bough(p,x(a),b,r,DEEP,right?-1:1)
 if(right){limb(12,6,-2,149,8,120,6,92,14,62,10,30);limb(6,3,8,88,24,62,44,36);limb(5,2,12,50,40,16,76,-10)}
 else{limb(15,7,-3,149,8,122,12,96,8,68,16,34);limb(7,3,11,92,30,68,46,44);limb(6,2,12,56,44,26,84,6,112,-6)}
 for(const [a,b,r] of FRONT)bough(p,x(a),b,r,NEAR,right?-1:1)
 for(const [a,b] of right?[[46,38],[50,30],[84,2],[112,-18]]:[[48,46],[56,38],[92,18],[118,2],[126,-8]])bough(p,x(a),b,5,NEAR,right?-1:1)
}
function stoneLantern(p,x,y){
 p.box(x-7,y-3,15,4,'7a6ba3');p.box(x-7,y-3,15,1,'d8c6dc');p.box(x-3,y-13,7,10,'9b89b8');p.box(x+1,y-13,2,10,'c9b8d6');p.box(x-6,y-15,13,2,'b3a0c4')
 p.box(x-5,y-22,11,7,'6a5f9a');p.box(x-3,y-21,7,6,'ffc862');p.box(x-2,y-20,4,4,'fff0b0');p.box(x,y-21,1,6,'9b89b8')
 for(let j=0;j<4;j++)p.box(x-4-j*2,y-26+j,9+j*4,1,j?'9b89b8':'e3d3e6');p.box(x-10,y-23,2,1,'e3d3e6');p.box(x+9,y-23,2,1,'e3d3e6');p.box(x-1,y-29,3,3,'c9b8d6')
}
const front=layer(banks,p=>platform(p,92),p=>platform(p,308))
const trees=layer(p=>tree(p,false),p=>tree(p,true),p=>stoneLantern(p,20,148),p=>stoneLantern(p,382,148))

function mist(p,x,y,w){
 const pill=(x,y,w,h,c)=>{for(let j=0;j<h;j++){const cut=Math.round(h/2-Math.sqrt(Math.max(0,h*h/4-(j+.5-h/2)**2)));p.box(x+cut,y+j,w-2*cut,1,c)}}
 pill(x+w*.3,y+4,w*.62,5,'f9cdcf');pill(x+w*.14,y-4,w*.5,5,'ffeede');pill(x,y,w,5,'ffe2d2');p.box(x+w*.14+3,y-4,w*.5-6,1,'fffaf0');p.box(x+w*.66,y,w*.32,1,'fffaf0')
}
function lantern(p,x,y,size){
 const w=3+size*2,h=4+size*2
 p.glow(x,y,w+4,h+4,'ffc4b4',.5,2)
 p.box(x-(w>>1),y-(h>>1),w,h,'f08a48');p.box(x-(w>>1)+1,y-(h>>1)+1,w-2,h-1,'ffc05c');p.box(x-(w>>1)+1,y,w-2,h>>1,'ffe7a0');p.box(x-(w>>1)+1,y-(h>>1)-1,w-2,1,'d8432f')
}
// A fish is a chain of discs that follows its own path.
const SHAPE=[1,2,2,3,3,3,3,2,2,2,1,1,1,1,2,2]
function koi(p,t,k){
 const A=27+k*8,B=7+k*2,way=k&1?-1:1,chain=[]
 let a=way*t/(3800+k*900)+k*2.2
 for(let i=0;i<SHAPE.length;i++){
  chain.push([200+A*Math.cos(a),131+k*2+B*Math.sin(a)+Math.sin(i*.45-t/170)*i*.08])
  a-=way*1.2/Math.hypot(A*Math.sin(a),B*Math.cos(a))
 }
 fish(p,chain,k)
}
const SCALES=[['f2593b','fff1ea'],['fff1ea','f2784b'],['ffc862','ffe9b0'],['fff1ea','d8432f']]
function fish(p,chain,k,wet=true){
 if(wet)for(const [i,[x,y]] of chain.entries())if(i%2)p.tint(x-1,y+4,4,2,'5a4f96',.3)
 const [x4,y4]=chain[4];p.box(x4-1,y4-3,2,7,SCALES[k][1]==='fff1ea'?'ffd8cc':'fff1ea')
 for(let i=chain.length-1;i>=0;i--){const [x,y]=chain[i],r=SHAPE[i];p.oval(x,y,r,Math.max(1,r-1),SCALES[k][+((i+k*2)%8>4)])}
}
// Now and then one jumps.
function leap(p,u){
 const from=172,at=v=>[from+56*v,138-44*4*v*(1-v)]
 for(const [start,x] of [[0,from],[.92,from+56]]){
  const v=(u-start)/.5
  if(v<0||v>1)continue
  for(let i=0;i<14;i++){const d=(i-6.5)*2.6*v,h=(16+14*noise(i,start*50))*4*v*(1-v);p.box(x+d,138-h,i%3?1:2,i%3?2:2,i%2?'ffffff':'e6dcff')}
  for(let i=0;i<30;i++){const b=i*TAU/30;p.box(x+(6+22*v)*Math.cos(b)-1,139+(2+6*v)*Math.sin(b),2,1,v<.5?'ffffff':'d9cdf5')}
 }
 const chain=[]
 for(let i=0,v=u;i<24&&v>0;i++){if(v<1)chain.push([...at(v),i]);v-=1.25/Math.hypot(56,176*(1-2*v))}
 const [tx,ty,last]=chain.at(-1)??[],[bx,by]=chain.at(-4)??[]
 if(last===23){
  const a=Math.atan2(ty-by,tx-bx)
  for(const d of [-.6,0,.6]){p.line(tx,ty,tx+8*Math.cos(a+d),ty+8*Math.sin(a+d),'8f2440',3);p.line(tx,ty,tx+7*Math.cos(a+d),ty+7*Math.sin(a+d),d?'fff1ea':'ffb0a0',2)}
 }
 const size=i=>i<2?2+i:i<11?4:i<16?3:i<20?2:1
 for(const [x,y,i] of chain)p.oval(x,y,size(i)+1,size(i),'8f2440')
 for(const [x,y,i] of chain)p.oval(x,y,size(i),size(i)-1,i<2||(i>6&&i<10)||i>16?'fff1ea':'f2593b')
 for(const [x,y,i] of chain)if(i===3)p.box(x,y-1,2,2,'2a1a34');else if(i===8)p.poly('ffd8cc',x-1,y+2,x+4,y+3,x-2,y+8);else if(i>10&&i<16)p.box(x,y-size(i)-1,2,2,'ffd8cc')
}
const DRAGON=[
'.............hh....hh...',
'............hh....hh....',
'.............hh..hh.....',
'......kkk....khhkhk.....',
'....kkrrrkkkkkrrrrkgg...',
'...krrrrrrrrrrrrrrrkggg.',
'..krkrrrrrrkwwkrrrrrkgg.',
'.krrrrrrrrrkwkkrrrrrrkgg',
'.kRrrrrrrrrrkkrrrRrrrkg.',
'..kkkkkkrrrrrrrrRRrrrkgg',
'..kwkwkkkkrrrrRRRrrrrkg.',
'..kpppppppkRRRRRrrrrkgg.',
'...kwkwkkkrrrrrrrrrkgg..',
'..kRRRRRRRRRRRRrrkkg....',
'...kkkkkkkkkkkkkkgg.....',
'....g.g..g.g..g.........',
'...g..g.g..g............']
// A festival dragon of paper, with a light in every joint, chasing a pearl
function dragon(p,u,t){
 const way=x=>30+11*Math.sin(x/36)+4*Math.sin(x/17+1),head=430-620*u
 for(let i=46;i>=1;i--){
  const x=head+18+i*3.6,y=way(x)+Math.sin(t/260-i*.35)*1.2,r=i<6?5:Math.max(1,Math.round(5.9-(i-6)*.11))
  if(i%2)p.poly('ffd36b',x-2,y-r,x+3,y-r-5,x+3,y-r+1)
  p.oval(x,y,r-1,r,i%6===0?'ffc862':i%2?'f0553a':'d8432f')
  p.box(x-1,y+r-3,3,3,i%6===0?'fff0b0':'ffb98a');if(i%6===3){p.box(x-1,y-1,3,3,'ffe7a0')}
  p.box(x-1,y+r,2,1,'8f2440')
  if(i===12||i===30){p.line(x,y+r,x-5,y+r+5,'d8432f',2);p.box(x-8,y+r+5,4,1,'ffd36b')}
 }
 const y=Math.round(way(head+8)-8+Math.sin(t/260)*1.2)
 for(const k of [0,1])for(let i=0;i<20;i++)p.box(head+4+i*1.6,y+9+k*2-Math.sin(i*.28+t/210+k)*3-i*.25*(k?-.4:1),2,1,'ffe7a0')
 p.art(DRAGON,{k:'6b1f42',r:'f0553a',R:'c93036',w:'fff6e6',g:'ffc862',h:'e89a3c',p:'ff9cbc'},Math.round(head),y)
 const px=head-20+3*Math.sin(t/300),py=way(head-20)+4*Math.sin(t/240);p.glow(px,py,10,10,'fff0b0',.5,3);p.oval(px,py,3,3,'ffc862');p.oval(px,py,2,2,'fff6e6')
}
const PETALS=['ffd3e0','ff9cbc','ffb8cf']
function petals(p,t){
 for(let i=0;i<64;i++){
  const near=i%9===0,v=near?.038:.016+.01*noise(i,1),x=(noise(i,2)*480+t*v)%480-40+5*Math.sin(t/700+i),y=(noise(i,3)*230+t*v*(.55+.3*noise(i,4)))%230-60+3*Math.sin(t/430+i*2)
  const turn=Math.floor(t/190+i*1.7)%4,c=PETALS[i%3]
  if(near){p.box(x,y,turn&1?2:4,turn&1?4:2,c);p.box(x+1,y+1,turn&1?2:3,turn&1?2:1,'ffe9ef')}
  else p.box(x,y,turn===1?1:2,turn===3||i%3===0?2:1,c)
 }
}
export default {
 id:'sakura',name:'Blossom Temple',
 still(p){
  p.fade(-50,92,['8f86d2','ab92d8','cf9fd6','f0a9c8','ffbdb8','ffd3b4','ffe6c2'])
  p.oval(292,42,15,15,'ff8a6a');p.oval(292,42,14,14,'f2604a')
  mountain(p)
  hills(p)
  for(let y=92;y<150;y++)p.box(0,y,400,1,WATER[Math.min(6,Math.floor((y-92)/8.4))])
 },
 live(p,t){
  const now=t%22000
  for(const [x,y,w,v] of [[20,62,120,.0016],[330,55,96,.0022],[250,70,140,.0013],[90,-24,110,.0019],[400,2,80,.0025]])mist(p,Math.round((x+t*v)%560-150),y,w)
  if(now>6000&&now<13500)dragon(p,(now-6000)/7500,t)
  lay(p,middle)
  for(let i=0;i<9;i++){
   const u=(t/30000+i/9)%1,x=134+noise(i,60)*140+(noise(i,60)<.5?-1:1)*20
   lantern(p,Math.round(x+5*Math.sin(t/1900+i*2)),Math.round(84-u*150),i%3)
  }
  for(let y=SHORE+1;y<150;y++){
   const far=y-SHORE,from=Math.round(SHORE-far*1.45),push=Math.round((.4+far*.03)*(Math.sin(y*.6+t/420)+Math.sin(y*.37-t/800))),keep=170-far
   for(let x=0;x<400;x++)if(!front[(y+50)*400+x])p.put(x,y,blend(p.at(x,y),p.at(Math.min(399,Math.max(0,x+push)),from),keep))
  }
  for(let i=0;i<14;i++){const on=Math.sin(t/900+i*2.3);if(on>.3)p.box(20+noise(i,30)*360-on*4,96+noise(i,31)*50,Math.round(on*9),1,'fff3ec')}
  for(let k=0;k<4;k++)koi(p,t,k)
  if(now>17500&&now<19300)leap(p,(now-17500)/1250)
  lay(p,front)
  lay(p,trees,y=>y<64?Math.round(1.2*Math.sin(t/1500+y*.035)*Math.sin(t/3700)):0)
  petals(p,t)
 }
}
