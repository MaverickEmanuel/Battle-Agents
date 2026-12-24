// Everything below the grass: soil, stone, the caves cut into it and the treasure at the bottom.
import {LEAGUE_COLORS} from '../icons.js'
import {clamp,dice,hash,ink,inks,noise,sheet,step} from './home-paint.js'

export const LIP=10 // how far the grass at the top reaches up into the banner
const INK=ink('#11162c')
const TURF=inks('#16414c','#1d5a50','#2c7a4d','#549a48','#8fbb4a')
const SOIL=inks('#2b2246','#3b284c','#4f304f','#693d50','#84504d')
const STONE=inks('#1d2249','#262c59','#2f3669','#3a427b','#4a538f')
const ROOT=inks('#3b284c','#a06a55','#c9926a')
const GOLD=inks('#5c2f2c','#97571f','#cf8c24','#f3bb38','#ffda53','#fff3b0')
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
const glow=(color,...steps)=>steps.map(t=>ink(mix('#151a3a',color,t)))

// Rough stones: which one a pixel belongs to, how near its seam it is and how high up on it.
function stoneAt(x,y,seed){
 const gx=x/19,gy=y/13,i=Math.floor(gx),j=Math.floor(gy)
 let best=9,second=9,id=0,up=0
 for(let b=j-1;b<=j+1;b++)for(let a=i-1;a<=i+1;a++){
  const cx=a+.15+hash(a,b,seed)*.7,cy=b+.15+hash(a,b,seed+1)*.7,d=Math.hypot(gx-cx,gy-cy)
  if(d<best){second=best;best=d;id=hash(a,b,seed+2);up=cy-gy}else if(d<second)second=d
 }
 return {id,up,seam:second-best}
}
const wavy=(x,seed,high)=>(noise(x*.021,seed)-.5)*high+(noise(x*.13,seed+1)-.5)*high*.25

function paintGrounds(s,{stone,deep}){
 s.fill((x,y)=>{
  const edge=LIP+1+Math.round((noise(x*.1,0,1)-.5)*3),hang=edge+7+Math.round(noise(x*.3,0,2)*6+(hash(x,0,3)>.8?3:0))
  if(y<edge)return 0
  if(y<hang)return step(TURF,.95-(y-edge)*.085+(hash(x>>1,y,4)-.5)*.2,x,y)
  const rock=y-stone-wavy(x,5,40)
  if(rock<0){
   if(y<hang+2)return SOIL[0]
   const t=(y-LIP)/(stone-LIP),speck=hash(x>>1,y,6)
   return step(SOIL,.98-t*.72+(noise(x*.035,y*.19,7)-.5)*.34+(speck>.985?.3:speck<.02?-.25:0),x,y,.3)
  }
  const gone=clamp((y-deep-wavy(x,9,50))/70),{id,up,seam}=stoneAt(x,y,11)
  if(rock<14&&id>.35+rock*.05)return step(SOIL,.24+(noise(x*.035,y*.19,7)-.5)*.3,x,y,.3)
  if(gone&&hash(Math.floor(id*9999),1,12)<gone*1.05)return 0
  if(seam<.075)return STONE[0]
  return step(STONE,.42+(id-.5)*.36+(up>.22?.17:up<-.2?-.17:0)-gone*.2,x,y,.12)
 })
}
function root(s,x,y,long,wide,lean,roll){
 let a=x,dir=lean
 for(let j=0;j<long;j++){
  dir+=roll(-.16,.16);dir=clamp(dir,-1.1,1.1);a+=dir
  const r=wide*(1-j/long)
  s.box(a-r/2-1,y+j,r+2,1,ROOT[0])
  s.box(a-r/2,y+j,Math.max(1,r),1,ROOT[1]);if(r>1.6)s.dot(a-r/2,y+j,ROOT[2])
  if(wide>1.3&&j>6&&roll(1)<.07)root(s,a,y+j,(long-j)*roll(.35,.75),r*.6,dir+(roll(1)<.5?-1:1)*roll(.5,1.1),roll)
 }
}

