import test from 'node:test'
import assert from 'node:assert/strict'
import {setImmediate as settle} from 'node:timers/promises'
import {createLive} from './live.js'
import {online,pick,TEAM} from '../server/testkit.js'

const lobby={streamed:true}
const duel=(round,more)=>({streamed:true,game:{code:'A',round,p:[{},{}],winner:null,...more}})
async function open(t,{answer=()=>lobby,takes=()=>0}={}){
 t.mock.timers.enable({apis:['setTimeout','Date'],now:1e12})
 const asked=[],streams=[],errors=[],missed=[],emotes=[],start=Date.now()
 const live=createLive({
  async ask(body){asked.push({...body,at:Date.now()-start});return answer(body)},
  show:state=>{const ms=takes(state);return ms?new Promise(done=>setTimeout(done,ms)):undefined},
  failed:e=>errors.push(e.message),free(){},missed:open=>missed.push(open),emote:text=>emotes.push(text),
  stream(){
   const s={at:Date.now()-start,readyState:0,close(){s.readyState=2},addEventListener(type,hear){s[type]=hear},
    open(){s.readyState=1;s.onopen();return settle()},
    lose(){s.readyState=0;s.onerror();return settle()},
    refuse(){s.readyState=2;s.onerror();return settle()}}
   streams.push(s)
   return s
  }
 })
 live.call()
 await settle()
 return {
  live,errors,streams,missed,emotes,
  get stream(){return streams.at(-1)},
  asks(){return asked.splice(0).map(x=>[x.act,x.at/1000])},
  picks(){return asked.splice(0).filter(x=>x.act==='pick').map(x=>x.move)},
  seen(){return asked.splice(0).map(x=>x.seen)},
  async pass(seconds){await settle();for(let i=0;i<seconds*10;i++){
   t.mock.timers.tick(100);await settle()
   const s=streams.at(-1)
   if(s?.readyState===1&&!s.dead&&(Date.now()-start-s.at)%10000===0)s.beat()
  }}
 }
}

