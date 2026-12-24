// The big title: letters drawn cell by cell, then given a bevel, a sunset face, depth and an outline.
import {clamp,ink,inks,sheet,step} from './home-paint.js'

const GLYPHS={
S:['..###########','.############','#############','####.........','####.........','############.','#############','.############','.........####','.........####','#############','############.','###########..'],
W:['####..####..####','####..####..####','####..####..####','####..####..####','####..####..####','####..####..####','####..####..####','####..####..####','####..####..####','################','################','.##############.','..#####..#####..'],
A:['..#########..','.###########.','#############','####.....####','####.....####','####.....####','#############','#############','#############','####.....####','####.....####','####.....####','####.....####'],
R:['###########..','############.','#############','####.....####','####.....####','#############','############.','###########..','####.####....','####..####...','####...####..','####....####.','####.....####'],
M:['..#####..#####..','.##############.','################','################','####..####..####','####..####..####','####..####..####','####..####..####','####..####..####','####..####..####','####..####..####','####..####..####','####..####..####'],
B:['###########..','############.','#############','####.....####','####.....####','############.','###########..','############.','####.....####','####.....####','#############','############.','###########..'],
L:['####.......','####.......','####.......','####.......','####.......','####.......','####.......','####.......','####.......','####.......','###########','###########','###########']
}
const CELL=2,TALL=13*CELL,DEEP=6,EDGE=3 // a cell is this many pixels, DEEP is how far the letters stand out
const LOOKS=[
 {face:inks('#ffffff','#fffef4','#fff4d8','#ffdcb0','#f7b48e'),top:ink('#ffffff'),low:ink('#d9808a'),side:inks('#a34b78','#7c3a72','#562f66')},
 {face:inks('#fff6b8','#ffe873','#ffda53','#ffbe3a','#f7962c'),top:ink('#fffbe0'),low:ink('#c85f24'),side:inks('#b0482c','#8a3237','#5e2640')}
]
const LINE=ink('#11162c')
function letter(ch,look){
 const rows=GLYPHS[ch],w=rows[0].length*CELL,s=sheet(w+EDGE*2,TALL+DEEP+EDGE*2),on=(x,y)=>rows[Math.floor(y/CELL)]?.[Math.floor(x/CELL)]==='#'
 const solid=(x,y)=>{for(let d=0;d<=DEEP;d++)if(on(x,y-d))return true;return false}
 s.fill((X,Y)=>{
  const x=X-EDGE,y=Y-EDGE
  if(on(x,y)){
   if(!on(x,y-1)||!on(x-1,y))return look.top
   if(!on(x,y+1)||!on(x+1,y))return look.low
   return step(look.face,y/(TALL-1),x,y,.7)
  }
  if(solid(x,y)){let d=1;while(!on(x,y-d))d++;return look.side[clamp(Math.floor((d-1)/2),0,2)]}
  for(let j=-EDGE;j<=EDGE;j++)for(let i=-EDGE;i<=EDGE;i++)if(i*i+j*j<=EDGE*EDGE+1&&solid(x+i,y+j))return LINE
  return 0
 })
 return {canvas:s.done(),w,on}
}
// words: one row on a wide screen, or two on a phone. The canvas is drawn in the valley's own pixels.
export function createTitle(canvas,calm){
 const g=canvas.getContext('2d'),ROOM=16
 let letters=[],w=0,h=0,shown=''
 function layout(stacked){
  if(shown===String(stacked))return
  shown=String(stacked);letters=[]
  let x=0,y=ROOM
  for(const [n,word] of ['SWARM','BRAWL'].entries()){
   if(n&&stacked){x=0;y+=TALL+DEEP+EDGE+2}
   const from=letters.length
   for(const ch of word){const l=letter(ch,LOOKS[n]);letters.push({...l,x,y,row:stacked?n:0});x+=l.w+CELL}
   if(!stacked)x+=n?0:CELL
   letters.slice(from).forEach(l=>{l.end=x})
  }
  w=Math.max(...letters.map(l=>l.x+l.w))+EDGE*2;h=y+TALL+DEEP+EDGE*2
  if(stacked)for(const l of letters)l.x+=Math.floor((w-EDGE*2-l.end+CELL)/2)
  canvas.width=w;canvas.height=h
  draw(calm()?null:0)
 }
 const FALL=300,GAP=70,LAND=letters=>FALL+letters*GAP
 // t: ms since the title appeared, or null for a still picture. hops: when the last hit was. gleam: how far the shine has moved.
 function draw(t,hop=1e9,gleam=-1){
  g.clearRect(0,0,w,h)
  letters.forEach((l,i)=>{
   let dy=0
   if(t!==null){
    const at=t-i*GAP
    if(at<0)return
    if(at<FALL)dy=-Math.round((1-(at/FALL)**2)*(l.y+TALL+DEEP))
    else if(at<FALL+190)dy=-Math.round(Math.sin((at-FALL)/190*Math.PI)*4)
    const since=hop-Math.abs(i-4.5)*26
    if(since>0&&since<240)dy-=Math.round(Math.sin(since/240*Math.PI)*5)
   }
   g.drawImage(l.canvas,l.x,l.y-EDGE+dy)
   if(gleam<0)return
   g.fillStyle='#ffffff'
   for(let y=0;y<TALL;y++){
    const x0=Math.round(gleam*(w+60)-30-y*.7-l.x+(l.row?-20:0))
    for(const [from,n] of [[0,9],[12,3]])for(let k=0;k<n;k++)if(l.on(x0+from+k,y))g.fillRect(l.x+EDGE+x0+from+k,l.y+y+dy,1,1)
   }
  })
 }
 const landed=LAND(10)+200
 let born=null,hit=-1e9,shine=0,busy=true
 return {
  layout,
  get size(){return {w,h,room:ROOM}},
  hop(now){hit=now},
  restart(){born=null;busy=true},
  // Draws only while something moves.
  frame(now){
   born??=now
   const t=now-born,hop=now-hit
   if(t>landed&&!shine)shine=now+500
   const gleam=shine&&now>shine?(now-shine)/900:-1
   if(gleam>1)shine=now+6500
   const moving=t<landed||hop<520||gleam>=0
   if(moving||busy)draw(t,hop,gleam<=1?gleam:-1)
   busy=moving
  },
  still(){draw(null)}
 }
}
