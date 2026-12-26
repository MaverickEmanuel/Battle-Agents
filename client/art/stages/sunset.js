// Sunset Drive: an endless neon road into a striped sun.
import {noise} from './pen.js'

const ROAD=82
const palm=(p,x,y,h,lean,c,edge)=>{
 for(let i=0;i<h;i++){const bend=lean*(i/h)**2;p.box(x+bend-1,y-i,3,1,c);p.box(x+bend+1,y-i,1,1,i%5?edge:c)}
 const tx=x+lean,ty=y-h
 for(const [dx,dy,sag] of [[-26,-2,13],[-20,-11,10],[-7,-15,7],[9,-15,7],[21,-10,10],[27,-1,13]]){
  for(let i=0;i<=22;i++){
   const t=i/22,px=tx+dx*t,py=ty+dy*Math.sin(t*1.9)+sag*t*t
   p.box(px-1,py,2,3-Math.floor(t*2),c)
   if(i%2)p.box(px,py+1,1,Math.round(5*(1-t))+2,c)
   if(i%4===0)p.dot(px,py-1,edge)
  }
 }
}
export default {
 id:'sunset',name:'Sunset Drive',
 still(p){
  p.fade(-50,ROAD,['120636','1d0a4e','3a1070','6d1b86','b62c8a','f2537c','ff9a6b'])
  for(let i=0;i<110;i++)p.dot(noise(i)*400,-50+noise(i,1)*85,i%9?'8d6fd0':'ffffff')
  for(let j=-44;j<=44;j++){
   const y=52+j,w=Math.round(44*Math.sqrt(1-(j/44.3)**2))
   if(j>-20&&(j+20)%8<1+Math.floor((j+20)/11))continue
   p.box(200-w,y,2*w+1,1,j<-22?'fff27a':j<-6?'ffd84f':j<10?'ffa84a':j<26?'ff6f61':'f7418f')
  }
  const ridge=(base,tall,step,seed,body,lit,edge)=>{
   for(let n=-1;n<400/step+1;n++){
    const x=n*step+noise(n+9,seed)*step*.4,h=tall*(.55+.45*noise(n+9,seed+1))*Math.min(1,.25+Math.abs(x+step/2-200)/190)
    p.poly(body,x-step*.35,base,x+step*.5,base-h,x+step*1.35,base)
    p.poly(lit,x+step*.5,base-h,x+step*.62,base-h*.45,x+step*.5,base,x+step*1.35,base)
    p.line(x-step*.35,base,x+step*.5,base-h,edge);p.line(x+step*.5,base-h,x+step*1.35,base,edge)
    p.line(x+step*.5,base-h,x+step*.62,base-h*.45,edge);p.line(x+step*.62,base-h*.45,x+step*.5,base,edge)
   }
  }
  ridge(ROAD,46,46,3,'2a0d5c','3b1475','7a3fd0')
  ridge(ROAD,27,31,7,'1a0843','260d59','38c6e8')
  p.fade(ROAD,150,['3d0f78','270a58','190640'])
  p.box(0,ROAD,400,1,'ffe3f4')
  for(const side of [0,1]){
   const X=x=>side?399-x:x
   palm(p,X(14),100,74,side?-9:9,'0f0530','ff4fa3')
   palm(p,X(52),92,47,side?5:-5,'150a3c','a83aa8')
  }
 },
 live(p,t){
  const run=t/900%1
  for(let i=0;i<13;i++){
   const d=(i+run)/13,y=ROAD+2+66*d**2.6
   p.box(0,y,400,d>.75?2:1,d>.45?'ff5fc4':'c13aa8')
  }
  for(let i=-24;i<=24;i++)if(i){
   p.line(200+i*9,ROAD+1,200+i*15,ROAD+16,'6a4fd0')
   p.line(200+i*15,ROAD+16,200+i*42,150,Math.abs(i)<9?'5fe8ff':'3f8fd8')
  }
  for(let i=0;i<9;i++)if(Math.sin(t/500+i*2.4)>.72){const x=noise(i*9)*400,y=-46+noise(i*9,1)*70;p.box(x-1,y,3,1,'ffffff');p.box(x,y-1,1,3,'ffffff')}
  const s=t%7000/900
  if(s<1)for(let i=0;i<18;i++)p.dot(330-s*150+i,-30+s*52-i*.35,i<5?'ffffff':'c79bff')
  for(const x of [92,308]){
   p.ring(x,{top:'44207f',light:'ff7ad0',rim:'c42a9b',side:'5a1a86',dark:'12042e'})
   p.oval(x,121,40,7,'522a93');p.oval(x,121,36,6,'44207f')
   const beat=Math.floor(t/140)%16
   for(let k=0;k<16;k++){const a=k*Math.PI/8;p.box(x+Math.round(59*Math.cos(a))-1,127+Math.round(11*Math.sin(a)),3,2,(k+16-beat)%8<2?'fff27a':'7af4ff')}
  }
 }
}