test('with an open stream, the page only asks when something changed',async t=>{
 const page=await open(t)
 assert.deepEqual(page.asks(),[['state',0]])
 await page.stream.open()
 assert.deepEqual(page.asks(),[['state',0]])
 await page.pass(60)
 assert.deepEqual(page.asks(),[])
 page.stream.onmessage()
 await settle()
 assert.deepEqual(page.asks(),[['state',60]])
})
test('an emote is handed on at once, also while a round is playing, and the page asks nothing',async t=>{
 const page=await open(t,{answer:b=>b.act==='pick'?duel(1):lobby,takes:s=>s.game?5000:0})
 await page.stream.open()
 page.live.call('pick')
 await page.pass(1)
 page.asks()
 page.stream.emote({data:'{"code":"A","emote":"gg"}'})
 assert.deepEqual(page.emotes,['{"code":"A","emote":"gg"}'])
 await page.pass(3)
 assert.deepEqual(page.asks(),[])
})
test('news that comes while a round is playing is looked at afterwards, once',async t=>{
 const page=await open(t,{answer:b=>b.act==='pick'?duel(1,{winner:0}):lobby,takes:s=>s.game?5000:0})
 await page.stream.open()
 page.live.call('pick')
 await page.pass(1)
 page.asks()
 for(let i=0;i<3;i++)page.stream.onmessage()
 await page.pass(3)
 assert.deepEqual(page.asks(),[])
 assert.equal(page.live.busy,'pick')
 await page.pass(2)
 assert.deepEqual(page.asks(),[['state',5]])
})
test('a pick made during a round is sent after it',async t=>{
 const page=await open(t,{answer:b=>b.act==='solo'?{...lobby,n:1}:lobby,takes:s=>s.n?1000:0})
 await page.stream.open()
 page.live.call('solo');page.live.call('pick',{move:2})
 page.asks()
 await page.pass(1.2)
 assert.deepEqual(page.asks(),[['pick',1]])
})
test('pressing twice does it once, and something else pressed meanwhile is done next',async t=>{
 const page=await open(t,{answer:()=>({...lobby,n:1}),takes:()=>1000})
 await page.pass(1)
 await page.stream.open()
 page.asks()
 assert.equal(page.live.sending,false)
 for(const act of ['name','leave','name','leave','join'])page.live.call(act)
 await page.pass(2.5)
 assert.equal(page.live.sending,true)
 await page.pass(2.5)
 assert.equal(page.live.sending,false)
 assert.deepEqual(page.asks(),[['name',2],['leave',3],['join',4]])
})
test('the game hears which round has been shown as soon as it has',async t=>{
 let game=duel(0),slow=0
 const page=await open(t,{answer:()=>game,takes:()=>slow})
 await page.stream.open()
 assert.deepEqual(page.seen(),[undefined,'A:0','A:0'])
 game=duel(1);slow=4000
 page.live.call('pick')
 await page.pass(3.9)
 assert.deepEqual(page.seen(),['A:0'])
 slow=0
 await page.pass(.1)
 assert.deepEqual(page.seen(),['A:1'])
 for(const quiet of [duel(1,{winner:0}),duel(0,{code:'B',solo:true}),duel(0,{code:'C',p:[{}]})]){
  game=quiet
  page.stream.onmessage()
  await settle()
  assert.equal(page.seen().length,1)
 }
})
test('without a stream, the page asks every 2 seconds in a fight or a waiting room, and every 10 otherwise',async t=>{
 let state=lobby
 const page=await open(t,{answer:()=>state})
 await page.stream.open()
 page.asks()
 await page.stream.lose()
 await page.pass(20)
 assert.deepEqual(page.asks(),[['state',10],['state',20]])
 for(const near of [duel(0,{solo:true}),duel(0,{p:[{}]})]){
  state=near
  await page.live.call()
  page.asks()
  await page.pass(4)
  assert.equal(page.asks().length,2)
 }
 await page.stream.open()
 page.asks()
 await page.pass(20)
 assert.deepEqual(page.asks(),[])
})
test('a stream that keeps failing does not put off asking',async t=>{
 const page=await open(t)
 await page.stream.open()
 await page.pass(30)
 page.asks()
 for(let i=0;i<15;i++){await page.stream.lose();await page.pass(2)}
 assert.deepEqual(page.asks().map(x=>Math.floor(x[1])),[30,40,50])
})
test('a refused stream is opened again, less and less often',async t=>{
 const page=await open(t)
 page.asks()
 for(let i=0;i<150;i++){
  if(page.stream.readyState===0)await page.stream.refuse()
  if(!i)assert.deepEqual(page.asks(),[['state',0]])
  await page.pass(1)
 }
 assert.deepEqual(page.streams.map(s=>s.at/1000),[0,2,6,14,30,60,90,120,150])
 await page.stream.open()
 await page.stream.refuse()
 await page.pass(2)
 assert.equal(page.streams.at(-1).at,152000)
})
test('when the time to pick is up and nothing came, the page asks',async t=>{
 let left=5000
 const page=await open(t,{answer:()=>({...duel(0),left})})
 await page.stream.open()
 page.asks()
 await page.pass(6.9)
 assert.deepEqual(page.asks(),[])
 assert.equal(page.live.left,-1900)
 left=20000
 await page.pass(.1)
 assert.deepEqual([page.asks(),page.live.left],[[['state',7]],20000])
})
test('after an error the page looks at the state, and keeps trying until it has it',async t=>{
 let down=false
 const page=await open(t,{answer(b){
  if(down)throw Error('away')
  if(b.act==='join')throw Error('This room isn’t open any more. Ask for a new link.')
  return lobby
 }})
 await page.stream.open()
 page.asks()
 await page.live.call('join')
 await page.pass(30)
 assert.deepEqual([page.asks(),page.errors],[[['join',0],['state',0]],['This room isn’t open any more. Ask for a new link.']])
 down=true
 page.stream.onmessage()
 await page.pass(20)
 down=false
 await page.pass(30)
 assert.deepEqual(page.asks().map(x=>x[1]),[30,32,34,36,38,40,42,44,46,48,50,52])
})
// A page that loses its connection right when it picks. It comes back to the state `then`, or only its picks stay lost.
async function losePick(t,then,answer=()=>then){
 let net='up'
 const page=await open(t,{answer(b){
  if(net==='down'||net==='no picks'&&b.act==='pick')throw Error('away')
  return b.act==='pick'?answer():then
 }})
 await page.stream.open()
 net='down'
 await page.live.call('pick',{code:'A',round:3,agent:0,move:1})
 await page.pass(5)
 assert.deepEqual(page.picks(),[1])
 page.back=async(how='up')=>{net=how;await page.pass(30)}
 return page
}
const OPEN=duel(3,{mine:null,log:[1,2,3]})
test('a pick that got lost is sent again once, if its round is still open',async t=>{
 const page=await losePick(t,OPEN,()=>duel(4,{mine:null,log:[1,2,3,{picks:[{move:1}]}]}))
 await page.back()
 assert.deepEqual([page.picks(),page.missed],[[1],[]])
})
test('a pick that got lost twice is given up, and the player hears that they can pick again',async t=>{
 const page=await losePick(t,OPEN)
 await page.back('no picks')
 assert.deepEqual([page.picks(),page.missed],[[1],[true]])
 await page.back()
 assert.deepEqual([page.picks(),page.missed],[[],[true]])
})
for(const [what,state] of Object.entries({waits:duel(3,{mine:{move:1},log:[1,2,3]}),'waited when the other player gave up':duel(3,{mine:{move:1},winner:0,ended:'left',log:[1,2,3]}),'was played':duel(4,{mine:null,log:[1,2,3,{picks:[{move:1}]}]})})){
 test('a pick that got there and '+what+' is not sent again, although its answer was lost',async t=>{
  const page=await losePick(t,state)
  await page.back()
  assert.deepEqual([page.picks(),page.missed],[[],[]])
 })
}
for(const [what,state] of Object.entries({
 'was played without it':duel(4,{mine:null,log:[1,2,3,{picks:[{move:0,auto:true}]}]}),
 'ended the fight':duel(3,{winner:1,ended:'time',log:[1,2,3]}),
 'is in a fight that is gone':lobby
})){
 test('a pick whose round '+what+' is not sent again, and the player hears it',async t=>{
  const page=await losePick(t,state)
  await page.back()
  assert.deepEqual([page.picks(),page.missed],[[],[false]])
 })
}
test('choosing again comes before a pick that got lost',async t=>{
 const page=await losePick(t,OPEN)
 page.live.forget()
 await page.back()
 assert.deepEqual([page.picks(),page.missed],[[],[]])
 await page.live.call('pick',{code:'A',round:3,agent:2,move:2})
 assert.deepEqual(page.picks(),[2])
})
test('nothing but a pick is sent again, and no pick that the game refused',async t=>{
 const page=await open(t,{answer(b){
  if(b.act==='pick')throw Object.assign(Error('Move unavailable'),{refused:true})
  if(b.act==='ranked')throw Error('away')
  return OPEN
 }})
 await page.stream.open()
 page.asks()
 await page.live.call('ranked')
 await page.live.call('pick',{code:'A',round:3,move:1})
 await page.pass(10)
 assert.deepEqual(page.asks().map(x=>x[0]).filter(act=>act!=='state'),['ranked','pick'])
})
test('a page that cannot reach the game asks every 2 seconds at first, then every 10',async t=>{
 const page=await open(t,{answer(){throw Error('away')}})
 await page.pass(60)
 assert.deepEqual(page.asks().map(x=>x[1]),[0,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,40,50,60])
})
test('a page that has never had an answer keeps asking',async t=>{
 let up=false
 const page=await open(t,{answer(){if(!up)throw Error('away');return {}}})
 await page.pass(4)
 assert.deepEqual(page.asks(),[['state',0],['state',2],['state',4]])
 up=true
 await page.pass(60)
 assert.deepEqual([page.asks(),page.streams.length],[[['state',6]],0])
 page.live.wake()
 await page.pass(10)
 assert.deepEqual(page.asks(),[])
})
test('coming back to the page asks at once, and opens a lost stream again',async t=>{
 const page=await open(t)
 await page.stream.open()
 page.asks()
 page.live.wake()
 await settle()
 assert.deepEqual([page.asks(),page.streams.length],[[['state',0]],1])
 for(let i=0;i<4;i++){await page.stream.refuse();await page.pass(2**i*2)}
 page.asks()
 await page.stream.refuse()
 page.live.wake()
 await settle()
 assert.deepEqual([page.streams.length,page.asks()],[6,[['state',30]]])
 await page.stream.open()
 await page.pass(60)
 assert.equal(page.streams.length,6)
})
test('a stream that has gone silent is replaced, although the browser calls it open',async t=>{
 const page=await open(t)
 await page.stream.open()
 await page.pass(60)
 page.asks()
 page.stream.dead=true
 await page.pass(24.9)
 assert.deepEqual([page.streams.length,page.asks()],[1,[]])
 await page.pass(.1)
 assert.deepEqual([page.streams.length,page.streams[0].readyState],[2,2])
 await page.stream.open()
 assert.deepEqual(page.asks(),[['state',85]])
})
test('a page that is left has no stream and asks nothing, until it is back',async t=>{
 const page=await open(t,{answer:()=>duel(0,{p:[{}]})})
 await page.stream.open()
 page.live.rest()
 page.asks()
 await page.pass(60)
 assert.deepEqual([page.asks(),page.streams.map(s=>s.readyState)],[[],[2]])
 page.live.wake()
 await page.stream.open()
 assert.deepEqual([page.asks().length,page.streams.length],[2,2])
})
test('logging out closes the stream for good',async t=>{
 let state=lobby
 const page=await open(t,{answer:()=>state})
 await page.stream.refuse()
 state={}
 await page.live.call('logout')
 page.asks()
 assert.equal(page.stream.readyState,2)
 await page.pass(60)
 assert.deepEqual([page.asks(),page.streams.length],[[],1])
})

