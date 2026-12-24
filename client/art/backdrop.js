// The honeycomb behind every page: one small tile, drawn once and repeated by the stylesheet.
const W=16,H=28,ACROSS=5,DOWN=3 // one tile holds this many cells, so the lit ones don't line up
const LIT=[[1,0],[4,1],[2,2],[0,3],[3,4],[1,5]] // [column, row] of the lighter cells
export function hive({line,lit}){
 const c=document.createElement('canvas'),g=c.getContext('2d'),w=W*ACROSS,h=H*DOWN
 c.width=w;c.height=h
 const dot=(x,y,color)=>{g.fillStyle=color;g.fillRect((x+w)%w,(y+h)%h,1,1)}
 // How far the slanted top and bottom of a cell reach in at each column.
 const slope=x=>Math.floor(Math.abs(x-W/2+.5)/2)
 for(const [col,row] of LIT)for(let x=1;x<W;x++)for(let y=slope(x)+1;y<18-slope(x);y++)dot(col*W+x+(row%2)*W/2,row*H/2+y,lit)
 for(let row=0;row<DOWN*2;row++)for(let col=0;col<ACROSS;col++){
  const x0=col*W+(row%2)*W/2,y0=row*H/2
  for(let x=0;x<W;x++)dot(x0+x,y0+slope(x),line)
  for(let y=4;y<14;y++)dot(x0,y0+y,line)
 }
 return c.toDataURL()
}
export function hangBackdrop(root=document.documentElement){
 const css=getComputedStyle(root),color=name=>css.getPropertyValue(name).trim()
 root.style.setProperty('--hive','url('+hive({line:color('--hive-line'),lit:color('--hive-lit')})+')')
}
