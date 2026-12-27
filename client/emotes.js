// Emotes in a fight: the button and its menu, the bubbles over the fighters, and when the computer says something.
import {answer,EMOTES,isEmote,PAUSE,react,SHOWS} from '../shared/emotes.js'
import {drawEmote,SIZE} from './art/emotes.js'
import {icon,pixels,TALK} from './icons.js'
import {store} from './store.js'
import {isGuided} from './tutorial-script.js'

const MUTED='foeMuted'
// What a page hears on its stream. Only an emote of the fight between two players that is on the screen counts.
export function heardIn(text,g){
 let v
 try{v=JSON.parse(text)}catch{/* not one of ours */}
 return g?.p.length===2&&v?.code===g.code&&isEmote(v.emote)?v.emote:null
}

// Everything a player needs to see while a bubble is up. It goes around them.
const BLOCKS='#reveal span,#stand,#stage .result,#picker>b,#picker button,#coach .tip'
const GAP=5
// A bubble leans this far over the outer side of the head, and the rest is towards the middle: the damage appears outside.
const LEAN=32
// Where a bubble goes: as near as it can to where it would like to be, without touching any of the blocks. Null if it can't.
// size: [width, height]. wish: {x, y} of its corner. room and blocks: {left, top, right, bottom}. All in pixels of the scene.
export function spotFor([w,h],wish,room,blocks){
 const hold=(v,from,to)=>Math.min(to,Math.max(from,v))
 const xs=[wish.x,...blocks.flatMap(b=>[b.left-GAP-w,b.right+GAP])].map(x=>hold(x,room.left,room.right-w))
 const ys=[wish.y,...blocks.flatMap(b=>[b.top-GAP-h,b.bottom+GAP])].map(y=>hold(y,room.top,room.bottom-h))
 const free=(x,y)=>x>=room.left&&y>=room.top&&blocks.every(b=>x+w<=b.left||x>=b.right||y+h<=b.top||y>=b.bottom)
 let best=null,least=Infinity
 for(const x of xs)for(const y of ys){
  const far=Math.hypot(x-wish.x,y-wish.y)
  if(far<least&&free(x,y)){best={x,y};least=far}
 }
 return best
}

