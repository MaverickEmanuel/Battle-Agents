// Draws the stages as pictures, with two fighters on them: node tools/draw-stages.js <folder> [stage ...] [--at=0,1500,3000]
// Also prints how long a frame takes. Look at every stage you change, at more than one moment.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {crc32,deflateSync,inflateSync} from 'node:zlib'
import {STAGES} from '../client/art/stages/index.js'
import {createPen,H,SKY,W} from '../client/art/stages/pen.js'

const SIZE=3,SPRITE=4
function png(w,h,rgba){
 const rows=Buffer.alloc((w*4+1)*h)
 for(let y=0;y<h;y++)rgba.copy(rows,y*(w*4+1)+1,y*w*4,(y+1)*w*4)
 const chunk=(type,data)=>{const b=Buffer.alloc(12+data.length);b.writeUInt32BE(data.length);b.write(type,4,'latin1');data.copy(b,8);b.writeUInt32BE(crc32(b.subarray(4,8+data.length)),8+data.length);return b}
 const head=Buffer.alloc(13);head.writeUInt32BE(w);head.writeUInt32BE(h,4);head.set([8,6,0,0,0],8)
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',deflateSync(rows)),chunk('IEND',Buffer.alloc(0))])
}
// Reads the first 40x40 frame of a fighter's strip.
function sprite(path){
 const b=readFileSync(path),w=b.readUInt32BE(16),h=b.readUInt32BE(20),depth=b[24],kind=b[25],n={2:3,3:1,6:4}[kind]
 if(depth!==8||!n||b[28])throw Error('Cannot read '+path)
 const data=[];let plte,trns
 for(let i=8;i<b.length;i+=12+b.readUInt32BE(i)){const type=b.toString('latin1',i+4,i+8),part=b.subarray(i+8,i+8+b.readUInt32BE(i));if(type==='IDAT')data.push(part);if(type==='PLTE')plte=part;if(type==='tRNS')trns=part}
 const raw=inflateSync(Buffer.concat(data)),line=w*n,px=Buffer.alloc(line*h)
 for(let y=0;y<h;y++){
  const f=raw[y*(line+1)]
  for(let x=0;x<line;x++){
   const a=x>=n?px[y*line+x-n]:0,u=y?px[(y-1)*line+x]:0,c=x>=n&&y?px[(y-1)*line+x-n]:0,q=a+u-c,[da,du,dc]=[a,u,c].map(v=>Math.abs(q-v))
   px[y*line+x]=raw[y*(line+1)+1+x]+[0,a,u,a+u>>1,da<=du&&da<=dc?a:du<=dc?u:c][f]
  }
 }
 return (x,y)=>{const i=(y*w+x)*n;return kind===3?[plte[px[i]*3],plte[px[i]*3+1],plte[px[i]*3+2],trns?.[px[i]]??255]:[px[i],px[i+1],px[i+2],n===4?px[i+3]:255]}
}
const art=join(import.meta.dirname,'..','assets','sprites')
const FIGHTERS=[['clawd/barista',0],['codex/tracer',1]].map(([name,side])=>[sprite(join(art,name+'.idle.png')),side])
// The way it is on a wide screen: 150 rows, and fighters in slightly larger pixels.
export function picture(pen,{tall=false,fighters=true}={}){
 const rows=tall?H:H-SKY,w=W*SIZE,h=rows*SIZE,out=Buffer.alloc(w*h*4),from=Buffer.from(pen.pixels.buffer)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)from.copy(out,(y*w+x)*4,(((y/SIZE|0)+H-rows)*W+(x/SIZE|0))*4,(((y/SIZE|0)+H-rows)*W+(x/SIZE|0))*4+4)
 if(fighters)for(const [at,side] of FIGHTERS)for(const [dx,dy,s] of [[-80,-10,2],[-38,-15,2],[0,0,SPRITE]]){
  const left=92*SIZE-20*SPRITE+dx*s,x0=side?w-left-40*s:left,y0=(rows-25.5)*SIZE+(dy-40)*s
  for(let y=0;y<40*s;y++)for(let x=0;x<40*s;x++){
   const [r,g,b,a]=at(side?39-(x/s|0):x/s|0,y/s|0),X=Math.round(x0+x),Y=Math.round(y0+y)
   if(a>127&&X>=0&&X<w&&Y>=0&&Y<h)out.set([r,g,b,255],(Y*w+X)*4)
  }
 }
 return png(w,h,out)
}
if(import.meta.main){
 const args=process.argv.slice(2),flags=args.filter(a=>a.startsWith('--')),[folder,...ids]=args.filter(a=>!a.startsWith('--'))
 if(!folder){console.error('node tools/draw-stages.js <folder> [stage ...] [--at=0,1500,3000]');process.exit(1)}
 const times=(flags.find(f=>f.startsWith('--at='))?.slice(5)??'1000').split(',').map(Number)
 mkdirSync(folder,{recursive:true})
 for(const id of ids.length?ids:Object.keys(STAGES)){
  const {default:stage}=await STAGES[id].load(),base=createPen(),pen=createPen()
  const began=performance.now();stage.still(base);const still=performance.now()-began
  let live=0
  for(let i=0;i<300;i++){pen.copy(base);const from=performance.now();stage.live(pen,i*67);live+=performance.now()-from}
  for(const t of times){pen.copy(base);stage.live(pen,t);writeFileSync(join(folder,id+'-'+t+'.png'),picture(pen,{tall:flags.includes('--tall'),fighters:!flags.includes('--empty')}))}
  console.log(id.padEnd(10)+' still '+still.toFixed(1)+' ms, a frame '+(live/300).toFixed(2)+' ms')
 }
}
