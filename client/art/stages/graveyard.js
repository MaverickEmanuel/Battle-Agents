// Midnight Manor: a crooked house in front of an enormous moon, and graves that are not quite asleep.
import {W,color,noise,speck} from './pen.js'

const SKY=['0b0e2e','121a45','1a2b5c','25446f','346480','4c8791']
const MOON=['fbf6d6','eceecb','d3e0c4','b4cfc0'],[MX,MY,MR]=[200,57,56]
const INK='110c26',WALL=['1b1437','281d4c','392b66','544583'],RIM='9cc7c0',WARM=['ffe08a','ffb23e','ee7a24','a8461f']
const GRASS=['0f1735','15264a','1d3c5a','2b5a6c','4a8786','8abdae']
const pick=(colors,tone,x,y)=>{const i=Math.floor(tone);return colors[Math.max(0,Math.min(colors.length-1,speck(x,y,(tone-i-.5)*2.4+.5)?i+1:i))]}

function sky(p){
 for(let y=-50;y<112;y++)for(let x=0;x<W;x++){
  const d=Math.sqrt((x-MX)**2+(y-MY)**2)
  p.dot(x,y,pick(SKY,Math.min(4.9,Math.max((y+50)/40,5-(d-MR)/15,2.6-(d-MR)/60)),x,y))
 }
 for(let i=0;i<90;i++){const x=noise(i)*W,y=-50+noise(i,1)*110;if(Math.hypot(x-MX,y-MY)>MR+16)p.dot(x,y,i%7?'5f86a8':'dff0e6')}
 for(let j=-MR;j<=MR;j++){
  const w=Math.round(Math.sqrt((MR+.4)**2-j*j))
  for(let i=-w;i<=w;i++)p.dot(MX+i,MY+j,pick(MOON,Math.max(0,(Math.hypot(i+16,j+18)-30)/22),MX+i,MY+j))
 }
 for(const [x,y,a,b] of [[-30,-24,11,7],[-12,-38,6,3],[14,-32,9,5],[34,-12,8,6],[-42,2,6,6],[-22,8,13,8],[40,14,6,6],[8,-10,5,3],[-6,-22,3,2],[27,-38,4,2],
  [-44,-14,3,3]]){
  p.oval(MX+x,MY+y,a,b,MOON[2]);p.oval(MX+x+1,MY+y+1,a-1,b-1,Math.hypot(x+16,y+18)>40?MOON[3]:'e0e8c8')
 }
}
// Long clouds at the sides, with the moon on the edge that faces it.
function banks(p){
 for(const [x,y,w,h] of [[34,58,74,9],[4,70,60,8],[84,71,50,6],[372,54,70,9],[330,66,56,7],[398,72,60,8],[60,-26,60,8],[330,-34,70,9],[120,-40,40,5]])
  for(let k=0;k<6;k++){
  const a=w*(.24+noise(k,x)*.16),b=h*(.45+noise(k,y+60)*.55),cx=x+(k-2.5)*w*.2,n=Math.sign(MX-cx)
  p.oval(cx+n,y-b*.6-1,Math.round(a),Math.round(b*.8),SKY[y<0?3:4]);p.oval(cx,y-b*.6+1,Math.round(a),Math.round(b*.8),SKY[y<0?2:3])
 }
}
// Drawn row by row, so that it can lean and bend like something from a bad dream.
function tower(p,x,y,w,h,lean,roof,bend){
 const off=j=>lean*(j/h)**1.6
 for(let j=0;j<h;j++){
  const a=x+off(j)-w/2,flare=j>h-4?j-h+4:j<3?2-j:0
  p.box(a-flare,y-j,w+flare*2,1,j===h-5?INK:WALL[1]);p.box(a-flare,y-j,2,1,WALL[2]);p.box(a+w+flare-3,y-j,3,1,WALL[0])
  if(j%5===2&&j<h-5)p.box(a+2+noise(j,x)*(w-7),y-j,3,1,WALL[noise(j,x+1)>.5?2:0])
 }
 for(let j=0;j<roof;j++){
  const k=j/roof,r=(w/2+5)*(1-k)**1.35+.4,a=x+lean+bend*k*k
  p.box(a-r,y-h-j,2*r+1,1,j%4===3?INK:WALL[0]);p.box(a-r,y-h-j,Math.max(1,r*.5),1,j%4===3?WALL[0]:WALL[1])
  p.dot(a-r,y-h-j,RIM);if(j>roof*.4)p.dot(a+r,y-h-j,RIM)
 }
}
const WINDOWS=[[185,71,4,7],[221,71,4,7],[173,53,3,6],[172,68,3,5],[231,59,3,5],[232,72,3,5],[205,39,3,6],[197,54,3,4],[211,54,3,4]]
function manor(p){
 // A chimney that should have fallen long ago.
 for(let j=0;j<22;j++)p.box(216+Math.round(2.4*Math.sin(j*.32)),60-j,5,1,j>18?INK:j%4===3?WALL[0]:WALL[2])
 tower(p,204,62,13,28,3,24,7)
 tower(p,176,87,17,40,-6,27,-9)
 tower(p,229,87,14,33,6,21,9)
 for(let y=62;y<88;y++){p.box(180-(y-62)*.1,y,44+(y-62)*.2,1,WALL[1]);if(y%5===0)for(const x of [183,199,213])p.box(x+noise(y,x)*4,y,4+noise(x,y)*5,1,WALL[2])}
 for(let j=0;j<20;j++){
  const k=j/20,l=176+k*15+3*Math.sin(k*3),r=229-k*14-2*Math.sin(k*3)
  p.box(l,65-j,r-l,1,j%4===3?INK:WALL[0]);for(let x=l+(j>>2&1)*3;x<r-2;x+=6)if(j%4<3)p.box(x,65-j,1,1,INK)
  p.box(l,65-j,2,1,RIM)
 }
 p.box(174,65,56,1,INK);p.box(174,64,56,1,WALL[2])
 // The door is open. It always is.
 p.poly(INK,195,88,195,76,199,71,205,69,211,72,214,77,214,88);p.poly(WARM[2],198,88,198,77,201,73,205,72,209,74,211,78,211,88)
 p.poly(WARM[1],200,88,200,78,203,75,207,75,209,79,209,88);p.box(203,80,3,8,WARM[0])
 p.line(192,68,217,70,WALL[3],2);p.line(193,70,193,88,WALL[3]);p.line(216,71,217,88,WALL[3])
 // A weathervane that points at the moon.
 p.line(214,10,215,1,INK);p.line(210,4,219,3,INK);p.box(218,2,3,3,INK);p.box(209,3,2,3,INK)
}
const pathAt=y=>{const u=(y-88)/62;return [204+Math.sin(u*5.2)*15*(1-u*.35)-u*3,3+u*u*26+u*6]}
function ground(p){
 for(let x=0;x<W;x++){
  const far=88-9*Math.sin(x*.021+1.1)-3*Math.sin(x*.07)
  p.box(x,far,1,70,SKY[3]);p.box(x,far,1,1,SKY[4])
  if(x%3===0&&noise(x)>.35){const h=3+noise(x,2)*6;for(let j=0;j<h;j++)p.box(x-(h-j)*.28,far-j,Math.max(1,(h-j)*.56),1,SKY[3])}
 }
 for(let x=0;x<W;x++){
  const d=Math.abs(x-203),top=Math.round(87+Math.max(0,d-40)**1.5*.034*(x<203?1.15:.95)+Math.sin(x*.2)*.7+Math.sin(x*.53)*.5)
  for(let y=Math.min(top,108+Math.round(Math.sin(x*.05)*1.5));y<150;y++)p.dot(x,y,pick(GRASS,y<top+2&&d<130?4.2:Math.max(.6,2.9-(y-86)/34-d/260),x,y))
  if(d<125)p.box(x,top,1,1,GRASS[5]);if(x%5<2&&d<125)p.box(x,top-1-(x%5),1,2,GRASS[4])
 }
 for(let i=0;i<230;i++){
  const x=noise(i,5)*W,y=98+noise(i,6)*50,[c,w]=pathAt(y)
  if(Math.abs(x-c)<w+3)continue
  const lit=GRASS[y<118?4:3];p.box(x,y,1,2,lit);p.box(x+2,y-1,1,3,lit);p.box(x+4,y,1,2,GRASS[y<118?3:2])
 }
 for(let y=88;y<150;y++){
  const [c,w]=pathAt(y),e=noise(y,8)*1.6
  p.box(c-w-e-1,y,2*w+e*2+2,1,GRASS[1]);p.box(c-w-e,y,2*w+e*2,1,'41677f');p.box(c-w*.75,y,w*1.5,1,'557f92')
 }
 for(let i=0;i<46;i++){
  const y=90+Math.sqrt(noise(i,9))*58,[c,w]=pathAt(y),a=(noise(i,10)*1.7-.85)*w,r=1+(y-88)/62*6;if(r<2){p.box(c+a,y,2,1,'83adb1');continue}
  p.oval(c+a,y,Math.round(r),Math.max(1,Math.round(r*.32)),'35566f');p.oval(c+a,y-1,Math.round(r)-1,Math.max(0,Math.round(r*.32)-1),'83adb1')
 }
}
function doorlight(p){
 for(let y=88;y<101;y++){
  const [c]=pathAt(y),w=6+(y-88)*.5,x0=205+(c-204)*.6
  for(let x=Math.round(x0-w);x<=x0+w;x++)if(speck(x,y,1.15-(y-88)/12))p.dot(x,y,y<91?'d98a4a':y<95?'a8725c':'7a7480')
 }
}
function fence(p){
 for(const side of [0,1]){
  const X=x=>side?399-x:x,at=x=>88+Math.round((131-x)*.05+Math.sin(x*.09)*.8)
  for(let x=0;x<131;x++){p.box(X(x),at(x)+3,1,1,INK);p.box(X(x),at(x)+13,1,1,INK)}
  for(let x=2;x<131;x+=6){
   const y=at(x)+(noise(x,side)>.8?3:0);p.box(X(x),y,1,20,INK);p.box(X(x)-1,y,3,1,INK);p.box(X(x),y-2,1,2,INK);p.dot(X(x)+(side?-1:1),y+1,GRASS[4])
  }
  // The gate post, with a lamp on it.
  const g=side?266:134
  p.box(g-5,82,11,28,INK);p.box(g-4,83,9,26,WALL[2]);p.box(side?g-4:g+3,83,2,26,WALL[3]);p.box(side?g-4:g+4,83,1,26,RIM)
  for(let y=88;y<108;y+=5)p.box(g-4,y,9,1,WALL[1])
  p.box(g-7,79,15,4,INK);p.box(g-6,80,13,2,WALL[3]);p.box(g-6,79,13,1,RIM)
  p.box(g-3,69,7,10,INK);p.box(g-2,70,5,8,WARM[2]);p.box(g-4,68,9,1,INK);p.box(g-2,67,5,1,INK);p.box(g,65,1,2,INK)
 }
}
const GRAVES=[[20,101,9,13,0,.08],[48,99,8,12,1,-.06],[69,103,10,15,2,.03],[158,107,9,13,0,-.12],[232,101,7,11,1,.12],[247,108,10,14,3,.1],
 [330,103,8,13,1,.05],[350,100,9,13,3,-.08],[374,102,9,14,0,.05]]