const INK='#11162c'
const TAIL=pixels(['kwwwwwwk','kwwwwwk.','.kwwwk..','.kwwk...','.kwk....','.kk.....'],{k:INK,w:'#fffef4'},'tail')
// What flies off a face. rise: up from it, for as long as it stays. fall: down its sides, likewise. burst: out, once.
const HEART=['.kk.kk.','krrkrrk','krwrrrk','.krrrk.','..krk..','...k...'],TEAR=['..k..','.kbk.','kbwbk','kbbbk','.kkk.'],PUFF=['.kkkk.','kwwwwk','kwwwsk','kwssk.','.kkk..']
const STAR=['..k..','.kyk.','kyyyk','.kyk.','..k..'],ZED=['kkkkkk','kwwwwk','kkkwwk','kwwkkk','kwwwwk','kkkkkk'],BANG=['kkkk','kyyk','kyyk','kyyk','kkkk','kyyk','kkkk'],HUH=['.kkkk.','kwwwwk','kkkwwk','.kwwk.','.kkkk.','.kwwk.','.kkkk.']
const paint=(rows,colors)=>({high:rows.length,svg:pixels(rows,{k:INK,w:'#fffef4',s:'#cdd4f3',b:'#6ecbff',r:'#f04a43',y:'#ffda53',...colors})})
const BITS={
 laugh:{way:'burst',n:8,art:[paint(TEAR),paint(STAR)]},
 cry:{way:'fall',n:12,art:[paint(TEAR)]},
 rage:{way:'rise',n:10,art:[paint(PUFF),paint(STAR,{y:'#f04a43'})]},
 love:{way:'rise',n:10,art:[paint(HEART),paint(HEART,{r:'#ff8fb0'})]},
 cool:{way:'burst',n:6,art:[paint(STAR,{y:'#fffef4'})]},
 shock:{way:'burst',n:7,art:[paint(BANG)]},
 sleep:{way:'rise',n:5,art:[paint(ZED)]},
 think:{way:'rise',n:4,art:[paint(HUH)]},
 like:{way:'burst',n:8,art:[paint(STAR)]},
 party:{way:'burst',n:20,art:['#f04a43','#ffda53','#57d9ee','#9fdf50','#efb1ff'].map(c=>paint(['ccc','ccc'],{c}))}
}
const between=(a,b)=>a+Math.random()*(b-a)
const WAYS={
 rise:(i,n)=>({left:between(15,85),top:10,x:between(-14,14),y:between(-34,-56),fall:-12,wait:i*(SHOWS-1100)/n}),
 fall:(i,n)=>({left:i%2?96:4,top:between(30,45),x:(i%2?1:-1)*between(8,26),y:between(-14,-4),fall:between(46,64),wait:i*(SHOWS-1100)/n}),
 burst(i,n){
  const at=(i+between(-.3,.3))/n*Math.PI*2
  return {left:50,top:45,x:Math.cos(at)*between(58,92),y:Math.sin(at)*between(40,62)-14,fall:between(12,30),wait:between(60,180)}
 }
}
function bits(id){
 const {way,n,art}=BITS[id]
 return Array.from({length:n},(_,i)=>{
  const {left,top,x,y,fall,wait}=WAYS[way](i,n),{high,svg}=art[i%art.length]
  return '<i class="bit" style="left:'+left+'%;top:'+top+'%;--high:'+high+';--x:'+x+'px;--y:'+y+'px;--fall:'+fall+'px;animation-delay:'+wait+'ms">'+svg+'</i>'
 }).join('')
}
// One letter after the other, like someone talking.
function letters(text){
 let n=0
 return text.split(' ').map(word=>'<span>'+[...word].map(c=>'<i style="animation-delay:'+(120+n++*24)+'ms">'+c+'</i>').join('')+'</span>').join(' ')
}
const face='<canvas width="'+SIZE[0]+'" height="'+SIZE[1]+'"></canvas>'
const item=([id,{kind,text}])=>'<button class="'+kind+'" data-do="emote:'+id+'"'+(kind==='face'?' aria-label="'+text+'" title="'+text+'">'+face:'>'+text)+'</button>'
const group=kind=>'<div class="'+kind+'s">'+Object.entries(EMOTES).filter(([,e])=>e.kind===kind).map(item).join('')+'</div>'