const BITS={k:INK,w:ink('#e9e2cf'),g:ink('#b3adac'),d:ink('#77718a'),s:ink('#1f3b46'),m:ink('#7df7c0'),y:ink('#ffda53'),o:ink('#cf8c24'),l:ink('#fff3b0'),b:ink('#e8d5b8'),c:ink('#b39a92'),r:ink('#c4553e'),n:ink('#46518f'),p:ink('#6d7bc4')}
// Things people left behind. The deep ones are treasure.
const RELICS={
 computer:['.kkkkkkkkkkkkkk.','kwwwwwwwwwwwwggk','kwkkkkkkkkkkwggk','kwksssssssskwggk','kwksmsssssskwggk','kwkssmssssskwggk','kwksmsmmsssskggk','kwksssssssskwggk','kwkkkkkkkkkkwggk','kwwwwwwwwwwwwggk','kggggggggrggggdk','.kkkkkkkkkkkkkk.','..kwwwwwwwwggk..','.kkkkkkkkkkkkkk.'],
 floppy:['kkkkkkkkkk.','knwwwwwnnkk','knwwkkwnnnk','knwwkkwnnnk','knwwwwwnnnk','knnnnnnnnnk','knbbbbbbbnk','knbccccbbnk','knbbbbbbbnk','knbccbbbbnk','kkkkkkkkkkk'],
 bone:['.kk.......kk.','kbbk.....kbbk','kbbbkkkkkbbbk','.kbbbbbbbbbk.','kbbckkkkkbcck','kbck.....kbck','.kk.......kk.'],
 shell:['...kkkkkk...','..kbbbbbbk..','.kbccccccbk.','kbckkkkkkcbk','kbckbbbbkcbk','kbckbcckkcbk','kbckbkkccckk','kbbkbbbbbk..','.kbbkkkkk...','..kbbbbbk...','...kkkkk....'],
 coin:['..kkkk..','.klyyok.','klyyyyok','klykkyok','klykkyok','klyyyyok','.kyyook.','..kkkk..'],
 keys:['.kkkkkkkkkkkkkkkkkk.','kwwwwwwwwwwwwwwwwwwk','kwkgkgkgkgkgkgkgkgwk','kwgkgkgkgkgkgkgkgkwk','kwkgkgkgkgkgkgkgkgwk','kwwwkkkkkkkkkkwwwwwk','kggggggggggggggggggk','.kkkkkkkkkkkkkkkkkk.'],
 clip:['..kkkkkk..','.kbbbbbbk.','kbbkkkkbbk','kbkkkkkkbk','kbkkbbkkbk','kbkkbbbkbk','kbkkbkbkbk','kbkkbkbkbk','kbkkbkbkbk','kbkkbkbkbk','kbkkbkbkbk','kkkkbkbkbk','...kbkbkbk','...kbbbkbk','...kkbkkbk','....kkkbbk','.....kbbk.','......kk..'],
 mouse:['....kk....','..kkkkkk..','.kwwkggk.','kwwwkgggk','kwwwkgggk','kkkkkkkkk','kwwwwwggk','kwwwwwggk','kwwwwwggk','.kwwwggk.','..kkkkk..']
}
function crystal(s,x,y,h,lean,c){
 const w=Math.max(2,Math.round(h*.24))
 for(let j=-1;j<=h;j++){
  const tip=j>h-w*1.6?(h-j)/1.6:w,cx=x+lean*j
  s.box(cx-tip-1,y-j,tip*2+2,1,INK)
  if(j<0||j>=h)continue
  s.box(cx-tip,y-j,tip,1,j>h-w*1.6?c.l:c.a);s.box(cx,y-j,tip,1,c.d);if(tip>2)s.box(cx-tip,y-j,1,1,c.l)
 }
}
const JEWELS=Object.fromEntries(Object.entries(LEAGUE_COLORS).map(([k,c])=>[k,Object.fromEntries(Object.entries(c).map(([n,hex])=>[n,ink(hex)]))]))