// kind: 0 a round slab, 1 a cross, 2 a pillar, 3 a broken slab
function grave(p,x,y,w,h,kind,tilt,near){
 const [dark,face,rim]=near?['141338','2c3563','6f9fb0']:['1c2350','3b5680','8fc0c0'],n=Math.sign(200-x)
 for(let j=0;j<h;j++){
  const k=j/h,a=x+tilt*j
  let r=w/2
  if(kind===0&&j>h-w/2)r=Math.sqrt(Math.max(0,(w/2)**2-(j-h+w/2)**2))
  if(kind===1)r=j>h*.55&&j<h*.55+3+w*.12?w/2:w*.2
  if(kind===2)r=w/2*(k>.86?(1-k)/.14:.62+.2*(1-k))
  if(j<3)r=w/2+1
  const cut=kind===3&&j>h-6?(j-h+6)*w*.13:0
  p.box(a-r-1,y-j,2*r+3-cut,1,dark);p.box(a-r,y-j,2*r+1-cut,1,face)
  p.box(n>0?a+r-1-cut:a-r,y-j,2,1,rim)
 }
 if(kind!==1){const a=x+tilt*h*.6;for(const [d,l] of [[.62,.5],[.48,.6],[.34,.36]])p.box(a-w*l/2,y-h*d,w*l,1,dark)}
 if(kind===0)p.box(x+tilt*h-w*.25,y-h,w*.5,1,rim)
 for(let i=-w/2-2;i<w/2+3;i+=2)p.box(x+i,y-noise(i+20,x)*3,1,4,near?GRASS[3]:GRASS[4])
}
function limb(p,q){
 for(let i=0;i<q.length-1;i++){
  const [a,b,d,e]=[q[Math.max(0,i-1)],q[i],q[i+1],q[Math.min(q.length-1,i+2)]],m=Math.ceil(Math.hypot(d[0]-b[0],d[1]-b[1]))
  for(let k=0;k<=m;k++){
   const t=k/m,[x,y,r]=[0,1,2].map(o=>b[o]+.5*((d[o]-a[o])*t+(2*a[o]-5*b[o]+4*d[o]-e[o])*t*t+(3*b[o]-a[o]-3*d[o]+e[o])*t**3)),w=Math.max(1,Math.round(r*2))
   p.box(x-w/2,y-w/2,w,w,BARK)
  }
 }
}
function moonlit(p,x0,x1,n){
 const bark=color(BARK),is=(x,y)=>x>=0&&x<W&&p.at(x,y)===bark,edge=[]
 for(let y=-49;y<149;y++)for(let x=x0;x<x1;x++)if(is(x,y)){
  const thick=is(x-n,y)&&is(x-2*n,y)
  if(!is(x+n,y))edge.push([x,y,thick?'5c93a6':'35567a']);else if(!is(x+2*n,y)&&thick&&is(x-4*n,y))edge.push([x,y,'2b3f6b'])
  else if(is(x-6*n,y)&&noise(x>>1,y>>2)>.86)edge.push([x,y,'241d47'])
 }
 for(const [x,y,c] of edge)p.dot(x,y,c)
}
const BARK='0e0a20'
const TREES=[
 [[[2,152,9],[5,124,6],[0,98,5.5],[8,70,5],[5,44,4],[15,20,3.2],[10,-8,2.4],[20,-34,1.4],[16,-52,.6]],
  [[6,80,3.6],[26,64,2.6],[46,62,2],[62,50,1.5],[80,52,1],[90,44,.6],[86,40,.5]],[[46,62,1.6],[60,66,1],[70,62,.6],[72,58,.5]],
   [[8,52,3],[28,36,2.2],[44,34,1.6],[56,20,1.2],[74,20,.8],[80,12,.5],[76,9,.5]],[[44,34,1.2],[58,38,.8],[66,34,.5]],
    [[13,24,2.4],[34,8,1.8],[42,-10,1.4],[62,-16,1],[70,-28,.5]],[[42,-10,1],[36,-26,.8],[44,-38,.5]],[[7,60,2.4],[-6,44,2]],[[14,-14,1.8],[-2,-28,1.2]]],
 [[[398,152,9],[394,122,6],[400,96,5.5],[391,72,5],[396,48,4],[386,26,3.2],[392,2,2.4],[382,-24,1.4],[388,-52,.6]],
  [[392,66,3.6],[372,58,2.4],[356,44,1.8],[338,46,1.2],[326,38,.8],[322,42,.5]],[[356,44,1.4],[350,30,1],[338,26,.6],[334,30,.5]],
   [[388,34,2.8],[368,18,1.9],[352,16,1.4],[340,4,1],[324,6,.6]],[[368,18,1.4],[366,0,1],[352,-10,.7],[350,-20,.5]],
    [[388,-10,2],[370,-28,1.2],[356,-28,.8],[346,-40,.5]]]
]
function pumpkin(p,x,y,s){
 const b=Math.round(8*s),q=Math.round(5*s)
 p.oval(x,y,Math.round(12*s)+1,b+1,INK)
 for(const [d,c] of [[-8,WARM[3]],[8,WARM[3]],[-4.5,'cc5c20'],[4.5,'cc5c20'],[0,WARM[2]]])p.oval(x+Math.round(d*s),y,q-1,b,c)
 p.box(x-1,y-b-4,3,4,INK);p.box(x,y-b-4,1,3,GRASS[4]);p.box(x+(x<200?1:-3),y-b-5,3,1,GRASS[4])
 const n=x<200?1:-1;for(let i=0;i<4;i++)p.box(x+n*(2+i*2)*s,y-b+1+(i>>1),2,1,'f9b46a')
}
function scarecrow(p,t){
 p.box(173,112,3,28,INK);p.box(174,113,1,27,'5b4470')
 p.poly(INK,156,116,164,114,185,114,193,117,192,122,184,120,184,131,180,129,177,133,173,129,169,132,166,128,165,120,157,122)
 p.poly('37406f',158,117,164,116,184,116,191,118,190,120,183,118,182,128,180,126,177,130,173,126,169,129,167,126,167,118,159,120)
 p.line(164,116,184,116,'6f9fb0');p.box(178,121,4,4,'574580');p.box(169,119,1,8,'222a55')
 for(const x of [155,193])for(const [i,j] of [[-1,1],[0,3],[1,0]])p.line(x,119,x+i*2,121+j,'c9a25a')
 p.oval(174,108,6,5,INK);p.oval(171,108,2,4,WARM[3]);p.oval(177,108,2,4,WARM[3]);p.oval(174,108,3,4,WARM[2])
 p.box(165,103,19,2,INK);p.poly(INK,168,104,170,96,176,93,181,97,180,104);p.poly('37406f',170,103,172,97,176,95,179,98,178,103);p.box(169,101,11,1,'a8461f')
 p.line(176,95,179,98,'6f9fb0')
 const c=noise(Math.floor(t/390+.4),7)>.7?WARM[0]:'ffd05e',wink=t%16000>11600&&t%16000<12300
 p.box(171,wink?108:107,2,wink?1:2,c);p.box(175,107,2,2,c);p.box(171,111,6,1,c);p.dot(171,110,c);p.dot(176,110,c)
}
const PUMPKINS=[[14,136,1.15,0],[41,145,.7,2],[385,137,1.15,1],[358,145,.7,3]]
const FACES=[
 ['...g.........g...','..ggg.......ggg..','.ggggg.....ggggg.','ggggggg...ggggggg','.......g.g.......','......ggggg......','gg.............gg','ggg.ggg.ggg.ggggg',
  '.ggggg.ggg.ggggg.','..ggggggggggggg..','....ggg.ggggg....'],
 ['ggg...........ggg','gggggg.....gggggg','.gggggg...gggggg.','..ggggg...ggggg..','.................','........g........','.......ggg.......','ggg...........ggg',
  '.ggggg.ggg.ggggg.','...ggggggggggg...','.....gg.ggg......'],
 ['.gg....gg.','gggg..gggg','....gg....','g........g','gg.gg.gggg','.ggggggg..'],
 ['gg......gg','ggg....ggg','....gg....','..........','gggggggggg','..gg.gg...']]