// root: the Arena page. arena: its fighters. play(effect): a sound. send(id): tells the other player.
export function createEmotes(root,{arena,play,send}){
 const $=s=>root.querySelector(s),scene=$('.scene'),box=$('#emotes'),button=$('#emote'),menu=$('#emote-menu'),heard=$('#heard')
 const calm=matchMedia('(prefers-reduced-motion: reduce)')
 let g=null,muted=store.get(MUTED)==='1',rested=0,going=false
 // The bubble of each side: {el, bits, id, since, end, placed}. What flies off it (bits) is in the scene, behind
 // everything a player reads.
 const up=[null,null]
 // The computer: all it has said in this fight, and the timers of what it is about to say.
 let said=[],soon=[]
 // Older browsers, such as Safari 16, can't show the menu. There a player only sees what the other side says.
 const able='showPopover' in menu,isOpen=()=>able&&menu.matches(':popover-open')
 button.hidden=menu.hidden=!able
 button.innerHTML=pixels(TALK.rows,TALK.colors)
 button.style.setProperty('--pause',PAUSE+'ms')
 menu.innerHTML=group('face')+group('remark')+'<button class="mute" role="switch" data-do="mutefoe"><i>'+icon('tick')+'</i>Mute the other side</button>'
 const tell=()=>menu.querySelector('.mute').setAttribute('aria-checked',muted)
 tell()

 function drop(side){
  if(!up[side])return
  clearTimeout(up[side].end)
  up[side].el.remove();up[side].bits.remove()
  up[side]=null
  // Empty in between, or a screen reader stays silent when the same one comes again.
  if(side)heard.textContent=''
 }
 function clear(){
  soon.forEach(clearTimeout)
  drop(0);drop(1)
  said=[];soon=[]
 }
 // Someone who is on another page meanwhile hears nothing of it.
 function show(side,id){
  if(side&&muted||!box.offsetParent)return
  const {kind,text}=EMOTES[id],[el,dust]=[0,1].map(()=>document.createElement('div')),now=performance.now()
  drop(side)
  el.className='say '+kind+(side?' theirs':'')
  el.setAttribute('aria-hidden','true')
  el.innerHTML='<div class="bubble">'+(kind==='face'?face:'<p>'+letters(text)+'</p>')+TAIL+'</div>'
  dust.className='bits'
  if(kind==='face'&&!calm.matches)dust.innerHTML=bits(id)
  box.append(el);scene.append(dust)
  up[side]={el,bits:dust,id,since:now,placed:false,end:setTimeout(()=>{
   el.classList.add('gone')
   up[side].end=setTimeout(drop,160,side)
  },SHOWS-160)}
  if(kind==='face')size(el.querySelector('canvas'),Math.min(96,scene.clientHeight*.27,scene.clientWidth*.19))
  place()
  arena.hop(side)
  play(kind==='face'?'emote-'+id:'remark',{rate:side?.88:1.06})
  if(side)heard.textContent=g.p[1].name+': '+text
  if(!going){going=true;requestAnimationFrame(tick)}
 }
 // As large as fits, with every pixel of the face on whole pixels of the screen.
 function size(canvas,room){
  const dpr=devicePixelRatio||1,k=Math.max(1,Math.floor(room/SIZE[0]*dpr))/dpr
  Object.assign(canvas.style,{width:SIZE[0]*k+'px',height:SIZE[1]*k+'px'})
 }
 function place(){
  const at=scene.getBoundingClientRect(),{width,height}=at,mid=width/2,{x,y}=arena.head
  const inScene=r=>({left:r.left-at.left,right:r.right-at.left,top:r.top-at.top,bottom:r.bottom-at.top})
  const blocks=[...root.querySelectorAll(BLOCKS)].map(el=>el.getBoundingClientRect()).filter(r=>r.width).map(inScene),all=[...blocks,inScene(button.getBoundingClientRect())]
  // On a phone the scene can be full of agents to choose from, or half off the screen behind a tip. Then the bubble may
  // hang out of it, down to the clock or else the first cards with HP. If it has to, it lies on the button, and then
  // does without its tail.
  const next=[...root.querySelectorAll('#clock,#teams .team')].find(el=>el.offsetHeight),floor=next?inScene(next.getBoundingClientRect()).top-6:height
  const seen=Math.max(6,6-at.top),places=[[seen,height,all],[seen,floor,all],[seen,floor,blocks],[seen,floor,blocks,true],[6,height,blocks]]
  up.forEach((say,side)=>{
   if(!say)return
   const tail=say.el.querySelector('.tail').clientHeight,w=say.el.offsetWidth,h=say.el.offsetHeight+tail
   const head=side?width-x:x,lean=Math.min(LEAN,w/2),wish={x:side?head+lean-w:head-lean,y:y-h},[left,right]=side?[mid+3,width-6]:[6,mid-3]
   const [spot,bare]=places.map(([top,bottom,around,bare])=>[spotFor([w,bare?h-tail:h],wish,{left,right,top,bottom},around),bare]).find(([spot])=>spot)??[wish]
   const under=spot.y>y
   say.el.classList.toggle('bare',!!bare)
   say.el.classList.toggle('under',under)
   say.el.classList.toggle('glides',say.placed);say.placed=true
   say.el.style.setProperty('--tail',Math.max(8,Math.min(w-32,head-spot.x-(side?20:12)))+'px')
   Object.assign(say.bits.style,{width:w+'px',height:h+'px',transform:'translate('+spot.x+'px,'+spot.y+'px)'})
   say.el.style.transform='translate('+Math.round(spot.x)+'px,'+Math.round(spot.y+(under&&!bare?tail:0)-height)+'px)'
  })
 }
 // Runs only while there is something to see.
 let placed=0,lively=null,since=0
 function tick(now){
  going=isOpen()||up.some(Boolean)
  if(!going)return
  requestAnimationFrame(tick)
  if(now-placed>100){placed=now;place()}
  for(const say of up)if(say&&EMOTES[say.id].kind==='face')drawEmote(say.el.querySelector('canvas').getContext('2d'),say.id,calm.matches?null:now-say.since)
  // In the menu, the one under the finger or the keyboard moves.
  const next=calm.matches?null:menu.querySelector('.face:is(:hover,:focus-visible)')
  if(next!==lively){still(lively);lively=next;since=now}
  if(lively)paintItem(lively,now-since)
 }
 const paintItem=(el,ms)=>drawEmote(el.firstChild.getContext('2d'),el.dataset.do.split(':')[1],ms)
 const still=el=>el&&paintItem(el,null)

 const resting=()=>Date.now()<rested
 function rest(){
  rested=Date.now()+PAUSE
  button.classList.add('resting');button.ariaDisabled='true'
  setTimeout(()=>{button.classList.remove('resting');button.ariaDisabled=null},PAUSE)
 }
 // The menu opens above its button. Without the room for that it goes below the clock, or else right above it.
 function open(){
  menu.showPopover()
  button.ariaExpanded='true'
  for(const el of menu.querySelectorAll('.face')){size(el.firstChild,el.clientWidth);still(el)}
  const [at,last]=[button,['#clock','#turn','.scene'].map($).find(el=>el.offsetHeight)].map(el=>el.getBoundingClientRect()),h=menu.offsetHeight+4
  const y=at.top-h>=4?at.top-h:innerHeight-last.bottom>=h+4?last.bottom+4:Math.max(4,Math.min(innerHeight,$('#clock').hidden?last.bottom:last.top)-h)
  Object.assign(menu.style,{left:at.left+scrollX+'px',top:y+scrollY+'px'})
  menu.querySelector('button').focus({preventScroll:true})
  if(!going){going=true;requestAnimationFrame(tick)}
 }
 function close(){
  if(!isOpen())return
  menu.hidePopover()
  button.ariaExpanded='false'
  // The focus was in the menu.
  if(document.activeElement===document.body||menu.contains(document.activeElement))button.focus({preventScroll:true})
 }
 // The nearest button in the direction of an arrow key.
 function step(dx,dy){
  const at=document.activeElement.getBoundingClientRect()
  const far=el=>{
   const r=el.getBoundingClientRect(),x=(r.left+r.right-at.left-at.right)/2,y=(r.top+r.bottom-at.top-at.bottom)/2,ahead=x*dx+y*dy
   return ahead>4?ahead+2*Math.abs(dx?y:x):Infinity
  }
  const next=[...menu.querySelectorAll('button')].sort((a,b)=>far(a)-far(b))[0]
  if(far(next)<Infinity)next.focus({preventScroll:true})
 }
 const ARROWS={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
 // In the guided rounds Beta is quiet, because a tip waits for a press there.
 const talks=()=>!!g?.solo&&!(g.tutorial&&isGuided(g))
 function speak(x){
  if(!x)return
  said.push(x)
  soon.push(setTimeout(show,x.at-Date.now(),1,x.emote))
 }
 return {
  get open(){return isOpen()},
  close,
  toggle(){
   if(isOpen())close()
   else if(able&&g&&!resting())open()
  },
  key(e){
   if(ARROWS[e.key]){e.preventDefault();step(...ARROWS[e.key])}
   else if(e.key==='Escape'||e.key.toLowerCase()==='t'){e.preventDefault();close()}
   else if(e.key==='Tab'){
    // Past either end. Closing on lost focus instead would let a press beside the menu through to a move.
    const all=menu.querySelectorAll('button')
    if(document.activeElement===all[e.shiftKey?0:all.length-1])close()
   }
  },
  // The player's own. Their page shows it at once.
  say(id){
   close()
   if(!g||!isEmote(id)||resting())return
   rest()
   show(0,id)
   if(talks())speak(answer(g,id,said))
   else if(!g.solo&&!g.forgotten)send(id)
  },
  hear(text){
   const id=heardIn(text,g)
   if(id)show(1,id)
  },
  mute(){
   muted=!muted
   store.set(MUTED,muted?'1':'0')
   if(muted)drop(1)
   tell()
  },
  // next: the fight on the screen, if there is one.
  render(next){
   const fight=next?.p.length===2?next:null
   if(fight?.code!==g?.code){close();clear()}
   g=fight
   box.hidden=!g
  },
  // Something has just happened in the fight that the page shows now: it began, a round was played, or it is over.
  react(){if(talks())speak(react(g,said))}
 }
}