function eventSource(player,tab){
 const source={readyState:0,addEventListener(){},close(){source.res.destroy()}}
 player.visit('/events?tab='+tab).then(({status,res})=>{
  assert.equal(status,200)
  source.res=res
  source.readyState=1;source.onopen()
  res.on('data',text=>{for(let n=String(text).split('data: ').length;n>1;n--)source.onmessage()})
 })
 return source
}
test('two pages finish a fight on what their streams tell them',async t=>{
 const game=await online(t),[ada,bob]=await Promise.all(['ada','bob'].map(game.player))
 const sit=(player,tab,move,slow)=>{
  let live,game,asked=0,picked=-1
  const over=new Promise((done,fail)=>{
   live=createLive({
    ask:async({act,...body})=>{asked++;return {...await player(act,{...body,tab}),streamed:true}},
    show:v=>new Promise(shown=>setTimeout(()=>{game=v.game;shown()},slow)),
    free(){
     if(game?.winner!=null)return done({winner:game.winner,rounds:game.round})
     if(game?.p.length===2&&game.round>picked){picked=game.round;live.call('pick',pick(game,move))}
    },
    failed:fail,stream:()=>eventSource(player,tab)
   })
  })
  return {live,over,get asked(){return asked},leave(){live.rest()}}
 }
 const a=sit(ada,'a',0,25),b=sit(bob,'b',2,5)
 await Promise.all([a.live.call('ranked',{team:TEAM}),b.live.call()])
 await new Promise(done=>setTimeout(done,100))
 b.live.call('ranked',{team:TEAM})
 const ends=await Promise.race([Promise.all([a.over,b.over]),new Promise((_,fail)=>setTimeout(fail,4000,Error('the fight froze')).unref())])
 while(a.live.busy||b.live.busy)await settle()
 a.leave();b.leave()
 assert.deepEqual(ends.map(e=>e.winner),[0,1])
 assert.equal(ends[0].rounds,ends[1].rounds)
 assert(a.asked+b.asked<ends[0].rounds*2*8)
})