// Relics keep clear of the texts that stand on bare ground, and of each other.
function bury(s,{W,stone,deep,quiet,digs}){
 const roll=dice(31),taken=[...quiet,...digs]
 const free=(x,y,w,h)=>x>-w*.3&&x+w<W+w*.3&&!taken.some(b=>x<b.x+b.w+4&&x+w+4>b.x&&y<b.y+b.h+4&&y+h+4>b.y)
 const put=(kinds,from,to,n)=>{for(let i=0;i<n;i++){
  const kind=kinds[i%kinds.length],rows=RELICS[kind],w=rows?rows[0].length:16,h=rows?rows.length:16
  for(let tries=0;tries<14;tries++){
   const x=Math.round(roll(-4,W-w+4)),y=Math.round(roll(from,to))
   if(!free(x,y,w,h))continue
   taken.push({x:x-5,y:y-5,w:w+10,h:h+10})
   if(rows)s.stamp(rows,BITS,x,y,roll(1)<.5)
   else for(const [dx,k,lean] of [[4,.6,-.35],[12,.7,.3],[8,1,0]])crystal(s,x+dx,y+h,Math.round(15*k*roll(.8,1.1)),lean,JEWELS[kind])
   break
  }
 }}
 const area=(a,b)=>W*Math.max(0,b-a)/1e4
 put(['bone','floppy','coin','shell','mouse','coin'],LIP+30,stone-16,Math.ceil(area(0,stone)*1.6))
 put(['computer','coin','clip','platinum','keys','diamond','bone','floppy','champion','coin'],stone+14,deep-10,Math.ceil(area(stone,deep)*1.1))
 for(let i=0;i<area(0,stone)*9;i++){
  const x=roll(W),y=roll(LIP+20,stone),a=roll(1,3.4)
  if(!free(x-a,y-a,a*2,a*2))continue
  s.oval(x,y+1,a+1,a*.7+.6,SOIL[0]);s.oval(x,y,a+1,a*.7,SOIL[3]);s.box(x-a*.5,y-a*.5,a,1,SOIL[4])
 }
}
// How far a pixel is from the rough wall of a cave: below 0 is inside.
function depth({x:bx,y:by,w,h,seed,round=20,open=0},x,y){
 const r=Math.min(round,h/2),ax=Math.max(0,Math.abs(x-bx-w/2)-w/2-open+r),ay=Math.max(0,Math.abs(y-by-h/2)-h/2+r)
 return Math.hypot(ax,ay)-r+(noise(x*.12,y*.12,seed)-.5)*9+(noise(x*.4,y*.4,seed+1)-.5)*3
}
// wall: (x,y,how deep inside) => colour.
function carve(s,b,wall,rim=STONE[4]){
 s.fill((x,y)=>{
  const d=depth(b,x,y)
  return d>3.5?0:d>1.5?(y>b.y+b.h*.45?rim:STONE[3]):d>0?INK:wall(x,y,-d)
 },b.x-8,b.y-8,b.x+b.w+8,b.y+b.h+8)
}
// Stone hangs from the ceiling in clusters, but not where a lamp does.
function icicles(s,b,lamps=[],c=STONE){
 const roll=dice(b.seed+30)
 for(let i=0;i<b.w/15;i++){
  const cluster=b.x+(Math.floor(i/4)+.5)/Math.ceil(b.w/60)*b.w,x=clamp(cluster+roll(-15,15),b.x+8,b.x+b.w-8),h=roll(2,8)+(i%4?0:roll(7,12)),w=roll(1.5,3.2),y=b.y-3
  if(lamps.some(l=>Math.abs(l.x-x)<13))continue
  for(let j=0;j<h+7;j++){const r=w*(1-j/(h+7))+.4;s.box(x-r-1,y+j,r*2+2,1,INK);s.box(x-r,y+j,r*2,1,c[2]);s.box(x-r,y+j,1,1,c[4])}
 }
}
const lit=(lights,x,y)=>lights.reduce((sum,l)=>sum+clamp(1-Math.hypot(x-l.x,(y-l.y)*1.1)/l.r)**1.25,0)
function lamp(s,l,color){
 for(let y=l.top;y<l.y-3;y++)s.dot(l.x,y,INK)
 s.box(l.x-4,l.y-4,9,1,INK);s.box(l.x-3,l.y-5,7,1,INK);s.box(l.x-3,l.y-4,7,1,STONE[4])
 s.box(l.x-3,l.y-3,7,4,INK);s.box(l.x-2,l.y-3,5,3,color);s.box(l.x-1,l.y-3,3,2,ink('#fffbe2'));s.box(l.x-1,l.y+1,3,1,INK)
}

