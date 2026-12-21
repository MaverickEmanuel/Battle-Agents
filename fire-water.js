// Echo beasts. Paths and sparks are deterministic so frames can be scrubbed.
const fox=[
'      1     1  ',
'      11   11  ',
'  2   1311131  ',
'  32  1333331  ',
'  432 13443111 ',
' 23421133335111',
' 3443333345551 ',
'  23334334411  ',
'   13311133331 ',
'  1341   1111  ',
'  11           ']
const shark=[
'     11           ',
'     141          ',
'1    134111111    ',
'1311123333444411  ',
' 13333333331533311',
'  123333444441111 ',
' 131245555515151  ',
'13  11124555511   ',
'1      131111     ',
'        11        ']
const palettes=[['#841044','#da2639','#ff6325','#ffb924','#fff667','#ffffea'],['#102d86','#184abc','#0384ed','#10cffa','#8cffff','#f2ffff']]
const clip=x=>Math.max(0,Math.min(1,x))
const random=n=>Math.sin(n*271.57)*.5+.5
export function cast(ctx,id,move,t,sx,sy){
 if(t<=0||t>=1)return
 const c=palettes[id], big=move===1,guard=move===2
 const {sin,cos,PI}=Math
 const alpha=ctx.globalAlpha*clip(t*20)*clip((1-t)*7)
 ctx.save()
 function px(x,y,w,h,k,a=1){
   ctx.globalAlpha=alpha*clip(a)
   ctx.fillStyle=c[k]
   ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))
 }
 function beast(x,y,s,flip=false){
   const icon=id?shark:fox
   icon.forEach((row,b)=>{
     for(let j=0;j<row.length;j++)if(row[j]!==' ')
       px(x+(flip?8-j:j-8)*s,y+(b-5)*s,s,s,+row[j])
   })
 }
 function ring(x,y,r,sy,a){
   for(let j=0;j<100;j++){
     const angle=PI*j/50+t*8
     if(j%25>21)continue
     const w=2+j%25*.13
     px(x+r*cos(angle),y+r*sy*sin(angle),w,w,3+j%3,a)
   }
 }
 // Charge particles are drawn into the launch point.
 if(guard&&t<.32)for(let i=0;i<56;i++){
   const u=(i/56+t*4)%1,r=52*(1-u),angle=i*13+t*3
   px(95+r*cos(angle),87+r*sin(angle),2+3*u,2+3*u,2+i%4,clip((.32-t)*8)*u)
 }
 if(guard){
   const r=48*clip(t*5)
   ring(92,87,r,1,.85)
   ring(92,87,r+6,1,.45)
   for(let i=0;i<3;i++){
     const a=t*6+i*PI*2/3
     for(let j=14;j>=0;j--){
       const b=a-j*.065
       px(92+r*sin(b),87+r*cos(b),8-j*.4,6,2+j%4,1-j/15)
     }
     beast(92+r*sin(a),87+r*cos(a),1.5,cos(a)<0)
   }
   for(let j=-13;j<=13;j++){
     const x=143-Math.abs(j)*1.2
     px(x,87+j*3,6,3,3)
     px(x+4,87+j*3,3,3,5)
     px(x-10,87+j*3,10,3,4,.25)
   }
 }else{
   const count=big?9:3
   for(let i=count-1;i>=0;i--){
     const delay=i?i*.012:0
     const u=(t-.11-delay)/(.51-delay*.5)
     if(u<0||u>1.14)continue
     function pos(v){
       const bend=i?(i%2?1:-1)*(big?20+i*4:24):-15
       return [sx+(308-sx)*v,sy+(87-sy)*v+sin(v*PI)*(bend+sin(v*10+i)*8)]
     }
     for(let j=26;j>0;j--){
       const v=Math.min(1,u)-j*.011
       if(v<0)continue
       const [x,y]=pos(v)
       const width=(i?6:13)*(1-j/28)
       const a=clip((1.14-u)*7)*(1-j/28)
       px(x,y-width,6,width*2,2,a)
       px(x,y-width*.5,5,width,4,a)
       px(x,y+(random(i+j)*2-1)*18-(id?0:j*.5),3,4,3+j%3,a)
     }
     if(u<1)beast(...pos(u),(i?1.35:big?3:2)*(.22+.78*clip(u*5)))
   }
   const u=(t-.6)/.4
   if(u>0){
     const scale=big?1:.67
     ring(308,87,scale*(8+84*Math.sqrt(u)),.82,1-u)
     for(let i=0;i<(big?78:34);i++){
       const a=i*2.4,r=scale*(24+random(i)*82)*(1-(1-u)**3)
       for(let j=0;j<4;j++){
         const d=r*(1-j*.075)
         const w=(8-j)*(1-u)+1
         px(308+cos(a)*d,87+sin(a)*d*.78+u*u*(id?40:-33),w,w,5-j,1-u)
       }
     }
     if(u<.54){
       for(let j=-24;j<=24;j++){
         const h=scale*60*(1-u*1.8)/(1+Math.abs(j)*.25)
         px(308+j*3,87-h,3,h*2,5,1-u*1.8)
       }
     }
   }
 }
 ctx.restore()
}
