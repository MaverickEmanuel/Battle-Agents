// The ten faces of the boxing bee that players send each other in a fight.
// 32x32, because that fits both sizes they are shown at: 2 screen pixels each at 64, and 5 at 160.
import {color,noise} from './stages/pen.js'

export const SIZE=[32,32]
const [W,H]=SIZE
const PALETTE=Object.fromEntries(Object.entries({k:'11162c',l:'fff3b0',y:'ffda53',o:'e2a42b',s:'2b3462',w:'ffffff',r:'f04a43',R:'b3243a',p:'ffb3a6',
 m:'7a1630',n:'ff7d86',t:'5ec8ff',T:'d6f4ff',b:'2f7fd6',g:'8d99b5',h:'ff3d74',H:'ffc2d4',L:'ffb347',f:'ff5f3a',F:'c9302c',u:'8a3ffc',v:'22b85a',q:'8a5a24'}).map(([k,hex])=>[k,color(hex)]))
const picture=new Uint32Array(W*H),layer=new Uint32Array(W*H)
let to=picture
function dot(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&x<W&&y>=0&&y<H)to[y*W+x]=PALETTE[c]}
function box(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(x+i,y+j,c)}
function line(x0,y0,x1,y1,c){
 const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))))
 for(let i=0;i<=n;i++)dot(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c)
}
function art(rows,x,y,flip){rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){const c=row[flip?row.length-1-i:i];if(c!=='.')dot(x+i,y+j,c)}})}
// Whole pixels in both directions, or a round shape gets a stray pixel on its side.
function oval(x,y,w,h,n=2.2){
 w=Math.round(w);h=Math.round(h);x=Math.round(x-w/2)+w/2;y=Math.round(y-h/2)+h/2
 const across=Array.from({length:W},(_,i)=>Math.abs((i+.5-x)*2/w)**n),down=Array.from({length:H},(_,j)=>Math.abs((j+.5-y)*2/h)**n)
 return (i,j)=>across[i]+down[j]<=1
}
function fill(inside,c){for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(inside(i,j))dot(i,j,typeof c==='string'?c:c(i,j))}
// Whatever draw() paints gets an outline over what is already there.
function part(draw,edge='k'){
 layer.fill(0);to=layer;draw();to=picture
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
  if(layer[i])picture[i]=layer[i]
  else if(x&&layer[i-1]||x<W-1&&layer[i+1]||y&&layer[i-W]||y<H-1&&layer[i+W])picture[i]=PALETTE[edge]
 }
}
const both=draw=>{draw(-1);draw(1)}

const BELLY=['yyyyyyyyyy','ssssssssss','.yyyyyyyy.','..ssssss..','...yyyy...']
const GLOVE=['..kkkkkk..','.krrrrrrk.','krpprrrrrk','krprrrrrrk','krrrrrrkkk','krrrrrkrrk','kRrrrrkrRk','.kRRRRRkk.','..kwwwwk..','..kkkkkk..']
const FIST=['..kkkk..','.krrrrk.','krpprrrk','krprrrrk','krrrrrrk','kRrrrrRk','.kRRRRk.','..kkkk..']
const THUMB=['....kkkk.......','...krrrrk......','...krprrk......','...krprrk......','...krprrkkkkk..','..krrrrrrrrrrk.','.krrrrrrrrrrrrk','krprrrrrrkkkrrk','krprrrrrrrrrrRk','krrrrrrrrkkkrRk','krrrrrrrrrrrRRk','kRrrrrrrrkkkRRk','.kRRRRRRRRRRRk.','..kkkkkkkkkkk..','...kwwwwwwwk...','...kwwwwwwwk...','....kkkkkkk....']
const HEARTS=[['h.h','hhh','.h.'],['hh.hh','hHhhh','.hhh.','..h..'],['.hh.hh.','hHHhhhh','hHhhhhh','.hhhhh.','..hhh..','...h...'],['.hhh.hhh.','hHHhhhhhh','hHhhhhhhh','hhhhhhhhh','.hhhhhhh.','..hhhhh..','...hhh...','....h....'],
 ['..hhh.hhh..','.hhhhhhhhh.','hhHHhhhhhhh','hhHhhhhhhhh','hhhhhhhhhhh','.hhhhhhhhh.','..hhhhhhh..','...hhhhh...','....hhh....','.....h.....']]
