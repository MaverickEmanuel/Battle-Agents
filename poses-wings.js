// The far wing passes behind the torso. Each wrist folds independently
// of the shoulder, with the outer flight feathers lagging the downstroke.
export function pose({i,phase,move,grid,box,layer,shape}) {
  const bat=i===3, guard=move===2, heavy=move===1
  const frame=(...keys)=>keys[phase-1]
  const dx=guard?frame(-1,-2,-2,-3,-1,-2):frame(-1,-3,4,6,1,-4)
  const dy=guard?frame(0,0,0,0,0,0):frame(0,-1,-3,-7,-3,-2)
  const body=new Map(grid)
  grid.clear()
  function wing(side) {
    const far=side>0
    const shoulder=far?31:bat?17:14
    const lift=guard?frame(15,-5,-22,-18,0,-13):
      frame(22,49,12,-27,-8,heavy?66:58)
    const bend=guard?frame(38,64,107,100,54,80):
      frame(30,14,-11,22,46,-6)
    const a=(lift+(far?6:0))*Math.PI/180
    const b=a-bend*Math.PI/180
    const arm=guard?8:heavy?12:10
    const length=guard?.74:heavy?1.12:.95
    function xy(x,y) {
      const upper=Math.min(10,x)*arm/10, lower=Math.max(0,x-10)*length
      const r=x>10?b:a
      return [shoulder+side*(upper*Math.cos(a)+lower*Math.cos(b)+y*Math.sin(r)),
        23-upper*Math.sin(a)-lower*Math.sin(b)+y*Math.cos(r)]
    }
    function panel(c,p,ink=false){
      let path=[]
      for(let j=0;j<p.length;j+=2) path.push(...xy(p[j],p[j+1]))
      ;(ink?layer:shape)(c,path.map(Math.round).join(' '))
    }
    if(bat){
      panel(1,[-1,-1,5,-6,11,-8,24,-7,20,-1,23,6,16,4,13,6,10,11,7,6,0,4],true)
      panel(3,[0,0,6,-5,11,-7,22,-6,18,-1,21,4,16,2,12,5,10,8,7,4])
      panel(4,[1,-1,9,-6,10,6,7,3])
      panel(4,[11,-6,20,-5,17,-1,19,2,15,1])
      panel(1,[10,-6,16,3,14,4])
      panel(5,[0,-1,7,-6,11,-7,20,-6,11,-5,7,-4])
      panel(6,[8,-5,11,-10,12,-6],true)
    } else {
      panel(2,[-1,-2,8,-6,18,-5,16,6,9,10,0,4],true)
      for(let j=3;j>=0;j--){
        const y=-5+j*3, end=25-j*3
        panel(4,[4,y+2,11,y,end,y-3,end-2,y+1,end-5,y+4,9,y+5],true)
        panel(6,[8,y+2,12,y,end-1,y-2,end-5,y+2])
      }
      panel(3,[-2,-1,5,-6,11,-6,15,-3,11,0,14,2,9,4,11,6,6,7,0,5],true)
      panel(5,[0,-1,6,-5,11,-5,14,-3,9,-2,11,1,7,1,8,4,4,3])
      panel(6,[2,-1,7,-5,12,-4,7,-2,8,0])
    }
  }
  wing(1)
  for(const [k,c] of body) grid.set(k,c)
  wing(-1)
  // Fold the leading primaries across the chest when bracing.
  if(guard && phase!==1 && phase!==5){
    if(bat){
      layer(1,'11 24 19 27 27 28 36 24 32 31 34 35 26 33 20 36 18 32 13 32')
      shape(4,'12 25 20 28 27 29 34 26 30 31 32 33 25 31 21 34 19 31 14 30')
      shape(5,'14 26 23 29 32 28 25 31')
    } else {
      layer(3,'7 25 20 27 32 26 28 30 32 31 24 34 14 33 9 30')
      shape(5,'8 26 20 28 30 27 24 30 29 31 20 32 14 31')
      shape(6,'10 27 19 29 27 28 20 31')
    }
  }
  if(!guard && (phase===3 || phase===4)){
    if(bat) {
      box(0,25,23,6,phase===3?5:3)
      box(8,26,phase===3?26:25,4)
      box(7,26,23,1,2)
      box(7,29,23,1,2)
    } else {
      layer(4,'23 20 29 20 26 23 29 24 25 26')
      box(0,25,23,3)
      box(6,24,21,3)
    }
  }
  const cells=[...grid]
  grid.clear()
  for(const [k,c] of cells) grid.set(k+dx+dy*120,c)
}