const HOMES={
 claude:{wall:glow('#ff9a5e',.04,.14,.27,.42,.6),floor:inks('#4a2436','#7a3d3f','#b86a4c','#eda66c'),lamp:ink('#ffb45e')},
 codex:{wall:glow('#5d9bff',.05,.16,.3,.46,.66),floor:inks('#1f2d63','#304a94','#4a72cf','#8db4ff'),lamp:ink('#7df0ff')},
 antigravity:{wall:glow('#58d3a4',.04,.14,.26,.4,.58),floor:inks('#1d4038','#2f6646','#6d9a48','#d3d65f'),lamp:ink('#ffe27a')}
}
const BOOKS=inks('#c4553e','#ffda53','#2c7a4d','#e9e2cf','#46518f','#8a45cb')
const WOOD=inks('#3a1f2f','#5e3330','#8e5346')
const LED=inks('#7df7c0','#7df0ff','#ffda53','#7df7c0')
// What stands against the back wall of each cave. x is the middle and y the floor.
const PROPS={
 shelf(s,x,y,n){
  s.box(x-13,y-37,27,37,INK);s.box(x-12,y-36,25,36,WOOD[0])
  for(let k=0;k<4;k++){
   const b=y-1-k*9;s.box(x-12,b,25,1,WOOD[2])
   for(let i=0,at=x-11;at<x+10;i++){const w=1+Math.floor(hash(i,k,n)*3),h=4+Math.floor(hash(i,k,n+1)*4);if(hash(i,k,n+2)>.14)s.box(at,b-h,w,h,BOOKS[Math.floor(hash(i,k,n+3)*6)]);at+=w+(w>2?1:0)}
  }
  s.box(x-13,y-38,27,2,WOOD[2])
 },
 board(s,x,y){
  s.box(x-15,y-44,31,21,INK);s.box(x-14,y-43,29,19,ink('#2a1a33'));s.box(x-14,y-43,29,2,ink('#7a3d3f'))
  const c=ink('#ff9a6e');for(const [i,j] of [[0,0],[1,1],[2,2],[1,3],[0,4]])s.box(x-11+i*2,y-38+j*2,2,2,c)
  s.box(x-4,y-30,7,2,c);s.box(x+4,y-37,8,1,WOOD[2]);s.box(x+4,y-34,6,1,WOOD[2])
 },
 rack(s,x,y,n){
  s.box(x-9,y-40,19,40,INK);s.box(x-8,y-39,17,38,ink('#1b2450'))
  for(let k=0;k<6;k++){
   const b=y-37+k*6;s.box(x-7,b,15,5,ink('#2b3a78'));s.box(x-7,b,15,1,ink('#4a63b8'))
   for(let i=0;i<4;i++)s.box(x-5+i*3,b+2,i<3?1:2,1,hash(i,k,n)>.3?LED[(i+k)%4]:INK)
  }
 },
 cloud(s,x,y){
  const c=ink('#8db4ff'),d=ink('#2f57d6'),at=[[0,-46,8],[-9,-42,6],[9,-42,6],[-3,-41,7],[4,-41,7]]
  for(const [grow,color] of [[2,INK],[1,c],[-1,d]])for(const [dx,dy,r] of at)s.oval(x+dx,y+dy,r+grow+1,r*.8+grow,color)
  s.box(x-6,y-45,3,4,c);s.box(x+4,y-45,3,4,c)
 },
 isle(s,x,y,n){
  const h=y-26-Math.floor(hash(n,1,5)*14)
  for(let j=0;j<11;j++){const r=11*(1-(j/11)**1.6);s.box(x-r-1,h+j,r*2+2,1,INK);s.box(x-r,h+j,r*2,1,j<2?TURF[4]:j<4?TURF[2]:WOOD[j%4===1?2:1])}
  s.box(x-12,h-1,24,1,INK)
  if(n%2){for(let j=0;j<11;j++){const r=1+(j%5)*1.1;s.box(x-r-1,h-12+j,r*2+2,1,INK);s.box(x-r,h-12+j,r*2,1,TURF[j%5>2?3:4])}}
  else for(const [i,c] of [[-6,0],[0,1],[5,2]]){s.box(x+i,h-5,1,4,TURF[2]);s.box(x+i-1,h-7,3,3,BOOKS[c]);s.dot(x+i,h-6,GOLD[5])}
 },
 planet(s,x,y){
  const c=inks('#a8441f','#f58f3a','#ffc866');y-=42
  s.oval(x,y,15,3,INK);s.oval(x,y,14,2,ink('#ffe9a8'));s.oval(x,y,10,1,INK)
  s.oval(x,y-1,9,8,INK);s.oval(x,y-1,8,7,j=>c[j<-.3?2:j<.35?1:0]);s.box(x-10,y+1,21,1,ink('#ffe9a8'))
 },
 mushroom(s,x,y,n){
  for(const [dx,h,c] of [[-4,9,'#7df7c0'],[4,6,'#ffe27a']]){
   s.box(x+dx-1,y-h,3,h,INK);s.box(x+dx,y-h,1,h,BITS.b);s.oval(x+dx,y-h,n%2?5:4,3,INK);s.oval(x+dx,y-h,n%2?4:3,2,ink(c));s.box(x+dx-4,y-h+1,9,2,INK)
  }
 }
}
const HANGING=new Set(['board','cloud','planet'])
const ROOMS={claude:['shelf','board','shelf','board','shelf'],codex:['rack','cloud','rack','cloud','rack'],antigravity:['isle','planet','isle','isle','planet']}
function home(s,b,n){
 const c=HOMES[b.family],lamps=b.lamps.map(x=>({x:Math.round(x),top:b.y-4,y:Math.round(b.y+17),r:Math.min(b.w*.3,b.h*1.05)}))
 carve(s,b,(x,y)=>{
  const v=.06+lit(lamps,x,y)*.95,brick=((x+(Math.floor(y/7)&1)*6)%12===0||y%7===0)?-.07:0
  return step(c.wall,v+brick+(hash(Math.floor((x+(Math.floor(y/7)&1)*6)/12),Math.floor(y/7),n)-.5)*.1,x,y,.3)
 },c.floor[2])
 for(const shelf of b.shelves){
  const y=Math.round(shelf.y),last=shelf===b.shelves.at(-1),low=last?b.y+b.h:y+5
  shelf.gaps.forEach((x,i)=>{const kind=ROOMS[b.family][(i+shelf.n)%5];PROPS[kind](s,Math.round(x),HANGING.has(kind)?y-b.lift:y,i+n*3+shelf.n)})
  if(b.family==='antigravity')shelf.gaps.forEach((x,i)=>i%2||PROPS.mushroom(s,Math.round(x)+9,y,i))
  s.fill((x,yy)=>{
   if(depth(b,x,yy)>0)return 0
   const d=yy-y
   return d<1?c.floor[3]:d<3?c.floor[2]:d<5&&(hash(x>>2,0,n)>.35||d<4)?c.floor[1]:step(c.floor,.16-(d/40)*.2+(noise(x*.09,yy*.2,n)-.5)*.24,x,yy,.25)
  },b.x,y,b.x+b.w,low)
 }
 icicles(s,b,lamps)
 for(const l of lamps)lamp(s,l,c.lamp)
}
// The league stairs: a dark cave that the shields light up, each in its own colour.
function stairs(s,b){
 const lights=b.steps.map(t=>({x:t.x+t.w/2,y:t.y+t.shield*.5,r:t.w*.72,c:glow(LEAGUE_COLORS[t.league].a,0,.1,.24,.42,.62)}))
 carve(s,b,(x,y)=>{
  let best=0,ramp=lights[0].c
  for(const l of lights){const v=clamp(1-Math.hypot(x-l.x,(y-l.y)*1.05)/l.r);if(v>best){best=v;ramp=l.c}}
  const {seam,id}=stoneAt(x,y,17)
  return step(ramp,best*1.05+(seam<.07?-.1:(id-.5)*.12),x,y,.3)
 })
 icicles(s,b)
 for(let i=0,all=Object.values(JEWELS);i<b.w*b.h/420;i++){
  // Specks of ore that catch the light.
  const x=Math.round(b.x+hash(i,1,23)*b.w),y=Math.round(b.y+hash(i,2,23)*b.h),c=all[i%6]
  if(depth(b,x,y)>-6)continue
  s.dot(x,y,c.l)
  if(i%3===0)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])s.dot(x+dx,y+dy,c.d)
 }
 for(const [i,t] of b.steps.entries()){
  const c=JEWELS[t.league],x0=Math.round(t.x),x1=Math.round(t.x+t.w),y=Math.round(t.y+t.shield+3),low=t.floor>b.y+b.h-24?b.y+b.h:Math.round(t.floor)
  if(i%2===0||t.w>50)crystal(s,x0+7,y,Math.round(12+hash(i,1,3)*7),-.15,c)
  crystal(s,x1-6,y,Math.round(9+hash(i,2,3)*8),.2,c)
  s.fill((x,yy)=>{
   if(depth(b,x,yy)>0)return 0
   const d=yy-y,edge=x===x0||x===x1-1
   if(d===0||edge||yy===low-1)return INK
   if(d<3)return c.l
   if(d<5)return c.a
   if(d<6)return c.d
   const row=Math.floor((d-6)/9),mx=(x-x0+(row&1)*8)%16
   return (d-6)%9===8||mx===0?STONE[0]:(d-6)%9===0?STONE[3]:STONE[hash(Math.floor((x-x0+(row&1)*8)/16),row,i)>.6?2:1]
  },x0,y,x1,low)
 }
}
// The bottom of the world: a hall of honeycomb with a heap of gold.
function vault(s,b){
 const {x,w,h,floor,go}=b,mid=go.y+go.h/2,cx=x+w/2,top=X=>{
  const d=Math.abs(X-cx)/Math.max(110,w*.5)
  return floor-(d**1.6)*h*.4-Math.max(0,1-Math.abs(d-.62)/.3)**2*h*.1-(noise(X*.05,0,71)-.5)*9
 }
 const wax=glow('#ffb92b',0,.05,.12,.24,.42,.66,.86)
 carve(s,b,(X,Y,inside)=>{
  const row=Math.floor(Y/21),off=(row&1)*12,col=Math.floor((X+off)/24),mx=X+off-col*24,my=Y-row*21,slant=Math.floor(Math.abs(mx-12)/2)
  const cellRow=my<slant?row-1:row,cellCol=my<slant?Math.floor((X+(cellRow&1)*12)/24):col,me=hash(cellCol,cellRow,73)
  const seam=my===slant||my===slant+1||(mx===0||mx===23)&&my>=slant
  const light=clamp(1.08-Math.hypot((X-cx)*.62,(Y-mid)*1.1)/(h*.66))
  const v=light*(seam?1.12:.42+me*.42)+(seam?.06:0)-(inside<5?.12:0)
  return step(wax,v,X,Y,.25)
 })
 icicles(s,b)
 const roll=dice(74)
 s.fill((X,Y)=>{const t=top(X);return Y<t-1?0:Y<t?INK:GOLD[0]},x,floor-h*.6,x+w,s.h)
 // Coins from the back of the heap to the front, each over the ones behind it. Some stand on their edge.
 for(let Y=Math.floor(floor-h*.6);Y<s.h+3;Y+=3)for(let X=x-4+roll(5);X<x+w+4;X+=roll(6,9)){
  const at=Math.round(X),y=Y+Math.floor(roll(-1,2)),d=y-top(X)
  if(d<1)continue
  const v=clamp(.86-clamp(d/(h*.55))*.42-Math.abs(X-cx)/w*.34+(noise(X*.05,y*.11,76)-.5)*.5+roll(-.1,.1)),tone=n=>GOLD[Math.round(clamp(v+n)*5)]
  if(roll(1)<.12){s.oval(at,y,3,3,GOLD[0]);s.oval(at,y,2,2,tone(.05));s.box(at-1,y-1,1,2,tone(.4));s.box(at+1,y,1,2,tone(-.25));continue}
  s.box(at-3,y-1,8,4,GOLD[0]);s.box(at-2,y-1,6,1,tone(.12));s.box(at-3,y,7,1,tone(0));s.box(at-3,y+1,7,1,tone(-.22));s.box(at-1,y-1,2,1,tone(.36))
 }
 // The finds of a long climb.
 const leagues=Object.values(JEWELS)
 for(let i=0;i<Math.max(5,w/34);i++){
  const side=i%2?1:-1,X=Math.round(cx+side*w*(.2+.29*((i+.5)/Math.max(5,w/34)))+roll(-5,5)),Y=Math.round(top(X)+5)
  if(Math.abs(X-b.keep)<18||X+9>go.x&&X-9<go.x+go.w&&Y>go.y&&Y-18<go.y+go.h)continue
  if(i%5===1)s.stamp(RELICS.computer,BITS,X-8,Y-11,side<0)
  else if(i%5===3)trophyAt(s,X,Y)
  else{crystal(s,X-4,Y,Math.round(roll(8,13)),-.2,leagues[(i+2)%6]);crystal(s,X+3,Y,Math.round(roll(11,18)),.12,leagues[(i+4)%6])}
 }
 return top
}
const CUP=['kkkkkkkkkkkkkkkk','kykllyyyyyyookyk','kykllyyyyyyookyk','kykllyyyyyyookyk','kkkllyyyyyyookkk','..kllyyyyyyook..','...klyyyyyyok...','....klyyyook....','.....kkyykk.....','......kyok......','......kyok......','....kkyyookk....','...kllyyyyook...','...kkkkkkkkkk...']
const trophyAt=(s,x,y)=>s.stamp(CUP,BITS,x-8,y-12)

