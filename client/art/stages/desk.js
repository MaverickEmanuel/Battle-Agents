// The Desk: two coasters on a programmer's desk, late in the evening. Everything is huge, above all the cat.
import {W,SKY,color,createPen,noise} from './pen.js'

const DESK=92 // where the desk meets the wall
const mix=(o,v,a)=>{
 const k=a*256|0,l=256-k
 return ((o&0xff00ff)*l+(v&0xff00ff)*k>>>8&0xff00ff|(o>>>8&255)*l+(v>>>8&255)*k&0xff00|0xff000000)>>>0
}
const veil=(p,x,y,v,a)=>{x|=0;y=(y|0)+SKY;if(x>=0&&x<W&&y>=0&&y<200)p.pixels[y*W+x]=mix(p.pixels[y*W+x],v,a)}
// The pixels a drawing covers.
function cover(draw){
 const q=createPen(),at=[];draw(q)
 for(let i=0;i<q.pixels.length;i++)if(q.pixels[i])at.push(i)
 return at
}
function wall(p){
 p.fade(-50,DESK,['2f2340','382945','45304c','533852','5f4058'])
 // the lamp warms the right half, in flat steps
 for(const [r,c,a] of [[190,'a8605a',.16],[140,'b8705a',.18],[95,'d08a5e',.2],[56,'f0b070',.22]])p.glow(366,24,r,r*.82,c,a,1)
}
const BULBS=['ffd98a','ffb36b','ffe9b8']
const cord=x=>x<128?4+15*Math.sin(Math.PI*x/128):x<272?4+9*Math.sin(Math.PI*(x-128)/144):4+16*Math.sin(Math.PI*(x-272)/128)
function house(p,x,y,w,c,lamp,seed){
 p.box(x,y,w,76-y,c)
 for(let j=y+4;j<70;j+=6)for(let i=x+3;i<x+w-3;i+=5)if(noise(i+j*7,seed)>.62)p.box(i,j,2,3,lamp)
}
function windows(p){
 ['22305e','293a6c','32477c','3f588c','52699a','6d7ba6','8f8fb2','b09cb4'].forEach((c,k)=>{const y=-46+k*15;p.box(4,y,90,15,c);if(k)for(let x=4;x<94;x+=2)p.box(x,y-1,1,1,c)})
 house(p,4,30,18,'3a4d80','e8b88a',1);house(p,20,16,20,'33467a','f2c48c',2);house(p,44,38,24,'44588c','e8b88a',3);house(p,66,24,16,'33467a','f2c48c',4);house(p,80,44,14,'3a4d80','e8b88a',5)
 for(let i=0;i<13;i++)p.glow(8+noise(i,40)*84,34+noise(i,41)*34,3.6,3.6,i%3?'ffd29a':'f09aa8',.42,1)
 const frame='7a5058',lit='a87468',dark='4a3044'
 for(const [x,y,w,h] of [[0,-50,5,126],[46,-50,5,122],[92,-50,7,126],[0,-50,98,5],[0,8,98,4]]){p.box(x,y,w,h,frame);p.box(x+w-1,y,1,h,lit)}
 p.box(0,11,98,1,dark);p.box(91,-45,1,117,dark);p.box(45,-45,1,117,dark)
 p.box(0,72,104,3,'b88474');p.box(0,75,104,4,'8a5c5c');p.box(0,79,104,2,'4a3044')
}
function wood(p){
 p.fade(DESK,150,['714a48','7e5349','8a5b4a','94644d','9c6b50'])
 for(const [x,y,rx,ry,a] of [[318,128,150,40,.16],[326,126,104,29,.18],[332,124,64,19,.2]])for(let j=-ry;j<=ry;j++)if(y+j>=DESK){const w=rx*Math.sqrt(1-(j/ry)**2);p.tint(x-w,y+j,2*w,1,'e8a468',a)}
 for(let k=-9;k<=9;k++)p.line(200+k*26,DESK,200+k*62,150,'643f42')
 for(let i=0;i<120;i++){
  const y=DESK+3+noise(i,3)**1.3*54,x=noise(i,4)*400,k=(x-200)/(1+(y-DESK)*.024),w=4+noise(i,5)*(6+(y-DESK)*.5)
  if(Math.abs(k)<400)p.tint(x,y,w,1,noise(i,6)>.5?'5e3a40':'d09a6c',.3)
 }
 p.box(0,DESK-1,400,1,'c08a70');p.box(0,DESK,400,2,'5a3840')
}
// A leaf from its stem at x, y. The half that faces the lamp is lighter.
function leaf(p,x,y,l,turn,[c,lit,vein]){
 const dx=Math.cos(turn),dy=Math.sin(turn),s=dx<0?-1:1
 for(let j=-l;j<=l;j++)for(let i=-l;i<=l;i++){
  const u=(i*dx+j*dy)/l,v=(j*dx-i*dy)/l*s
  if(u<0||u>1)continue
  const w=.34*Math.sin(Math.PI*u**.7)
  if(Math.abs(v)<=w)p.dot(x+i,y+j,Math.abs(v)<.55/l?vein:Math.abs(v)<w*.8&&Math.abs((u*l+Math.abs(v)*l*.8)%5)<.8?c:v<0?lit:c)
 }
}
const GREEN=[['27504a','2f6052','3f7a5a'],['2f6052','43805a','62a066'],['3f7a56','62a262','94c478']]
function plant(p){
 for(const [x,y,l,a,c] of [[24,50,27,-2.75,0],[24,50,28,-.4,0],[24,48,33,-2.2,1],[24,48,32,-.95,1],[24,47,38,-1.62,2],[20,52,21,2.8,1],[28,52,22,.35,2]]){
  p.line(x,y,x+Math.cos(a)*7,y+Math.sin(a)*7,'2c5148',2);leaf(p,x+Math.cos(a)*5,y+Math.sin(a)*5,l,a,GREEN[c])
 }
 p.box(12,54,24,18,'b0604e');p.box(30,54,6,18,'cf8262');p.box(12,54,4,18,'8a4648');p.box(10,49,28,6,'c9775c');p.box(32,49,6,6,'e39a74');p.box(10,54,28,1,'8a4648')
}
function shelf(p){
 let x=288
 for(const [w,h,c,d] of [[6,20,'8a5a78','b07a90'],[5,17,'4f7a80','74a09a'],[7,22,'b0705a','d49a72'],[4,18,'6a5a8a','8f80a8'],[6,21,'c09a62','e2c288'],[5,16,'7a4a5a','a06a70']]){p.box(x,42-h,w,h,c);p.box(x+w-1,42-h,1,h,d);p.box(x+1,42-h+4,w-2,1,d);p.box(x+1,42-5,w-2,1,d);x+=w+(w===4?1:0)}
 p.poly('8f80a8',323,42,331,22,335,24,328,42)
 p.box(284,42,62,3,'b07a62');p.box(284,45,62,2,'5f3c48');p.box(290,47,2,5,'5f3c48');p.box(338,47,2,5,'5f3c48')
 p.box(284,-12,116,3,'b07a62');p.box(284,-9,116,2,'5f3c48')
 let q=300;for(let i=0;i<9;i++){const w=5+Math.floor(noise(i,60)*4),h=16+Math.floor(noise(i,61)*10);p.box(q,-12-h,w,h,['8a5a78','4f7a80','b0705a','6a5a8a','c09a62'][i%5]);p.box(q+w-1,-12-h,1,h,'d8b08a');q+=w+(i===4?6:0)}
}
function pictures(p){
 p.box(116,-44,40,30,'5f3c48');p.box(116,-44,40,2,'b07a62');p.box(119,-40,34,23,'e8b48c');p.box(119,-40,34,8,'c98a90');p.oval(143,-32,4,4,'fff0c8');p.poly('7a6a94',119,-24,131,-35,144,-22,153,-29,153,-17,119,-17);p.box(119,-21,34,4,'4f7a70')
 p.oval(248,-30,13,13,'5f3c48');p.oval(248,-30,11,11,'f2dcc0');for(let k=0;k<12;k++)p.box(248+9*Math.sin(k*Math.PI/6),-30-9*Math.cos(k*Math.PI/6),1,1,'8a5a62')
}
function lamp(p){
 p.line(394,92,388,40,'3f5a62',3);p.line(395,92,389,40,'7fa09a');p.line(388,40,376,14,'3f5a62',3);p.oval(388,40,3,3,'2f444e')
 p.poly('3f6a70',366,-2,378,4,372,34,340,20);p.poly('5a8a8a',366,-2,372,1,352,25,340,20);p.poly('fff0c0',340,20,372,34,369,37,338,23);p.poly('ffd98a',342,23,368,35,364,38,344,28)
 p.oval(369,0,4,4,'2f444e')
}
function mug(p){
 p.tint(332,98,60,4,'3a2230',.45)
 p.oval(384,76,11,13,'c4a48c');p.oval(384,76,6,8,'84585a')
 p.box(338,60,44,36,'d8bca0');p.oval(360,96,22,4,'d8bca0');p.box(338,60,8,38,'a88478');p.box(346,60,5,39,'c0a08c');p.box(376,60,6,38,'f4dcb8')
 p.oval(360,60,22,5,'f4dcb8');p.oval(360,60,19,3,'5a3236');p.oval(362,61,14,1,'8a5444')
 p.art(['...kkkk...','..kyyyyk..','.kyyyyyyk.','kyykyyky.k','kyyyyyyyyk','kkkkkkkkkk','.kyyyyyyk.','..kkkkkk..','...kyyk...','....kk....'],{k:'6a4650',y:'e8b45c'},355,72)
}
const SCREEN={x:128,y:34,w:144,h:47}
function monitor(p){
 p.box(190,86,20,10,'2a2238');p.box(205,86,5,10,'4a3c56');p.oval(200,96,34,3,'2a2238');p.oval(200,95,34,2,'554560')
 p.box(123,29,154,60,'2a2238');p.box(124,28,152,1,'6f5a72');p.box(275,30,2,58,'b98a78');p.box(123,30,1,58,'463a5a');p.box(124,88,152,1,'1c1730')
 p.box(SCREEN.x,SCREEN.y,SCREEN.w,SCREEN.h,'232a4e');p.box(196,83,8,3,'4a3c56');p.box(268,84,2,1,'8be0b0')
}
function note(p,x,y,c,edge,seed){
 p.box(x,y,13,12,c);p.box(x,y,13,2,edge);for(let i=0;i<3;i++)p.box(x+2,y+4+i*2,4+noise(seed,i)*6,1,'8a5a62');p.poly(edge,x+9,y+12,x+13,y+8,x+13,y+12)
}
function keyboard(p){
 p.poly('3a2432',112,114,120,96,280,96,288,114);p.poly('4a3c58',114,112,121,96,279,96,286,112);p.box(113,112,174,2,'2a2038')
}
const KEYS=[]
for(const [r,y,h,x0,x1,n] of [[0,97,3,123,277,17],[1,101,3,121,279,16],[2,105,3,119,281,15],[3,109,3,117,283,11]])for(let i=0;i<n;i++){const a=Math.round(x0+(x1-x0)*i/n),b=Math.round(x0+(x1-x0)*(i+1)/n);KEYS.push([a,y,b-a-1,h,r])}
function near(p){
 for(const x of [92,308]){
  p.ring(x,{top:'5d5276',light:'94849f',rim:'cfa06c',side:'96674a',dark:'52333a'})
  p.oval(x,121,50,8,'6c6085');p.oval(x,121,48,7,'5d5276')
  for(let i=-56;i<=56;i+=5)p.box(x+i,125+Math.round(12*Math.sqrt(1-(i/62)**2)),2,1,'a9764f')
 }
 // a block of notes
 p.poly('c98f5a',-2,126,8,119,31,127,25,136,-2,132);p.poly('f2cf7c',-2,125,8,118,31,126,24,134,-2,129)
 for(let k=0;k<8;k++)p.poly(['d8a860','d98488','b86a78','7fb0a0','5f8f8c','d8a860','c08a52','a06f4a'][k],-2,130+k*3,24,135+k*3,31,127+k*3,31,130+k*3,24,138+k*3,-2,133+k*3)
 p.line(4,124,15,127,'8a5a62');p.line(2,127,18,131,'8a5a62');p.poly('fff0b8',25,133,31,126,27,125)
 // a cookie
 p.oval(394,145,20,11,'6a3f3c');p.oval(394,142,20,11,'b87a4c');p.oval(393,141,17,9,'d49a62')
 for(const [x,y] of [[388,136],[395,141],[382,143],[389,147],[397,134]]){p.box(x,y,4,3,'5a3236');p.box(x,y,3,1,'84504a')}
}
const whole=createPen(),front=cover(p=>{plant(p);monitor(p);lamp(p);near(p)})
wall(whole);windows(whole);plant(whole);shelf(whole);pictures(whole);lamp(whole);wood(whole);keyboard(whole);mug(whole);monitor(whole)
note(whole,284,56,'f2cf7c','d8a860',1);note(whole,300,62,'e79a98','c87a84',2);note(whole,117,36,'f2cf7c','d8a860',3);near(whole)

