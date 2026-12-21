// Compress the spine while keeping both feet planted, then hinge the lower jaw.
export function pose({i,phase,move,grid,box,layer,shape}) {
  if (!phase || ![0,1,7].includes(i)) return
  const guard=move===2, heavy=move===1
  const pick=(...values)=>values[phase-1]
  const lean=guard?pick(-1,-2,-4,-3,-1,-3):heavy?pick(-2,-4,2,-1,0,-5):pick(-1,-2,2,3,1,-3)
  const lift=guard?pick(1,2,4,3,1,3):heavy?pick(1,-1,-2,-1,1,-3):pick(0,0,-2,0,1,-1)
  const old=new Map(grid)
  grid.clear()
  if(i===7){
    const x=guard?2:pick(-2,-4,-8,-4,0,-5)
    const y=guard?9:pick(5,0,8,15,11,-3)
    layer(2,[18,27,x+9,y+10,x,y+14,x+3,y+6,x,y,x+12,y+3,20,22].join(' '))
    shape(4,[x+2,y+2,x+10,y+4,15,22,x+9,y+8,x+2,y+12,x+6,y+6].join(' '))
    shape(5,[x+2,y+2,x+10,y+4,x+7,y+5].join(' '))
  }
  for(let y=-6;y<=39;y++){
    const weight=Math.min(1,Math.max(0,(35-y)/(15-lift)))
    const row=y-Math.round(lift*weight)
    const dx=Math.round(lean*weight)
    for(let x=0;x<=39;x++){
      const c=old.get(x+40+120*(row+24))
      if(c===undefined)continue
      box(c,x+dx,y)
    }
  }
  if(i===0){
    // Keep the haunch rounded when the spine bends and plant the rear paw.
    const hip=9+Math.round(lean*.35)
    shape(3,[hip,32,hip+2,29,hip+7,29,hip+8,33,hip+5,35,hip+1,35].join(' '))
    box(4,hip+2,31,4,2)
    box(6,9,36,8,2)
    box(0,9,38,8)
    box(0,8,37)
    box(0,17,37)
    box(1,14,37)
  }
  if(guard){
    // Fold a paw in front of the cheek and brace a convex guard.
    const x=pick(30,29,29,29,30,29),y=pick(16,15,13,14,16,14)
    layer(3,[18,30,22,27,x,y+5,x+4,y+10,24,34,19,34].join(' '))
    layer(1,[x-3,y+1,x+4,y-3,x+9,y,x+11,y+8,x+9,y+16,x+4,y+20,x-2,y+16].join(' '))
    layer(3,[x-1,y+2,x+4,y-1,x+8,y+1,x+9,y+9,x+7,y+15,x+4,y+18,x,y+14].join(' '))
    shape(4,[x,y+2,x+4,y,x+7,y+2,x+2,y+14].join(' '))
    shape(6,[x+4,y+3,x+8,y+9,x+4,y+14,x+1,y+9].join(' '))
    box(2,x+4,y+7,1,4)
    return
  }
  const x=lean,y=lift
  const poly=(c,...p)=>layer(c,p.map((v,j)=>v+(j%2?y:x)).join(' '))
  const pixel=(c,a,b,w,h)=>box(c,x+a,y+b,w,h)
  if(phase===1||phase===5)return
  const gap=pick(1,2,heavy?7:5,4,1,3)
  const floor=22+gap
  // Taper the throat to a single pivot, keeping the upper muzzle fixed.
  for(let a=30;a<=40;a++)for(let b=22;b<(i===0?26:29);b++)
    grid.delete(a+x+40+120*(b+y+24))
  poly(6,27,22,33,20,38,20,38,22,32,23,37,floor,36,floor+2,33,floor+2,28,25)
  pixel(6,26,22,4,3)
  pixel(0,28,25,2)
  pixel(0,30,22,9)
  if(i===1)pixel(0,34,20)
  if(i===0)pixel(0,36,20,3,2)
  if(i===7)pixel(0,34,20,2)
  for(let j=0;j<gap;j++){
    const a=30+Math.round(j*4/gap)
    pixel(0,a,22+j,8-(a-30))
    if(j>0)pixel(j>=gap-2?8:1,a+1,22+j,37-a)
  }
  pixel(0,33,floor,5)
  if(gap>1)pixel(7,32,22,2)
  if(gap>3){pixel(7,33,23);pixel(7,35,floor-1)}
  if(phase===3||phase===4){
    pixel(i===1?9:5,36,23,3,gap-2)
    pixel(7,37,24,3)
  }
  if(phase===2||phase===6||phase===3){
    pixel(0,21,13,3)
    pixel(0,24,14,3)
    pixel(0,26,15,2)
  }
  if(i===7||i===1){
    const a=pick(19,17,24,25,22,16),b=pick(28,27,29,30,30,26)
    layer(3,[18,30,a,b-2,a+5,b-2,a+6,b+2,a+3,b+4,19,34,17,33].join(' '))
    box(5,a+1,b,4,2)
    box(6,a+4,b+1,2)
  }
}
