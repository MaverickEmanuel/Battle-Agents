// Leaf sprites, lightning bats and rose moths on a common flight clock.
export function cast(ctx,id,move,t,sx,sy) {
  if(t<=0 || t>=1) return
  const volt=id===3, rose=id===7, power=move===1, guard=move===2
  const colors=volt?['#482760','#db690d','#ffcc12','#fff779','#ffffef']:
    rose?['#662054','#c41f62','#ff5187','#ffabc5','#fff5ea']:
    ['#124738','#188e4a','#70ce32','#dafa47','#ffffdc']
  const {sin,cos,round,PI}=Math, turn=PI*2
  const unit=x=>Math.max(0,Math.min(x,1))
  const flicker=Math.floor(t*30)
  ctx.save()
  ctx.globalAlpha*=Math.min(1,t*12,(1-t)*5)
  function dot(x,y,c,w=1,h=w){
    ctx.fillStyle=colors[c]
    ctx.fillRect(round(x),round(y),w,h)
  }
  function line(x,y,u,v,c,s){
    const n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)))||1
    for(let k=0;k<=n;k++) dot(x+(u-x)*k/n-s/2,y+(v-y)*k/n,c,s)
  }
  function glow(x,y,r){
    r=round(r)
    dot(x-r,y-1,3,2*r+1,3)
    dot(x-1,y-r,3,3,2*r+1)
    dot(x-r*.6,y,4,round(r*1.2)+1,1)
    dot(x,y-r*.6,4,1,round(r*1.2)+1)
  }
  function familiar(x,y,i,s) {
    const flap=sin(t*49+i)>0?1:-1
    for(const d of [-1,1]){
      for(let j=1;j<=5;j++){
        const offset=volt?[0,1,3,2,4,5][j]:rose?[0,1,3,4,4,3][j]:j
        const a=x+(j*d-(d<0?1:0))*s,b=y-offset*s*flap
        const h=(volt?2:rose?6-j:Math.min(j,6-j)+1)*s
        dot(a,b-s,0,s,h+s*2)
        dot(a,b,j===4?3:2,s,h)
        if(rose) dot(a,b+s,1,s,s)
      }
    }
    dot(x-3*s,y-s,0,6*s,4*s)
    dot(x-2*s,y-2*s,0,4*s,6*s)
    dot(x-2*s,y,2,4*s,3*s)
    dot(x-s,y-s,3,2*s,s)
    for(const d of [-2,1]) dot(x+d*s,y+s,0,s,s)
    if(!volt&&!rose){
      dot(x,y-4*s,0,s,3*s)
      dot(x+s,y-5*s,2,2*s,2*s)
    }
  }
  const count=guard?8:power?13:5
  const X=guard?92:308
  function path(i,v) {
    const a=i*turn/count
    if(guard) {
      const r=27+22*sin(PI*v), f=a+v*(volt?11:6)
      return [92+r*cos(f),86+r*.84*sin(f)]
    }
    const p=unit((v-.07-.015*i)/(.55-.01*i))
    const spread=sin(PI*p)
    const jump=volt?(power?-62:-25):rose?0:12
    return [sx+(308-sx)*p+spread*13*cos(a+v*13),
      sy+(87-sy)*p+spread*(jump+(volt?25:power?52:32)*sin(a+v*(rose?15:7)))+10*p*sin(a)]
  }
  // Scalloped defensive orbit or braided strike trails.
  for(let i=0;i<count;i++){
    if(!guard && (t<.015*i || t>.69+.004*i)) continue
    let [x,y]=path(i,t)
    for(let j=1;j<=9;j++){
      let [u,v]=path(i,Math.max(0,t-j*.011))
      if(volt) v+=round(5*sin(j*42+flicker+i))
      line(x,y,u,v,volt?2:1,j<5?3:1)
      if(j<6)line(x,y,u,v,volt?4:3,1)
      if(j===6)dot(u,v,3,2)
      x=u;y=v
    }
    const [u,v]=path(i,t)
    if(guard){
      const [a,b]=path((i+1)%count,t)
      line(u,v,a,b,1,4)
      line(u,v,a,b,3,2)
    }
  }
  for(let i=0;i<count;i++){
    if(guard || (t>.015*i && t<.67+.004*i)) familiar(...path(i,t),i,i===0||guard&&i%3===0?2:1)
  }
  if(guard){
    for(let i=0;i<6;i++) glow(92+37*cos(i*7+t*6),88+39*sin(i*7+t*6),2+2*sin(i+t*30))
  } else if(t>.54){
    const p=unit((t-.62)/.38)
    const R=(power?83:50)*Math.sqrt(p)
    if(volt && power && t<.8){
      for(let i=-1;i<=1;i++){
        let x=X+i*43
        for(let j=1;j<=9;j++){
          const u=X+round((9-j)*(i*5+sin(j*12+flicker)*2))
          line(x,j*10-13,u,j*10-3,1,9)
          line(x,j*10-13,u,j*10-3,2,7)
          line(x,j*10-13,u,j*10-3,4,3)
          x=u
        }
      }
    }
    if(!volt && !rose){
      for(let i=-3;i<=3;i++){
        const h=(power?75:45)*sin(PI*unit((t-.54)/.46))*(1-.12*Math.abs(i))
        for(let j=0;j<h;j++){
          const x=X+i*(8+j*.09)+4*sin(j*.15+i)
          const w=round(10*(1-j/h))
          dot(x-w/2,121-j,0,w+1,1)
          if(w>2)dot(x-w/2+1,121-j,2,w-2,1)
          if(j%12===4)line(x,121-j,x-7,114-j,1,3)
        }
      }
    }
    if(t>=.62){
      for(let i=0;i<(power?42:21);i++){
        const a=i*2.4+(rose?p*3:0),r=R*(.52+.48*sin(i*47)**2)
        const x=X+r*cos(a),y=87+r*sin(a)+p*p*23
        if(i%4===0)glow(x,y,3+2*sin(i+20*t))
        else if(volt)line(x,y,x-8*cos(a),y-8*sin(a),3,2)
        else {
          dot(x-2,y-2,1,5,5)
          dot(x-1,y-3,2,4,5)
          dot(x+round(2*sin(a+t*23)),y-3,3,2,3)
        }
      }
      if(p<.42)glow(X,87,37*(1-p/.42))
    }
  }
  ctx.restore()
}