// A cable from the grass down to the treasure. path: [[x,y],...] with straight and slanted parts.
function cable(s,path){
 const run=(r,c)=>{for(let i=1;i<path.length;i++){
  const [ax,ay]=path[i-1],[bx,by]=path[i],n=Math.max(Math.abs(bx-ax),Math.abs(by-ay),1)
  for(let k=0;k<=n;k++)s.box(ax+(bx-ax)*k/n-r,ay+(by-ay)*k/n-r,r*2+1,r*2+1,c)
 }}
 run(2,INK);run(1,ink('#39437a'));run(0,ink('#5a68b4'))
}

// plan: {W,H, stone, deep: where those layers begin, digs: the caves, quiet: boxes to leave empty, path}. Gives the canvas and
// the places that may sparkle.
export function paintEarth(plan){
 const s=sheet(plan.W,plan.H)
 paintGrounds(s,plan)
 const roll=dice(21)
 for(let i=0;i<plan.W/26;i++)root(s,roll(plan.W),LIP+9,roll(12,Math.min(120,(plan.stone-LIP)*.55)),roll(1,i%4?2.4:4.5),roll(-.5,.5),roll)
 for(let x=0;x<plan.W;x++)if(hash(x,1,22)>.42){const h=2+hash(x,2,22)*8;for(let j=0;j<h;j++)s.dot(x+(j>4?hash(x,3,22)>.5?1:-1:0),LIP+1-j,TURF[1+Math.floor(hash(x,4,22)*3)])}
 bury(s,plan)
 const paint={stairs,home,vault}
 let gold // the treasure room comes last, and says how high its gold lies
 for(const [i,b] of plan.digs.entries())gold=paint[b.kind](s,b,i)
 const end=plan.path.at(-1)
 end[1]=Math.round(gold(end[0]))-11
 cable(s,plan.path)
 s.stamp(RELICS.computer,BITS,Math.max(1,end[0]-8),end[1]-1)
 const vaultAt=plan.digs.at(-1),spots=Array.from({length:Math.ceil(plan.W/30)},(_,i)=>{const x=Math.round(plan.W*hash(i,1,33));return [x,Math.round(gold(x)+hash(i,2,33)*vaultAt.h*.3)+2]})
 for(const t of plan.digs[0].steps)spots.push([Math.round(t.x+9),Math.round(t.y+t.shield-6)],[Math.round(t.x+t.w*.32),Math.round(t.y+4)])
 return {art:s.done(),spots}
}
