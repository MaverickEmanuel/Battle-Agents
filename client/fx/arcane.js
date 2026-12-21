// Pixel familiars. The caller mirrors the canvas when the rival casts.
export function cast(ctx,id,move,t,sx,sy){
 if(t<=0||t>=1||id<4||id>6)return
 const ghost=id===4,rock=id===5,big=move===1,ward=move===2
 const pal=ghost?['#24164d','#572891','#ad67ff','#f7bcff','#75ffe4']:rock?['#311f33','#71403b','#b56a43','#ffbf63','#fff3af']:['#172969','#2066a9','#54c9ff','#b6f6ff','#ffffff']
 const {sin,cos,PI,round,max,min}=Math, tau=2*PI
 const clamp=x=>max(0,min(1,x)),u=clamp((t-.62)/.38)
 ctx.save()
 ctx.globalAlpha*=min(1,t*15,(1-t)*6)
 function b(x,y,w,h,c){ctx.fillStyle=pal[c];ctx.fillRect(round(x),round(y),max(1,round(w)),max(1,round(h)))}
 function line(x,y,X,Y,c,s=1){
  const n=Math.ceil(max(Math.abs(X-x),Math.abs(Y-y))/s)||1
  for(let i=0;i<=n;i++)b(x+(X-x)*i/n,y+(Y-y)*i/n,s,s,c)
 }
 function ring(x,y,r,f,c,spin,n=64){
  for(let i=0;i<n;i++){
   const a=spin+tau*i/n
   b(x+cos(a)*r,y+sin(a)*r*f,i%4?1:3,i%4?1:3,i%4?c:4)
  }
 }
 const patterns=ghost?['..00000..','.0223330.','022333320','022222220','004404400','004404400','012222210','.0111110.','.01.0.10.','0......0.']:rock?['.0000000.','023333320','032222220','022111120','004404400','010000010','012222210','.0111110.','..00000..']:['00.....00','030...030','033000330','023333320','004404400','014404410','.0234320.','..03330..','...040...']
 function familiar(x,y,s,phase){
  const flap=round(4*sin(phase))
  for(const d of [-1,1]){
   if(rock){
    b(x+(d===1?5:-9)*s,y+flap,4*s,5*s,0)
    b(x+(d===1?5:-8)*s,y+flap+s,3*s,2*s,2)
   }else if(!ghost){
    for(let j=0;j<5;j++)b(x+d*(4+j)*s,y+flap*s*j/4,s,(5-j)*s,4-j%3)
   }
  }
  patterns.forEach((row,k)=>{for(let j=0;j<9;j++)if(row[j]!=='.')b(x+(j-4)*s,y+(k-4)*s,s,s,+row[j])})
 }
 function shard(x,y,h){
  for(let j=0;j<h;j++){
   const w=round((rock?7:4)*(1-j/h)**(rock?.24:.9))
   b(x-w,y-j,w*2+1,1,1);b(x-w,y-j,w+1,1,2);b(x-w,y-j,1,1,4)
  }
 }
 if(ward){
  ring(92,114,44,.23,2,t*5)
  for(let j=0;j<7;j++){
   const a=j*tau/7+t*3
   if(ghost)familiar(92+42*cos(a),86+34*sin(a),1,a)
   else shard(128-1.2*(j-3)**2,124-j*6,(22+20*sin(j*.5))*clamp(t*5-j*.13))
  }
  ring(92,85,40,1,3,-t*3,42)
 }
 if(ward)return ctx.restore()
 if(t<.62){
  const p=clamp((t-.1)/.52)
  if(!ward){
   ring(sx,sy,(big?35:22)*sin(t*PI/.62),1,2,t*6)
   if(big)ring(sx,sy,28,.54,3,-t*6,24)
  }
  if(rock&&!ward)for(let j=0;j<10;j++){
   const q=clamp((p-j*.09)*5)
   shard(124+20*j,122,(big?53:26)*sin(PI*q))
  }
  const n=ward?1:big?9:3
  for(let j=n-1;j>=0;j--){
   const a=tau*j/n
   function pos(q){
    const swirl=a+q*(ghost?9:4)
    const r=sin(PI*q)*(big?38:17)
    return [sx+(308-sx)*q+cos(swirl)*r*.7,sy+(87-sy)*q+(j?sin(swirl)*r:0)-(rock?34:14)*sin(q*PI)]
   }
   const q=clamp(p-(j%3)*.09*sin(p*PI))
   for(let k=10;k>0;k--){
    const [x,y]=pos(clamp(q-k*.014))
    b(x,y,1+round((10-k)/3),2,k>6?1:3)
   }
   const [x,y]=pos(q)
   if(t>.08||!j)familiar(x,y,!j&&big?2:1,t*30+a)
  }
 }else{
  const r=(big?63:35)*Math.sqrt(u)+4
  ring(308,87,r,rock?.44:1,3,t*3)
  if(rock||id===6)for(let j=-4;j<=4;j++)shard(308+j*11,123,(big?87:42)*(1-.13*Math.abs(j))*sin(PI*Math.sqrt(u)))
  if(ghost)for(let j=0;j<(big?10:5);j++){
   const a=j*tau/(big?10:5)+u*2
   familiar(308+cos(a)*r,87+sin(a)*r-u*20,1,a)
  }
  for(let j=0;j<(big?36:16);j++){
   const a=j*2.4,d=r*(.6+j%5*.22),x=308+d*cos(a),y=87+d*sin(a)+(rock?29*u*u:0)
   if(rock)b(x,y,j%5+2,j%4+2,j%3+1)
   else line(x,y,x+cos(a)*8,y+sin(a)*8,j%3+2,2)
  }
  if(u<.28)for(let j=0;j<8;j++){
   const a=j*PI/4,l=(1-u/.28)*(j%2?19:40)
   line(308,87,308+cos(a)*l,87+sin(a)*l,4,3)
  }
 }
 ctx.restore()
}
