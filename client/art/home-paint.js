// Pixel painting for the landing page: flat colours, ordered dithering and seeded noise on small canvases.
const GRID=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(n=>(n+.5)/16)
export const grain=(x,y)=>GRID[(y&3)*4+(x&3)]
export const clamp=(n,a=0,b=1)=>n<a?a:n>b?b:n
// '#rrggbb' as the number that a pixel of a canvas holds.
export const ink=hex=>{const n=parseInt(hex.slice(1),16);return (255<<24|(n&255)<<16|(n&0xff00)|n>>16)>>>0}
export const inks=(...list)=>list.map(ink)
// A step on a ramp of colours. Steps are flat, and only the last part of each one mixes with the next.
export function step(ramp,v,x,y,soft=.38){
 const t=clamp(v)*(ramp.length-1),i=Math.floor(t),f=t-i
 return ramp[f>1-soft&&(f-1+soft)/soft>grain(x,y)?i+1:i]
}
// The same picture for every visitor, so nothing here is random.
export const hash=(x,y=0,seed=0)=>{
 let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(seed|0,1274126177)
 h=Math.imul(h^h>>>13,1103515245)
 return ((h^h>>>16)>>>0)/4294967296
}
const ease=t=>t*t*(3-2*t)
export function noise(x,y=0,seed=0){
 const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),v=ease(y-j)
 const a=hash(i,j,seed),b=hash(i+1,j,seed),c=hash(i,j+1,seed),d=hash(i+1,j+1,seed)
 return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v
}
export function dice(seed){
 let n=0
 return (a=1,b)=>{const r=hash(++n,seed,91);return b===undefined?r*a:a+r*(b-a)}
}
export function sheet(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w=Math.max(1,Math.ceil(w));canvas.height=h=Math.max(1,Math.ceil(h))
 const g=canvas.getContext('2d'),data=g.createImageData(w,h),px=new Uint32Array(data.data.buffer)
 const s={w,h,canvas,
  dot(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<w&&y<h)px[y*w+x]=c},
  at(x,y){return x>=0&&y>=0&&x<w&&y<h?px[y*w+x]:0},
  box(x,y,a,b,c){
   x=Math.round(x);y=Math.round(y)
   const r=Math.min(w,x+Math.round(a)),e=Math.min(h,y+Math.round(b))
   for(let j=Math.max(0,y);j<e;j++)px.fill(c,j*w+Math.max(0,x),Math.max(j*w+Math.max(0,x),j*w+r))
  },
  // Every pixel through one function: (x,y) => colour, or 0 to leave it.
  fill(fn,x0=0,y0=0,x1=w,y1=h){
   for(let y=Math.max(0,Math.floor(y0));y<Math.min(h,y1);y++)for(let x=Math.max(0,Math.floor(x0));x<Math.min(w,x1);x++){const c=fn(x,y);if(c)px[y*w+x]=c}
  },
  oval(x,y,a,b,c){
   for(let j=-Math.floor(b);j<=b;j++){const r=Math.round(a*Math.sqrt(1-(j/(b+.3))**2));s.box(x-r,y+j,2*r+1,1,typeof c==='function'?c(j/b):c)}
  },
  // Rows of letters, each letter a colour of the palette.
  stamp(rows,colors,x,y,flip=false){
   rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.')s.dot(x+(flip?row.length-1-i:i),y+j,colors[row[i]])})
  },
  done(){g.putImageData(data,0,0);return canvas}
 }
 return s
}
// Overlapping round puffs, each lit from (lx,ly): clouds and leaves.
export function puffs(s,list,ramp,lx,ly,{rough=0,seed=1,flat=1e9}={}){
 for(const [cx,cy,r,lift=0] of list)for(let y=Math.floor(cy-r);y<=Math.min(cy+r,flat);y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){
  const dx=(x-cx)/r,dy=(y-cy)/r,edge=rough?1-hash(x>>1,y>>1,seed)*rough:1
  if(dx*dx+dy*dy>edge)continue
  s.dot(x,y,step(ramp,.46+(dx*lx+dy*ly)*.42+lift+(rough?(hash(x>>1,y,seed+3)-.5)*.2:0),x,y,.35))
 }
}