const CANDLES=[[-57,125,5],[-44,130,7],[45,130,5],[57,125,8]]
function slab(p,x){
 p.ring(x,{top:'64838f',light:'8fb2b5',rim:'466079',side:'2b3a60',dark:'0d0f2a'})
 for(let k=0;k<10;k++){const a=k*Math.PI/5+.3;p.line(x+46*Math.cos(a),121+7.6*Math.sin(a),x+59*Math.cos(a),121+11.6*Math.sin(a),'466079')}
 for(let k=0;k<300;k++){const a=k/300*Math.PI*2;p.dot(x+46*Math.cos(a),121+7.6*Math.sin(a),'466079')}
 p.oval(x,121,43,6,'5d7b89')
 for(let i=-59;i<=59;i++){
  const e=Math.sqrt(1-(i/62)**2),y=124+Math.round(13*e);if(noise(i>>2,x)>.55)p.box(x+i,y-1,1,2+noise(i,x)*4,GRASS[noise(i,3)>.5?4:3])
  if((i+60)%15===0)p.box(x+i,y+1,1,4,'151a40')
 }
 for(let i=0;i<9;i++){const a=noise(i,x)*6.28,u=.5+noise(i,x+1)*.4;p.box(x+56*u*Math.cos(a),121+10*u*Math.sin(a),3+noise(i,4)*5,1,'789aa1')}
 for(const [d,y,h] of CANDLES){p.box(x+d-2,y-h,5,h+1,INK);p.box(x+d-1,y-h,3,h,'e9dcc0');p.box(x+d+(d<0?1:-1),y-h,1,h,'b59a94');p.box(x+d-1,y-h+1,1,2,'fff6df')}
}
export default {
 id:'graveyard',name:'Midnight Manor',
 still(p){
  sky(p);banks(p);ground(p);manor(p);doorlight(p);fence(p)
  for(const g of GRAVES)grave(p,...g)
  for(const x of [92,308])slab(p,x)
  grave(p,229,127,17,24,0,-.1,true)
  p.oval(229,133,15,4,INK);p.oval(229,132,14,4,'33305c');p.oval(228,131,10,2,'4b4473')
  for(const tree of TREES)for(const q of tree)limb(p,q)
  moonlit(p,0,140,1);moonlit(p,260,W,-1)
  for(const [x,y,s] of PUMPKINS)pumpkin(p,x,y,s)
 },
 live(p,t){
  clouds(p,t);windows(p,t);smoke(p,t);bats(p,t);fog(p,t,0);scarecrow(p,t);ghost(p,t);hand(p,t);crows(p,t);fog(p,t,1);flames(p,t)
 }
}
const NIGHT=new Map(['fbf6d6','eceecb','d3e0c4','b4cfc0','e0e8c8'].map((c,i)=>[color(c),color(['b9c4c4','a9b9bd','93abb4','7f9dac','9db1b9'][i])]))
// Clouds only touch the moon, so they pass behind the house.
function clouds(p,t){
 for(let i=0;i<4;i++){
  const x0=(noise(i,41)*460+t*(.0036+i*.0011))%(W+60)-30,y0=[24,44,66,12][i]
  for(let k=0;k<5;k++){
   const a=15+noise(k,i+42)*17,b=2+noise(k,i+43)*3,cx=x0+(k-2)*17
   if(cx+a<MX-MR||cx-a>MX+MR)continue
   for(let j=-Math.ceil(b);j<=1;j++){
    const w=a*Math.sqrt(Math.max(0,1-(j/(b+.3))**2));for(let x=Math.ceil(cx-w);x<=cx+w;x++){const c=NIGHT.get(p.at(x,y0+j));if(c!==undefined)p.put(x,y0+j,c)}
   }
  }
 }
}
function windows(p,t){
 WINDOWS.forEach(([x,y,w,h],i)=>{
  const long=5200+i*1700,n=Math.floor(t/long+i*.31),on=noise(n,i+50)>.36,c=!on?'1f2858':noise(Math.floor(t/410+i*.3),i)>.8?'f0962f':WARM[1]
  p.box(x-1,y-1,w+2,h+2,INK);p.box(x,y,w,h,c);if(on)p.box(x,y,w,2,WARM[0]);if(w>3)p.box(x+2,y,1,h,INK);p.box(x,y+(h>>1),w,1,INK);p.box(x-1,y+h+1,w+2,1,WALL[3])
 })
}
function smoke(p,t){
 for(let i=0;i<5;i++){const a=(t/6000+i/5)%1;p.oval(219+a*18+Math.sin(a*6+i)*2,36-a*30,1+Math.round(a*3),1+Math.round(a*2),a<.5?'5a5f8e':a<.8?'7f8fac':'9db1b9')}
}
function bats(p,t){
 for(let i=0;i<6;i++){
  const a=(t/(9000+i*700)+noise(i,70))%1,x=130+a*160+Math.sin(t/900+i*2)*6,y=30+noise(i,71)*24-Math.sin(a*Math.PI)*22+Math.sin(t/300+i)*2,up=Math.floor(t/125+i)%4
  p.box(x-1,y,3,2,INK);p.dot(x-1,y-1,INK);p.dot(x+1,y-1,INK)
  for(const n of [-1,1])for(let k=2;k<5;k++)p.box(x+n*k,up===0?y+1-k:up===2?y-2+k:y,1,up&1?1:2,INK)
 }
}
const NEAR=new Set([BARK,'5c93a6','35567a','2b3f6b','241d47','141338','2c3563','6f9fb0'].map(color))
const BANKS=[{y:101,h:15,speed:.0062,c:'86b4bd',edge:'cfe9dc',n:17},{y:149,h:12,speed:-.0105,c:'5f7ea6',edge:'a4c0cc',n:15}]
const half=(p,x,y,v)=>{const i=(y+50)*W+x;p.pixels[i]=(((p.pixels[i]&0xfefefe)>>>1)+((v&0xfefefe)>>>1)|0xff000000)>>>0}
function fog(p,t,which){
 const {y,h,speed,c,edge,n}=BANKS[which],body=color(c),light=color(edge),top=new Float32Array(W),lit=new Float32Array(W),long=W+140
 for(let i=0;i<n;i++){
  const r=17+noise(i,80+which)*24,tall=h*(.4+.6*noise(i,82+which)),x=(((i+noise(i,84+which)*.9)/n*long+t*speed)%long+long)%long-70
  for(let k=Math.max(0,Math.ceil(x-r));k<Math.min(W,x+r);k++){
   const v=tall*Math.sqrt(1-((k-x)/r)**2);if(v>top[k]){top[k]=v;lit[k]=v*(.42+.3*((k-x)/r)*Math.sign(MX-k))}
  }
 }
 for(let x=0;x<W;x++){
  const v=Math.round(top[x]),l=lit[x],low=Math.min(149-y,Math.round(v*.42))
  if(v>1)for(let j=-v;j<=low;j++)if((which||j<low-1||x+y+j&1)&&(which||!NEAR.has(p.at(x,y+j))))half(p,x,y+j,-j>v-l?light:body)
 }
}
function flames(p,t){
 for(const x of [92,308])CANDLES.forEach(([d,y,h],i)=>{
  const n=Math.floor(noise(Math.floor(t/350+noise(i,x)),i+x)*3)
  p.box(x+d,y-h-1,1,1,INK);p.box(x+d-1,y-h-4,3,3,WARM[1]);p.box(x+d+(n-1>>1),y-h-5-(n>0?1:0),1,2+(n>0?1:0),WARM[1]);p.box(x+d,y-h-3,1,2,WARM[0])
  p.box(x+d-5,y+1,11,1,'a99a86')
 })
 for(const [x,y,s,face] of PUMPKINS){
  const n=noise(Math.floor(t/380+noise(x,2)),x),c=n>.75?WARM[0]:n>.2?'ffd05e':WARM[1]
  p.art(FACES[face],{g:'7a2c1c'},x-(s>1?8:5),y-(s>1?6:4));p.art(FACES[face],{g:c},x-(s>1?8:5),y-(s>1?5:3))
 }
 for(const x of [134,266])p.box(x-1,72,3,noise(Math.floor(t/430+x*.01),x)>.5?5:4,WARM[0])
}
const CROW=['...kkk....','..kwkkk...','bbkkkkkk..','...kkkkkk.','...kkkkkkk','....kkkkkk','.....kk.kk','.....k.k..']
function crows(p,t){
 for(const [x,y,flip,i] of [[52,49,true,0],[36,28,false,1],[70,13,true,2],[343,38,false,3],[356,8,true,4]]){
  const n=noise(Math.floor(t/900),i+90),hop=noise(Math.floor(t/2600),i+95)>.8?Math.round(3*Math.abs(Math.sin(t%2600/2600*Math.PI*2)))*(t%2600<1300?1:0):0
  p.art(CROW,{k:INK,w:n>.86?INK:'f3f1cf',b:'8a7f9c'},x,y-hop,{flip:n>.5?!flip:flip})
 }
}
const GHOST=['.......wwwwwwww.......','.....wwwwwwwwwwww.....','....wwwwwwwwwwwwww....','...wwwwwwwwwwwwwwww...','...wwwkkwwwwwkkwwww...','..wwwkhkkwwwkhkkwwww..',
 '..wwwkkkkwwwkkkkwwww..','..wwwkkkkwwwkkkkwwww..','..wwwkkkkwwwkkkkwwww..','..wwwwkkwwwwwkkwwwww..','.wwwppwwwwwwwwppwwwss.','wwwwwwwwkmmmkwwwwwwsss',
  'wwwwwwwwkmmmkwwwwwwsss','wwwwwwwwwkkkwwwwwwwsss','ww.wwwwwwwwwwwwwwss.ss','w..wwwwwwwwwwwwwsss..s','...wwwwwwwwwwwwwsss...','...wwwwwwwwwwwwssss...',
   '...wwwwwwwwwwwwssss...']