const ZS=[['bbbb','..b.','.b..','bbbb'],['bbbbb','...bb','..bb.','bb...','bbbbb']]
const PUFFS=[['.ww.','wwww','.gg.'],['..ww...','.wwwww.','wwwwwww','wwwgwww','.gggg..'],['...www...','.wwwwwww.','wwwwwwwww','wwwgwwwww','.ggg.ggg.'],['..www..','.wwwww.','..ggg..'],['.w.','wgw']]
const SQUEEZED=['kk.....','.kkk...','...kkk.','.kkk...','kk.....']
const HAPPY=['..kkk..','.kkkkk.','kk...kk']
const DROPS=[['T','t'],['.T.','ttt','ttt'],['.T.','.t.','tTt','ttt','ttt']]
const heart=(size,x,y)=>part(()=>art(HEARTS[size],x-(HEARTS[size][0].length>>1),y-(HEARTS[size].length>>1)))
const drop=(size,x,y)=>part(()=>art(DROPS[size],x-(size?1:0),y),'b')
const sparkle=(size,x,y)=>size&&part(()=>{const r=size>1?3:1;box(x,y-r,1,2*r+1,'y');box(x-r,y,2*r+1,1,'y');if(r>1)box(x-1,y-1,3,3,'y');dot(x,y,'w')},'o')
// tips: where each antenna ends, left then right, counted from its root. The bends on its way can follow.
function bee({x=16,y=16,w=26,h=18,tips=[[-2,-5],[2,-5]],gap=5,hot=0,belly=true}={}){
 const top=Math.round(y-h/2),inside=oval(x,y,Math.round(w/2)*2,h,2.7),red=y+h/2-hot*(h+1)
 if(belly)part(()=>art(BELLY,x-5,25))
 part(()=>fill(inside,(i,j)=>!inside(i-2,j-1)&&!inside(i-1,j-2)?j>=red?'L':'l':!inside(i+1,j+2)||!inside(i+2,j+1)?j>=red?'F':'o':j>=red?'f':'y'))
 tips.forEach(([dx,dy,...bends],i)=>{
  if(!bends.length)bends=[dx*.3,dy*.6]
  const root=x+(i?gap-1:-gap)
  let a=0,b=-1
  for(let k=0;k<bends.length;k+=2){line(root+a,top+b,root+bends[k],top+bends[k+1],'q');[a,b]=[bends[k],bends[k+1]]}
  line(root+a,top+b,root+dx,top+dy,'q')
  part(()=>box(root+dx-(i?0:1),top+dy-1,2,2,hot>=1?'L':'y'))
 })
}
function eye(x,y,w,h,px=0,py=0,pw=3,ph=4){
 part(()=>fill(oval(x,y,w,h),'w'))
 box(x+px-pw/2,y+py-ph/2,pw,ph,'k')
 if(pw>2)dot(x+px+pw/2-1,y+py-ph/2,'w')
}
const grin=(x,y,w,h)=>part(()=>{
 const open=oval(x,y,w,h*2),inner=oval(x,y,w-2,h*2-2),tongue=oval(x,y+h,w*.6,h*.8)
 fill((i,j)=>j>=y&&open(i,j),'m')
 box(x-w/2+1,y,w-2,2,'w')
 fill((i,j)=>j>y+h*.5&&inner(i,j)&&tongue(i,j),'n')
})
const blush=(x,y,apart=10)=>both(s=>box(x+s*apart-1.5,y,3,2,'n'))

