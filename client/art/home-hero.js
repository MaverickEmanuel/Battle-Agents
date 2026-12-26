// The live banner: the valley in layers, a fight in the ring and the rest of the swarm watching from the hills.
import {mini} from '../ui.js'
import {createArena} from './arena.js'
import {demoTurn} from './demo.js'
import {hash} from './home-paint.js'
import {createTitle} from './home-title.js'
import {drawWater,OVER,paintClouds,paintFar,paintFront,paintGround,paintLake,paintNear,paintSky,paintSun,paintWoods,planValley} from './home-valley.js'

// The winner stays in the ring for one more fight, so neighbours in this list come from different families.
const ORDER=['barista','tracer','astronomer','hardhat','courier','matcha','headphones','gamer','probe','scholar','nightshift','boombox','detective','scientist','gardener','rocket','janitor','pilot']
const ROWS=180 // how many of the champions' pixels fit in the height of the banner
// lag: how much slower than the page a layer scrolls. sway: how far it follows the mouse, in CSS pixels.
const LAYERS=[
 {id:'sky',lag:.5,sway:0,paint:paintSky},
 {id:'sun',lag:.56,sway:-3,paint:paintSun},
 {id:'high',lag:.46,sway:-5,clouds:{seed:4,y:.2,size:15,count:5},drift:260},
 {id:'far',lag:.38,sway:-7,paint:paintFar},
 {id:'low',lag:.34,sway:-10,clouds:{seed:9,y:.4,size:7,count:4,glow:.24},drift:170},
 {id:'near',lag:.27,sway:-12,paint:paintNear},
 {id:'woods',lag:.18,sway:-16,paint:paintWoods},
 {id:'lake',lag:.1,sway:-20,paint:paintLake,water:true},
 {id:'ground',lag:0,sway:-26,paint:paintGround},
 {id:'front',lag:-.12,sway:-40,paint:paintFront}
]
// sized: called with the size of a valley pixel whenever the banner is drawn again.
export function createHero(root,sized){
 const $=s=>root.querySelector(s),calm=matchMedia('(prefers-reduced-motion: reduce)')
 const crowd=$('.crowd'),duel=$('.duel'),air=$('.air'),sky=air.getContext('2d'),title=createTitle($('.title-art'),()=>calm.matches)
 let plan=null,water=null,shy=[],run=0,raf=0,last=0,beat=0,open=false,seen=true,late=0,next=2,loser=0,told=0
 const look={x:0,y:0,toX:0,toY:0}
 for(const l of LAYERS){
  l.el=document.createElement('div');l.el.className='layer '+l.id;l.el.style.setProperty('--lag',l.lag)
  root.insertBefore(l.el,l.id==='ground'?crowd:l.id==='front'?air:$('.hero-text'))
 }
 // createArena() stands the champions at 83% of its field, and only asks how tall that field is.
 const arena=createArena(duel,{offsetTop:0,get offsetHeight(){return (plan?.floor??500)/.83}},{rows:ROWS})
 const pair=[ORDER[0],ORDER[1]],seats=ORDER.slice(2)
 // Seats alternate between the hills, so both sides hold all three families.
 crowd.innerHTML=seats.map(id=>'<span class="fan">'+mini(id)+'</span>').join('')
 const fans=[...crowd.children]
 arena.set(pair,[false,false])

 function hang(l){
  const {W,u}=plan,art=l.clouds?paintClouds(plan,l.clouds):l.paint(plan)
  Object.assign(art.style,{width:art.width*u+'px',height:art.height*u+'px',left:l.clouds?0:-OVER*u+'px'})
  if(l.clouds){art.className='drift';art.style.setProperty('--loop',-W*u+'px');art.style.animationDuration=l.drift+'s'}
  l.el.replaceChildren(art)
  if(!l.water)return
  const c=document.createElement('canvas')
  c.width=art.width;c.height=art.height;c.style.cssText=art.style.cssText
  water=c.getContext('2d');drawWater(water,plan,9);l.el.append(c)
 }
 function layout(){
  const w=root.clientWidth,h=root.clientHeight,dpr=window.devicePixelRatio||1,words=$('.hero-text')
  if(!w||!h||plan&&plan.w===w&&plan.h===h&&plan.dpr===dpr&&told===words.offsetHeight)return
  title.layout(w<700)
  const {size}=title,t=Math.max(1,Math.floor(Math.min((w-20)/size.w,w<700?h/190:h/250,4)*dpr))/dpr
  Object.assign($('.title-art').style,{width:size.w*t+'px',height:size.h*t+'px',marginTop:-size.room*t+'px'})
  const text=told=words.offsetHeight,head=$('.tagline').offsetTop
  plan=planValley(w,h,dpr,ROWS,text)
  // Petals and birds pass behind the title and the buttons.
  shy=[[size.w*t/2,head],[Math.min(w*.46,220),text]].map(([half,low])=>[half/plan.u,low/plan.u])
  for(const l of LAYERS)hang(l)
  air.width=plan.W;air.height=plan.H;Object.assign(air.style,{width:plan.W*plan.u+'px',height:plan.H*plan.u+'px'})
  let n=0
  // The back row first, so nearer fans stand in front.
  for(const t of plan.tiers)for(const [i,d] of t.spots.entries())for(const side of [0,1]){
   const f=fans[n++],x=side?w-d:d,y=t.y+(i%2?3:0)*plan.u
   Object.assign(f.style,{width:40*t.k+'px',height:40*t.k+'px',left:Math.round((x-20*t.k)*dpr)/dpr+'px',top:Math.round((y-39*t.k)*dpr)/dpr+'px'})
   f.classList.toggle('turned',!!side)
   f.spot={x,y:y-18*t.k,r:15*t.k,hopped:0}
  }
  arena.layout()
  drawAir(0)
  sized(plan.u,dpr)
 }
 // At once for the first picture. After that only when the size has settled. A new line under the buttons needs room too.
 const sizes=new ResizeObserver(()=>{clearTimeout(late);if(plan)late=setTimeout(layout,120);else layout()})
 for(const el of [root,$('.hero-text')])sizes.observe(el)

 // Fireflies over the meadow, petals from the blossom tree and now and then some birds.
 function drawAir(t){
  const {W,H,horizon}=plan,dot=(x,y,c,w=1,h=1)=>{sky.fillStyle=c;sky.fillRect(Math.round(x),Math.round(y),w,h)},behind=(x,y)=>shy.some(([half,low])=>Math.abs(x-W/2)<half&&y<low)
  sky.clearRect(0,0,W,H)
  for(let i=0;i<22;i++){
   const on=Math.sin(t*(.0011+hash(i,1,7)*.0012)+i*2.1)
   if(on<-.1)continue
   const x=hash(i,2,7)*W+Math.sin(t*.0004+i)*9,y=H*(.66+hash(i,3,7)*.32)+Math.sin(t*.0007+i*3)*5
   if(on>.55){dot(x-1,y,'#ffdf80',3,1);dot(x,y-1,'#ffdf80',1,3)}
   dot(x,y,on>.55?'#fffbd8':'#f5b65a')
  }
  for(let i=0;i<16;i++){
   const long=15000+hash(i,4,7)*9000,u=(t/long+hash(i,5,7))%1,x=W*(.02+hash(i,6,7)*.12)+u*W*(.35+hash(i,7,7)*.6)+Math.sin(t*.0012+i)*5,y=H*(.38+hash(i,8,7)*.12)+u*H*.56+Math.sin(t*.0017+i*2)*4
   if(!behind(x,y))dot(x,y,['#ffae9c','#ffd9b4','#ec7f8c'][i%3],Math.sin(t*.004+i)>0?2:1,Math.sin(t*.004+i)>0?1:2)
  }
  const u=(t%34000)/21000
  if(u<1)for(let i=0;i<6;i++){
   const x=W*(1.1-u*1.25)+Math.abs(i-2)*8+hash(i,9,7)*3,y=horizon*(.5+Math.sin(u*5)*.05)+(i-2)*4.5+hash(i,8,7)*3,up=Math.floor(t/140+i)%4
   if(behind(x,y))continue
   dot(x-2,y-(up<2?1:0),'#2b2a5a',2);dot(x,y,'#2b2a5a');dot(x+1,y-(up<2?1:0),'#2b2a5a',2)
  }
 }
 function sway(){
  const {dpr}=plan,snap=n=>Math.round(n*dpr)/dpr
  look.x+=(look.toX-look.x)*.09;look.y+=(look.toY-look.y)*.09
  for(const l of LAYERS){
   if(!l.sway)continue
   const at='translate('+snap(look.x*l.sway)+'px,'+snap(look.y*l.sway*.3)+'px)'
   if(at!==l.now){l.now=at;l.el.style.transform=at;if(l.id==='ground')crowd.style.transform=duel.style.transform=at}
  }
 }
 function frame(now){
  raf=requestAnimationFrame(frame)
  if(now-last<30||!plan)return
  last=now;beat++
  title.frame(now);sway();drawAir(now)
  if(beat%3===0)drawWater(water,plan,beat/3)
 }
 root.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!raf)return
  look.toX=e.clientX/innerWidth*2-1;look.toY=e.clientY/innerHeight*2-1
  // Fans jump when the mouse comes by.
  for(const f of fans)if(Math.hypot(e.pageX-f.spot.x,e.pageY-f.spot.y)<f.spot.r&&e.timeStamp-f.spot.hopped>600){f.spot.hopped=e.timeStamp;hop(f,f.spot.r*.8)}
 })
 root.addEventListener('pointerleave',()=>{look.toX=look.toY=0})

 const wait=ms=>new Promise(done=>setTimeout(done,ms))
 const hop=(el,high=14,delay=0)=>el.animate([{translate:'0 0',easing:'cubic-bezier(.2,.7,.5,1)'},{translate:'0 -'+high+'px',easing:'cubic-bezier(.5,0,.8,.3)'},{translate:'0 0'}],{duration:260+high*5,delay})
 function cheer(share,high){fans.forEach((f,i)=>{if(hash(i,beat,3)<share)hop(f,high*(.6+hash(i,beat,4)*.7),hash(i,beat,5)*220)})}
 function wave(){fans.map(f=>[parseFloat(f.style.left),f]).sort((a,b)=>a[0]-b[0]).forEach(([,f],i)=>hop(f,20,i*55))}
 function seat(leaving,coming){
  const i=seats.indexOf(leaving),f=fans[i],c=f.firstChild
  seats[i]=coming
  c.dataset.agent=coming;c.shown=null
  f.animate([{translate:'0 -90px',opacity:0},{translate:'0 -80px',opacity:1,offset:.05},{translate:'0 0'}],{duration:420,easing:'cubic-bezier(.5,0,.9,.5)'})
 }
 async function fight(){
  const mine=++run
  // The one who has been in the ring longest loses.
  for(;mine===run;loser=1-loser){
   const winner=1-loser,[a,b]=[pair[winner],pair[loser]],hit=(share,high)=>({hit:last=>{if(last){title.hop(performance.now());cheer(share,high)}}})
   const turns=[
    [()=>demoTurn(b,0,{side:loser,foe:a}),{hit:last=>last&&cheer(.2,8)}],
    [()=>demoTurn(a,2,{side:winner,foe:b}),{}],
    [()=>demoTurn(b,1,{mode:'shield',side:loser,foe:a}),{counter:()=>cheer(.4,12)}],
    [()=>demoTurn(a,1,{side:winner,foe:b}),hit(.9,26)]
   ]
   for(const [turn,on] of turns){
    const {side,chars,guards,ev}=turn()
    arena.set(chars,guards)
    await wait(650)
    if(mine!==run||!await arena.play(side,ev,on)||mine!==run)return
   }
   await arena.knockOut(loser)
   if(mine!==run)return
   wave()
   await wait(900)
   if(mine!==run)return
   const fresh=ORDER[next++%ORDER.length]
   seat(fresh,pair[loser]);pair[loser]=fresh
   arena.set(pair,[false,false],{drop:loser})
   await wait(700)
  }
 }
 // Everything rests while the page is closed, the tab is hidden or the banner is out of sight.
 function sync(){
  const awake=open&&seen&&!document.hidden&&!calm.matches
  duel.hidden=!seen
  if(awake===!!raf)return
  root.classList.toggle('awake',awake)
  for(const f of fans)if(awake)delete f.firstChild.dataset.still;else f.firstChild.dataset.still=''
  if(awake){
   raf=requestAnimationFrame(frame)
   return fight().catch(error=>console.warn('Could not play the fight.',error))
  }
  run++;cancelAnimationFrame(raf);raf=0
  arena.release();arena.set(pair,[false,false])
 }
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;sync()}).observe(root)
 document.addEventListener('visibilitychange',sync)
 return {
  start(){open=true;layout();arena.layout();if(calm.matches)title.still();sync()},
  stop(){open=false;sync()}
 }
}