function ghost(p,t){
 const s=(t%21000-6500)/5200
 if(s<0||s>1)return
 const near=Math.max(0,1-Math.abs(s-.5)/.2),ease=s+.13*Math.sin(s*Math.PI*2),x=Math.round(324-ease*250),y=Math.round(44-Math.sin(s*Math.PI)*16+Math.sin(t/340)*3)
 for(let k=5;k>0;k--)p.oval(x+10+k*9*(1-near),y+12+Math.round(Math.sin(t/200+k)*2),6-k,5-k>0?5-k:1,k>3?'6f9db0':'9fc8c6')
 for(const [i,j] of [[-1,0],[1,0],[0,-1]])p.art(GHOST,{w:'3f7288',s:'3f7288'},x+i,y+j)
 p.art(GHOST,{w:'f2fbea',s:'b5d8cd',k:'1d1a45',h:'ffffff',m:near>.1?'c0506a':'1d1a45',p:'f0a9b0'},x,y)
 const hem=i=>3+Math.round(2*Math.sin(t/130+i*.9+(i>>2)))
 for(let i=0;i<16;i++)p.box(x+2+i,y+19,3,hem(i)+1,'3f7288')
 for(let i=0;i<16;i++)p.box(x+3+i,y+19,1,hem(i),i>11?'b5d8cd':'f2fbea')
}
const HAND=['....gg.gg....','.gg.gg.gg.gg.','.gg.gg.gg.gg.','.gg.gg.gg.gg.','.gg.gg.gg.gg.','.ggggggggggg.','.ggggggggggg.gg','.ggggggggggggg.','..ggggggggggg..',
 '..gggggggggd...','...ggggggdd....','....gggggd.....','....gggggd.....','....gggggd.....','....bbbbbb.....','...bbbbbbbb....','...bbbbbbbb....']
function hand(p,t){
 const s=(t%21000-15500)/4600
 if(s<0||s>1)return
 const up=Math.round(17*Math.min(1,s*6,(1-s)*6)),sway=s>.2&&s<.8?Math.sin(t/150)*3:0,left=221
 for(const edge of [true,false])HAND.slice(0,up).forEach((row,j)=>{
  const x=left+Math.round(sway*(1-j/17)),y=132-up+j
  for(let i=0;i<row.length;i++)if(row[i]!=='.'){
   if(edge){p.box(x+i-1,y,3,1,INK);p.dot(x+i,y-1,INK)}else p.dot(x+i,y,row[i]==='d'?'5f9a7c':row[i]==='b'?'574580':'9fd6a4')
  }
 })
 p.box(220,132,18,2,'4b4473');for(let i=0;i<5;i++)p.box(220+i*4,131-(i&1),2,2,'33305c')
}