const CAT=9000,EVERY=23000 // when the cat comes, and how often
const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u)
function cat(p,t){
 const u=t%EVERY-CAT
 const sway=Math.sin(t/900)
 for(let i=0;i<34;i++){const v=i/34,x=258+7*Math.sin(v*2.6+t/1100)*v+5*sway*v*v,y=34-i;p.oval(x,y,3+(i>26?0:1),2,Math.floor(i/5)%2?'b8693e':'d98f50');p.box(x+3,y,1,2,'ffd19a')}
 if(u<0||u>7600)return 0
 const up=ease(u/450)*15+ease((u-1300)/600)*22+ease((u-4300)/500)*11-ease((u-6700)/700)*48,x=200,y=Math.round(60-up)
 const look=u<2300?0:u<3100?-1:u<4000?1:0,shut=u>3950&&u<4350||u>2950&&u<3080,twitch=u>700&&u<820||u>1000&&u<1090?3:0
 const fur='d98f50',dark='b8693e',cream='f7dcb0',rim='ffcf94',ink='4a2a3a'
 for(const s of [-1,1]){
  const k=s<0?twitch:0
  p.poly(dark,x+s*49,y-2,x+s*(46+k),y-40+k,x+s*12,y-26);p.poly(fur,x+s*47,y-4,x+s*(44+k),y-36+k,x+s*14,y-26);p.poly('e79a98',x+s*41,y-14,x+s*(41+k),y-30+k,x+s*24,y-24)
 }
 p.oval(x,y,49,29,dark);p.oval(x,y,47,28,fur);for(let j=-20;j<24;j++)p.box(x+47*Math.sqrt(1-(j/28.3)**2)-1,y+j,2,1,rim)
 p.line(x+44,y-34,x+47,y-8,rim)
 for(const [dx,h] of [[-9,9],[0,12],[9,9]])p.box(x+dx-1,y-28,4,h,dark)
 for(const s of [-1,1])for(const [dx,dy,w] of [[36,2,11],[37,8,9]])p.box(s<0?x-dx-w+2:x+dx,y+dy,w,2,dark)
 p.oval(x,y+16,20,11,cream)
 for(const s of [-1,1]){
  const ex=x+s*21
  if(shut){p.line(ex-10,y,ex,y+3,ink,2);p.line(ex,y+3,ex+10,y,ink,2);continue}
  p.oval(ex,y,12,10,ink);p.oval(ex,y,10,9,'f4d95c');p.oval(ex,y+2,9,6,'dfe07a');p.oval(ex+look*4,y,5,8,'2a1a30');p.box(ex+look*4+1,y-5,3,3,'ffffff')
 }
 p.box(x-4,y+8,8,3,'d9707c');p.box(x-2,y+11,4,2,'b8505e');p.box(x-1,y+13,2,4,ink)
 for(const s of [-1,1])for(const d of [-1,3])p.line(x+s*20,y+13+d,x+s*52,y+9+d*3,'ffeccb')
 return u
}
// Paws lie on the edge of the screen, and one of them goes for the code.
function paws(p,u){
 if(!u)return
 const up=ease((u-4400)/300)-ease((u-6500)/300)
 if(up<=0)return
 const hit=u>4900&&u<6400?(u-4900)/1500:-1,reach=hit<0?0:ease(hit*4)*24*(1-ease((hit-.85)*7))+(hit>.2&&hit<.85?Math.round(5*Math.sin(hit*24)):0),slide=hit>.2&&hit<.85?Math.round(6*Math.sin(hit*13)):0
 for(const [x,down,dx] of [[158,0,0],[236,reach,slide]]){
  const y=Math.round(32-(1-up)*12+down)
  if(down>2)p.poly('d98f50',x-9,28,x+9,28,x+10+dx,y,x-10+dx,y)
  if(down>8)for(let j=34;j<y-6;j+=6)p.box(x-8+dx*(j-28)/(y-28),j,16,2,'b8693e')
  p.oval(x+dx,y,12,6,'b8693e');p.oval(x+dx,y-1,11,6,'f7dcb0');p.box(x+dx+8,y-3,3,5,'fff0d0')
  for(const k of [-4,3])p.box(x+dx+k,y+1,1,4,'b8693e')
 }
}
const INKS=['ff9e7a','8be0c0','c7a6ff','ffd98a','86bdf5','9aa5d0']
// One line of code: where each word begins, how long it is and its colour. A cat types long lines of one letter.
function code(n,typed){
 const beat=(n*900%EVERY+EVERY)%EVERY,paw=beat>CAT+4600&&beat<CAT+6500,from=paw?0:Math.floor(noise(n>>1,81)*4)*5,words=[]
 let x=from,k=0
 while(x<from+(paw?84:18+noise(n,82)*56)&&!(!paw&&noise(n,83)<.12)){const w=paw?90:3+Math.floor(noise(n*13+k,84)*13);words.push([x,w,INKS[paw?0:Math.floor(noise(n*13+k,85)*6)]]);x+=w+2;k++}
 return words.map(([a,w,c])=>[a,Math.min(w,typed-a),c]).filter(w=>w[1]>0)
}
function display(p,t){
 const {x,y,h}=SCREEN,now=Math.floor(t/900),part=t%900/700*92
 p.box(x,y,22,h,'1d2342');p.box(x+22,y,1,h,'333c68')
 for(let i=0;i<8;i++){p.box(x+2+(i%4?3:0),y+3+i*4,2,2,i%4?'5a668f':'e8b45c');p.box(x+5+(i%4?3:0),y+3+i*4,5+noise(i,90)*8,1,i===5?'dfe6ff':'5a668f')}
 for(let r=0;r<8;r++){
  const n=now-7+r,line=y+2+r*4
  if(r===7)p.box(x+23,line-1,104,4,'2d355e')
  p.box(x+25,line,3,1,'4a5580')
  const words=code(n,r===7?part:999)
  for(const [a,w,c] of words){p.box(x+32+a,line,w,2,c);for(let i=2;i<w-1;i+=3)if(noise(n*7+a+i,86)>.5)p.box(x+32+a+i,line,1,1,'232a4e')}
  if(r===7&&t%600<360){const e=words.at(-1);p.box(x+33+(e?e[0]+e[1]:0),line-1,2,3,'ffffff')}
  p.box(x+131,y+2+r*3,4+noise(n,82)*7,1,'4f5c8c');p.box(x+131,y+3+r*3,2+noise(n,87)*6,1,'3d4874')
 }
 // The build runs up fast, waits near the end like they all do, and is green at last.
 const b=t%14000,done=b>11800,full=done?1:b<5000?ease(b/5000)*.93:.93+(b-5000)/6800*.05
 p.box(x+23,y+36,121,11,'1a1f3c');p.box(x+23,y+36,121,1,'333c68')
 p.box(x+27,y+39,98,5,'39436f');p.box(x+28,y+40,96,3,'1a1f3c');p.box(x+28,y+40,96*full,3,done?'7be0a0':'f2b45c')
 if(!done){const s=Math.floor(t/90)%20;for(let i=0;i<5;i++)if(s+i*20<96*full)p.box(x+28+s+i*20,y+40,3,3,'ffd98a')}
 if(done)p.art(['.....gg','....gg.','gg.gg..','.ggg...','..g....'],{g:'7be0a0'},x+130,y+39)
 else{const k=Math.floor(t/160)%8,d=[[0,-2],[2,-1],[3,0],[2,2],[0,3],[-1,2],[-2,0],[-1,-1]];for(let i=0;i<4;i++){const [a,c]=d[(k+i)%8];p.box(x+132+a,y+41+c,1,1,i===3?'fff0c0':'8f7a6a')}}
 if(done&&b<13400)for(let i=0;i<16;i++){const q=(b-11800)/1600,a=noise(i,91);p.box(x+76+(a-.5)*120*Math.sqrt(q),y+34-q*46*(.4+noise(i,92)*.6)+q*q*46,2,1,INKS[i%6])}
}
const WAVE=['5a4c6c','66567a','7a6a94','8f9ab8','8fc4bc','c9d8a0','f0c080','d98a80','96709a','6c5a80']
function keys(p,t){
 for(const [x,y,w,h,r] of KEYS){
  const k=((x*.055+r*.6-t/420)%20+20)%20,c=k<10?WAVE[Math.floor(k)]:WAVE[0]
  p.box(x,y,w,h-1,c);p.box(x,y+h-1,w,1,'3a2e4a')
 }
}
function duck(p,t){
 const x=200,y=136,when=t%EVERY-CAT,since=when>1500&&when<1800?when-1500:t%7700,hop=since<260?Math.round(4*Math.sin(since/260*Math.PI)):0,s=Math.floor(t/3100)%2?1:-1,b=y-hop
 for(let j=-3;j<4;j++){const w=Math.round(19*Math.sqrt(1-(j/3.6)**2));p.tint(x-w-1,y+9+j,2*w+1,1,'3a2230',.42)}
 p.poly('d98a34',x-s*12,b-2,x-s*24,b-8,x-s*20,b+4);p.oval(x,b,18,10,'d98a34');p.oval(x+1,b-1,17,9,'f4bd45');p.oval(x+4,b-4,12,5,'ffd968')
 p.oval(x-s*4,b,9,5,'d98a34');p.oval(x-s*4,b-1,8,4,'f4bd45')
 const hx=x+s*7,hy=b-15
 p.oval(hx,hy,10,9,'d98a34');p.oval(hx+1,hy,9,8,'f4bd45');p.oval(hx+3,hy-2,6,5,'ffd968');p.box(hx+4,hy-6,3,2,'fff3c0')
 p.poly('e8694a',hx+s*7,hy-1,hx+s*17,hy+1,hx+s*8,hy+5);p.box(Math.min(hx+s*8,hx+s*15),hy+2,7,1,'a8443c')
 p.box(hx+s*3-1,hy-4,3,4,'3a2230');p.box(hx+s*3,hy-4,1,1,'ffffff')
}
function rain(p,t){
 const v=color('c4d4f0'),d=color('22305e')
 for(let i=0;i<26;i++){
  const x=6+Math.floor(noise(i,20)*85),fall=noise(i,21)*140+t*(.006+.02*noise(i,22)),y=fall%128-48+2*Math.sin(fall*.4)
  if(x>44&&x<51||y>70)continue
  for(let j=1;j<9;j++)if(y-j>-46&&(y-j<8||y-j>11))veil(p,x,y-j,v,.3-j*.03)
  if(y<7||y>11){veil(p,x,y,v,.8);veil(p,x,y+1,d,.5)}
 }
}
function steam(p,t){
 const v=color('ffeeda')
 for(const [x0,k] of [[354,0],[366,2.1]])for(let i=0;i<46;i++){
  const u=i/46,x=x0+(2+u*7)*Math.sin(i/8-t/620+k)+u*4,w=2+Math.round(2*Math.sin(u*3)),a=.42*(1-u)*(.7+.3*Math.sin(i/5-t/380+k))
  for(let j=0;j<w;j++)veil(p,x+j,57-i,v,a)
 }
}
export default {
 id:'desk',name:'The Desk',
 still(p){p.copy(whole)},
 live(p,t){
  rain(p,t)
  for(let i=0;i<27;i++){
   const x=7+i*15,y=cord(x),on=.5+.5*Math.sin(t/900+i*2.3)
   for(let j=0;j<15;j++)p.box(x+j,cord(x+j)-3,1,1,'2a1f38')
   p.box(x,y-2,1,2,'2a1f38');p.glow(x,y+1,5,5,'ffc870',.12+.2*on,2);p.box(x-1,y,2,3,BULBS[i%3])
  }
  p.line(248,-30,243,-34,'4a2a3a');for(const [r,every,c] of [[8,3600000,'4a2a3a'],[9,60000,'d9645c']])p.line(248,-30,248+r*Math.sin(t/every*2*Math.PI),-30-r*Math.cos(t/every*2*Math.PI),c)
  const u=cat(p,t);keys(p,t)
  for(const i of front)p.pixels[i]=whole.pixels[i]
  display(p,t);paws(p,u);duck(p,t);steam(p,t)
 }
}
