// The far limb passes behind the head. The near shoulder braces the cast.
export function pose({i,phase,move,grid,box,layer,shape}){
 if(!phase||![2,4,5].includes(i))return
 const P=(...v)=>v[[1,2,6,3,4,5].indexOf(phase)]
 const guard=move===2,heavy=move===1
 const poly=(c,...p)=>layer(c,p.join(' '))
 const fill=(c,...p)=>shape(c,p.join(' '))
 const key=(x,y)=>x+40+(y+24)*120
 const saved=[...grid]
 const ghost=i===4,rock=i===5
 const lean=guard?P(-1,-2,-2,-1,0,0):P(-1,-2,-1,2,2,1)
 const lift=ghost?P(1,-1,-3,-1,1,1):P(1,2,1,0,1,1)
 grid.clear()
 function body(){
  for(const [k,c] of saved){
   const x=k%120-40,y=Math.floor(k/120)-24
   if(ghost&&x<=14&&y>=16&&y<27&&x<y-8)continue
   if(rock&&x>=34&&y>=20&&y<=31)continue
   if(rock&&x<=16&&y>=20&&y<=32)continue
   const f=ghost?1:Math.max(0,Math.min(1,(33-y)/10))
   grid.set(key(x+Math.round(f*lean),y+Math.round(f*lift)),c)
  }
 }
 if(i===2){
  const x=guard?P(33,36,39,40,39,34):P(30,heavy?38:34,40,40,heavy?37:39,34)
  const y=guard?P(27,24,22,20,23,26):P(29,heavy?22:26,heavy?15:22,25,heavy?33:29,31)
  poly(2,21,27,28,25,x-2,y-2,x+1,y+1,x-2,y+3,28,32,22,32)
  body()
  // Leaf-shaped paw with curled cream toes.
  poly(3,x-5,y,x-3,y-3,x+1,y-3,x+2,y,x+1,y+2,x-4,y+2)
  box(6,x-1,y-2,2,4);box(1,x,y)
  box(5,x-3,y-2,2)
  if(!guard&&phase===3)box(6,42,y-1,2)
  if(heavy&&[2,6].includes(phase)){
   const h=y-8
   poly(4,x-3,h,x+1,h-4,x+4,h-4,x+3,h+2,x,h+4,x-3,h+2)
   fill(5,x-2,h,x+3,h-3,x,h+3)
   box(7,x-1,h,2,2)
   box(6,x+5,h-1,3);box(6,x+6,h-2,1,3)
  }
  // Compress the near foreleg on the windup, straighten to push off.
  const k=P(18,17,18,21,21,20)
  poly(3,k-3,29,k,27,k+3,29,24,35,20,36,k-3,31)
  box(4,k-2,29,3,2)
  return
 }
 if(ghost){
  const x=guard?P(35,37,38,38,38,36):P(36,heavy?40:37,38,43,heavy?39:42,38)
  const y=guard?P(24,21,17,15,17,21):P(24,heavy?13:17,heavy?6:13,19,heavy?29:23,25)
  const hand=(x,y,d)=>{
   poly(2,x-4*d,y+4,x-4*d,y-2,x-2*d,y,x,y-4,x+d,y-1,x+4*d,y-3,x+3*d,y+2,x+d,y+4)
   fill(4,x-3*d,y+1,x,y-2,x+d,y,x+3*d,y-1,x+d,y+2,x-d,y+3)
   box(9,x-1,y,2,2)
  }
  poly(2,27,22,x-2,y-2,x+1,y+3,32,28)
  body()
  poly(2,10+lean,17+lift,17+lean,25+lift,19,31,10,31,7,25)
  fill(3,12+lean,21+lift,17+lean,26+lift,18,30,9,28)
  const a=P(8,6,5,heavy?7:12,heavy?5:14,10),b=P(20,16,heavy?8:15,21,24,23)
  poly(3,13,29,a-3,b+1,a+2,b-1,16,26)
  hand(a,b,-1);hand(x,y,1)
  if(heavy&&[2,6].includes(phase)){
   const h=y-10
   poly(9,x-4,h,x,h-6,x+4,h,x,h+6)
   fill(1,x-3,h,x,h-4,x+3,h,x,h+4)
   box(7,x-1,h-1,2,3)
   box(5,x-7,h,2);box(5,x+5,h,2)
  }
  return
 }
 // Crag's blocks rotate at the shoulder, without telescoping the forearm.
 const x=guard?P(33,35,36,37,37,35):P(33,34,40,43,42,36)
 const y=guard?P(25,22,21,20,21,23):P(26,23,heavy?13:19,24,28,28)
 poly(1,25,19,x,y-4,x+1,y+4,27,32)
 poly(2,10,22,20,20,22,30,14,33,9,28)
 body()
 poly(2,10,22,17,23,19,31,15,34,9,31)
 const fist=(x,y,r)=>{
  poly(3,x-r,y-2,x-2,y-r,x+r-2,y-r,x+r,y-2,x+r,y+r-2,x+2,y+r,x-r+1,y+r-1)
  fill(5,x-r+1,y-2,x-2,y-r+1,x+r-2,y-r+1,x+1,y-1)
  fill(1,x-r+1,y,x+1,y,x+r-1,y-2,x+r-1,y+2,x+1,y+r-1,x-r+2,y+r-2)
  for(const n of [-2,1])box(3,x+n,y+1,1,r-2)
 }
 fist(P(10,11,10,7,9,10),P(27,27,25,25,28,28),7)
 fist(x,y,heavy&&phase===3?6:5)
}