// step: ms each moment lasts. from: the moment the loop starts over at, when there is a way in before it.
// still: the moment that says it best. draw paints one moment.
const FACES={
 laugh:{step:70,frames:12,still:1,draw(i){
  const up=[2,4,3,0][i%4],h=15+up,hop=i%6===4?1:0,x=16+Math.round(Math.sin(i/6*Math.PI)),y=25-hop-h/2
  bee({x,y,h,w:28-up*.7,tips:[[-3+up%3,up+hop>3?-4:-5],[3-up%3,up+hop>3?-4:-5]]})
  art(SQUEEZED,x-9,y-7);art(SQUEEZED,x+2,y-7,true)
  grin(x,Math.round(y-1),17,5+up)
  both(s=>{
   drop(2,x+s*12,y-2)
   const t=(i+(s<0?0:3))%6
   if(t<5)drop(t<3?1:0,15.5+s*[12.5,13.5,13.5,13.5,13.5][t],y-[5,9,11,10,7][t])
  })
  art(GLOVE,x-14,21-hop);art(GLOVE,22,[17,15,14,18,22,20][i%6],true)
 }},
 cry:{step:80,frames:16,from:4,still:11,draw(i){
  const sob=[0,1,2,1,0,1,2,1,0,2,3,3,2,3,2,1][i],h=16+sob*1.2,y=25-h/2
  bee({y,h,w:25-sob*.5,belly:false,tips:[[-7,1,0,-3,-1,-4,-4,-4,-6,-2],[7,1,0,-3,1,-4,4,-4,6,-2]]})
  both(s=>{
   const at=k=>16+s*k-(s<0?1:0)
   for(let k=0;k<6;k++)box(at(3+k),y-2+(k>>1)-(k>4?1:0),1,2,'k')
   line(at(3),y-6,at(8),y-4,'k')
  })
  part(()=>{const open=oval(16,y+8,sob>2?10:8,10+sob*2);fill((a,b)=>b<y+8&&open(a,b),'m');box(14,y+6,4,2,'n')})
  both(s=>{
   const x=s<0?8:20,top=Math.round(y+1)
   box(x-1,top,6,30-top,'b');box(x,top,4,30-top,'t')
   for(let j=0;j<16;j++)if((j+16-i%4)%4<2)dot(x+(j>>2)%2*2+1,top+j,'T')
  })
  part(()=>{fill(oval(16,29,[14,19,24,28][i]??30,4),'t');box(11+i%4,28,4,1,'T');box(20-i%4,29,3,1,'T')},'b')
  const pound=[21,15,13,17]
  both(s=>{
   const k=(i+(s>0?2:0))%4
   if(k)drop(k<3?1:0,s<0?3:28,[0,24,21,23][k])
   art(FIST,s<0?0:24,pound[k],s>0)
  })
 }},
 rage:{step:70,frames:16,from:4,still:8,draw(i){
  const hot=[.35,.55,.75,.95][i]??1,x=16+(i<3?0:i%2),y=15+[1,0,0,1][i%4]
  bee({x,y,h:[17,16,18,19][i]??18,w:26,hot,tips:[[-2,-3],[2,-3]]})
  both(s=>{
   eye(x+s*6,y-1,8,7,-s*1.5,1)
   for(let k=0;k<9;k++)box(x+s*(2+k)-(s<0?1:0),y-3-(k>>1),1,3,'k')
  })
  part(()=>box(x-6,y+4,12,4,'w'));for(const k of[-3,0,3])box(x+k-(k>0?1:0),y+4,1,4,'k');box(x-6,y+5+i%2,12,1,'k')
  if(i>2)both(s=>{const t=(i+(s<0?3:0))%6,puff=PUFFS[t];if(puff)part(()=>art(puff,16+s*[7,8,10,11,12][t]-(puff[0].length>>1)-(s<0?1:0),[3,2,1,1,1][t],s<0))})
  const pound=[22,17,16,18]
  art(GLOVE,0,pound[i%4]);art(GLOVE,22,pound[(i+2)%4],true)
 }},
 love:{step:80,frames:12,still:1,draw(i){
  const beat=[2,4,3,4,2,1][i%6],sway=Math.round(Math.sin(i/6*Math.PI)),x=16+sway,y=16
  for(let k=0;k<4;k++){const t=(i+k*3)%12,big=t>1&&t<9?1:0;if(t<11)heart(big,(k%2?28-big:3+big)+Math.round(Math.sin(t*.9+k)),24-t*2.1)}
  bee({x,y:y+(beat<2?1:0),h:beat>3?19:18-(beat<2?1:0),w:beat<2?27:26,tips:[[-3,-5],[3,-5]]})
  blush(x,y+3);grin(x,y+3,10,5)
  both(s=>heart(beat,x+s*6-.5,y-2))
  art(GLOVE,6+sway,22);art(GLOVE,16+sway,22,true)
 }},
 cool:{step:90,frames:16,from:5,still:10,draw(i){
  const land=i===2,nod=[0,0,2,0,0,0,1,1,0,-1,-1,-1,0,1,2,1][i],x=14,y=16+nod
  bee({x,y,h:land?15:18,tips:[[2,-4],[3,-4]]})
  if(i<2)both(s=>eye(x+s*6,y-1,8,7,0,-1))
  box(x-3,y+5,6,1,'k');dot(x+3,y+4,'k');dot(x+4,y+3,'k')
  const g=y-4+([-8,-3][i]??0)
  box(x-13,g,26,2,'k');both(s=>{const a=s<0?x-11:x+1;box(a,g+1,10,4,'k');box(a+1,g+5,8,1,'k');box(a+2,g+6,6,1,'k');box(a+2,g+2,2,1,'w');box(a+3,g+3,2,1,'w')})
  if(i>10){const a=x-11+(i-11)*6;for(let k=0;k<5;k++)for(const b of[a-k,a-k+3])if(b>x-11&&b<x+10&&(b<x-2||b>x+1))box(b,g+1+k,2,1,'T')}
  art(GLOVE,0,22);art(GLOVE,22,[22,22,22,22,22,22,19,13,10,9,9,9,12,18,22,22][i],true)
  sparkle([0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0][i],27,4)
 }},
 // He blinks once in a while, to be sure, and it is still true.
 shock:{step:70,frames:16,from:6,still:4,draw(i){
  const pop=[1,0,4,6,5,4,5,4,5,4,2,0,0,6,6,5][i],jaw=[23,21,24,27,26,25,26,27,26,27,25,24,24,26,27,27][i],calm=pop<3,shut=i===11||i===12,x=16+(i>5?i%2:0),y=15
  bee({x,y:y+(4-pop)*.4,h:shut?16:13+pop*.3,w:26-pop*.5,belly:false,gap:4,tips:calm?[[-3,-3],[3,-3]]:i%2?[[-1,-5,-3,-3],[1,-5,3,-3]]:[[-1,-5,2,-3],[1,-5,-2,-3]]})
  const top=oval(x,y+4,9,6)
  part(()=>fill((a,b)=>b<y+4?!shut&&top(a,b):b<jaw&&a>=x-4&&a<x+4,'m'))
  const chin=oval(x,jaw,16,8,3)
  part(()=>{fill((a,b)=>b>=jaw&&chin(a,b),(a,b)=>b>jaw+2?'o':'y');box(x-4,jaw-1,8,2,'w')})
  const t=i<6?i-3:(i+7)%10
  if(t>=0&&t<5)both(s=>drop(t<4?1:0,15.5+s*[11.5,12.5,13.5,13.5,13.5][t],[8,5,3,4,7][t]))
  if(shut){art(SQUEEZED,x-9,y-3);art(SQUEEZED,x+2,y-3,true)}
  else both(s=>eye(x+s*(4.5+pop*.1),y-2-pop*.3,8+pop*.4,8+pop*.8,i>5?i%2-.5:0,0,calm?3:2,calm?4:2))
  const cheek=i<2?21:14+i%2
  art(GLOVE,0,cheek);art(GLOVE,22,cheek,true)
 }},
 sleep:{step:100,frames:16,still:4,draw(i){
  const yawn=[3,6,8,9,9,8,4,0][i]??0,bubble=[0,0,0,0,0,0,0,0,3,5,6,8,9,11,0,0][i],woke=i>13
  const h=17+(yawn>5?2:0)-(i>7&&i%4>1?1:0),x=14,y=25-h/2
  bee({x,y,h,tips:woke?[[-2,-5],[2,-5]]:[[-5,-2,0,-3,-2,-4],[-3,-4,0,-3]]})
  both(s=>{if(woke)eye(x+s*6,y-1,8,8,0,0,2,2);else if(yawn>3)art(SQUEEZED,s<0?x-10:x+3,y-7,s>0);else box(x+(s<0?-9:3),y-1,6,2,'k')})
  if(yawn>1)part(()=>{const open=oval(x,y+3+yawn*.2,6+yawn*.7,yawn+1),tongue=oval(x,y+4+yawn*.6,7,4);fill(open,'m');fill((a,b)=>open(a,b)&&tongue(a,b),'n')});else box(x-2,y+5,4,1,'k')
  if(bubble)part(()=>{fill(oval(x+4+bubble*.4,y+2,bubble,bubble),'T');if(bubble>4)box(x+3+bubble*.4,y,2,1,'w')},'b')
  if(i===14)for(let k=0;k<8;k++)box(x+8+Math.cos(k*.785)*6,y+2+Math.sin(k*.785)*6,2,1,'b')
  art(GLOVE,0,22);art(GLOVE,yawn>5?15:19,yawn>5?20+i%2:22,true)
  for(const t of[i,(i+8)%16])if(t<15)art(ZS[t<8?0:1],23+t*.4,7-t*.6)
 }},
 think:{step:100,frames:12,still:2,draw(i){
  const look=i<6?1:-1,x=14,y=19,tap=i%6>3?1:0
  bee({x,y,h:17,tips:[[-3,-5],[-7,-4]]})
  if(i===5||i===11){box(x-9,y-1,6,2,'k');box(x+2,y-1,6,2,'k')}
  else{eye(x-6,y-1,8,4,look*1.5,0,3,3);eye(x+5,y-1,8,7,look*1.5,-1)}
  box(x-11,y-5,9,2,'k');box(x+2,y-7,6,1,'k');box(x+(look>0?8:1),y-6,1,1,'k')
  box(x+1,y+5,6,1,'k')
  art(GLOVE,4,22-tap)
  part(()=>{box(17,1,13,7,'w');box(16,2,15,5,'w')});part(()=>box(27,10,2,2,'w'))
  for(let k=0;k<3;k++){const on=(i%6>>1)===k;box(18+k*4,on?3-i%2:4,3,on?3:2,on?'b':'g')}
 }},
 like:{step:70,frames:16,from:6,still:6,draw(i){
  const x=13,y=16+([0,1,-1,0][i]??(i>9&&i<13?1:0)),wink=i>2
  bee({x,y,w:24,h:i===1?15:17,tips:[[-3,-5],[2,-5]]})
  eye(x-5,y-2,8,8,1,0);if(wink)art(HAPPY,x+1,y-3);else eye(x+5,y-2,8,8,1,0)
  blush(x,y+3,9);grin(x-1,y+2,12,5)
  if(i===1)art(GLOVE,20,22,true);else art(THUMB,17,[15,0,11,13][i]??(i>9&&i<13?13:14))
  sparkle([0,0,0,1,2,2,1,0,0,0,0,1,2,2,1,0][i],27,8)
 }},
 party:{step:80,frames:12,still:3,draw(i){
  const blow=[4,8,10,10,9,10,7,3,0,0,0,1][i],x=13,y=18+[0,-1,-1,0,0,0,0,1,0,-1,0,1][i],puff=blow>8
  for(let k=0;k<14;k++){const t=(i+noise(k,1)*12)%12;box(noise(k)*30,t*2.7-1,2,noise(k,2)>.5?2:1,'hbvuhL'[k%6])}
  bee({x,y,w:24,h:puff?17:16,gap:8,tips:[[-1,-4],[1,-4]]})
  part(()=>{for(let k=0;k<8;k++)box(x-1-(k>>1),y-15+k,2+(k>>1)*2,1,k%4<2?'T':'u')});part(()=>box(x-1,y-16,2,2,'h'))
  both(s=>art(HAPPY,x+s*5-3,y-4))
  both(s=>box(x+s*8-(puff?2:1.5),y+(puff?0:1),puff?4:3,puff?3:2,'n'))
  part(()=>box(x+4,y+3,3,4,'L'))
  if(blow>1)part(()=>{for(let k=0;k<blow;k++)box(x+8+k,y+3,1,4,k%4<2?'r':'w')});else part(()=>{fill(oval(x+10,y+4,5,5),'r');box(x+9,y+3,2,2,'w')})
  art(GLOVE,0,[21,19,18,19][i%4]);art(GLOVE,12,22-i%2,true)
 }}
}
export const LENGTH=Object.fromEntries(Object.entries(FACES).map(([id,{step,frames}])=>[id,step*frames]))
export function drawEmote(g,id,ms){
 const {step,frames,from=0,still,draw}=FACES[id]
 // The clock of a browser's picture can be a little behind the click that started this.
 let i=ms===null?still:Math.max(0,Math.floor(ms/step))
 if(i>=frames)i=from+(i-from)%(frames-from)
 picture.fill(0)
 draw(i)
 const image=g.createImageData(W,H)
 new Uint32Array(image.data.buffer).set(picture)
 g.putImageData(image,0,0)
}
