// Draws a stage into plain memory, so tests and tools can do it without a browser. Colours are written like 'ffda53'.
// y runs from -50 to 149. The 50 rows above 0 only show on phones, where the scene is taller.
export const W=400,H=200,SKY=50
const known=new Map()
export function color(hex){
 let v=known.get(hex)
 if(v===undefined){
  const n=parseInt(hex,16)
  known.set(hex,v=(255<<24|(n&255)<<16|n&0xff00|n>>16)>>>0)
 }
 return v
}
// The same number from 0 to 1 for the same i and k, every time. Use it to give each raindrop its own place and speed.
export function noise(i,k=0){
 let h=Math.imul(i+1,374761393)+Math.imul(k+1,668265263)
 h=Math.imul(h^h>>>13,1274126177)
 return ((h^h>>>16)>>>0)/4294967296
}
const GRID=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
// Whether a dithered pixel is on, for an amount from 0 to 1.
export const speck=(x,y,amount)=>amount>(GRID[(y&3)*4+(x&3)]+.5)/16

export function createPen(){
 const pixels=new Uint32Array(W*H)
 const put=(x,y,v)=>{x|=0;y=(y|0)+SKY;if(x>=0&&x<W&&y>=0&&y<H)pixels[y*W+x]=v}
 const at=(x,y)=>pixels[((y|0)+SKY)*W+(x|0)]
 function mixIn(x,y,v,a){
  x|=0;y=(y|0)+SKY
  if(x<0||x>=W||y<0||y>=H)return
  const i=y*W+x,o=pixels[i],m=s=>{const b=o>>>s&255;return Math.round(b+((v>>>s&255)-b)*a)<<s}
  pixels[i]=(255<<24|m(16)|m(8)|m(0))>>>0
 }
 function box(x,y,w,h,c){
  const v=color(c),x0=Math.max(0,Math.round(x)),x1=Math.min(W,Math.round(x)+Math.round(w))
  const y0=Math.max(0,Math.round(y)+SKY),y1=Math.min(H,Math.round(y)+Math.round(h)+SKY)
  if(x1>x0)for(let j=y0;j<y1;j++)pixels.fill(v,j*W+x0,j*W+x1)
 }
 const dot=(x,y,c)=>put(Math.round(x),Math.round(y),color(c))
 function oval(x,y,a,b,c){
  for(let j=-b;j<=b;j++){const r=Math.round(a*Math.sqrt(1-(j/(b+.3))**2));box(x-r,y+j,2*r+1,1,c)}
 }
 // Scanlines keep every edge on the pixel grid.
 function poly(c,...points){
  let from=149,to=-SKY
  for(let i=1;i<points.length;i+=2){from=Math.min(from,points[i]);to=Math.max(to,points[i])}
  for(let y=Math.max(-SKY,Math.floor(from));y<=Math.min(149,to);y++){
   const cuts=[]
   for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
    const a=points[i+1],b=points[j+1]
    if(a>y!==b>y)cuts.push(Math.round(points[i]+(points[j]-points[i])*(y-a)/(b-a)))
   }
   cuts.sort((a,b)=>a-b)
   for(let i=0;i<cuts.length;i+=2)box(cuts[i],y,cuts[i+1]-cuts[i],1,c)
  }
 }
 function line(x0,y0,x1,y1,c,thick=1){
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))))
  for(let i=0;i<=n;i++)box(x0+(x1-x0)*i/n-(thick-1)/2,y0+(y1-y0)*i/n-(thick-1)/2,thick,thick,c)
 }
 // A sky or a wall from top to bottom, in dithered steps.
 function fade(y0,y1,colors){
  const v=colors.map(color)
  for(let y=y0;y<y1;y++){
   const t=(y-y0)/(y1-y0)*(v.length-1),i=Math.min(v.length-2,Math.floor(t))
   for(let x=0;x<W;x++)put(x,y,speck(x,y,(t-i-.5)*2.2+.5)?v[i+1]:v[i])
  }
 }
 // amount: 0 to 1, or a function of x and y.
 function dither(x,y,w,h,c,amount){
  const v=color(c),many=typeof amount==='function'?amount:()=>amount
  for(let j=Math.round(y);j<Math.round(y)+h;j++)for(let i=Math.round(x);i<Math.round(x)+w;i++)if(speck(i,j,many(i,j)))put(i,j,v)
 }
 function tint(x,y,w,h,c,a){
  const v=color(c)
  for(let j=Math.round(y);j<Math.round(y)+h;j++)for(let i=Math.round(x);i<Math.round(x)+w;i++)mixIn(i,j,v,a)
 }
 // Light around a lamp, in a few flat steps like the rest of the picture.
 function glow(x,y,rx,ry,c,a,steps=4){
  const v=color(c)
  for(let j=-Math.ceil(ry);j<=ry;j++)for(let i=-Math.ceil(rx);i<=rx;i++){
   const d=Math.hypot(i/rx,j/ry)
   if(d<1)mixIn(Math.round(x)+i,Math.round(y)+j,v,a*Math.ceil((1-d)*steps)/steps)
  }
 }
 // A small drawing in rows of letters. colors gives each letter its colour, and any other letter is see-through.
 function art(rows,colors,x,y,{flip=false,size=1}={}){
  rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){const c=colors[row[i]];if(c)box(x+(flip?row.length-1-i:i)*size,y+j*size,size,size,c)}})
 }
 // Where a fighter stands: a disc at the place both fighters need. x is 92 or 308.
 function ring(x,{top,light=top,rim,side,dark}){
  oval(x,131,64,13,dark);oval(x,128,61,12,side);oval(x,124,61,13,rim);oval(x,121,60,12,light);oval(x,121,56,10,top)
 }
 return {pixels,put,at,box,dot,oval,poly,line,fade,dither,tint,glow,art,ring,copy:from=>pixels.set(from.pixels)}
}
