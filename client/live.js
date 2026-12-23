// Keeps the page in step with the game: one request at a time, and its answer is on the screen before the next.
// An event stream says when to ask for the state. While there is none, the page asks every few seconds.
// No DOM and no network in here, so tests can run it in Node.
const NEAR=2000,FAR=10000,LATE=2000,RETRY=2000,LONGEST=30000
// The game says something on every stream each 10 seconds. After this long without a word, the connection is dead,
// although the browser may still call it open.
const SILENCE=25000
const OPEN=1,CLOSED=2
// The round on the screen, in a fight against another player. Its clock starts once both pages have shown it.
const roundOf=g=>g?.p.length===2&&g.winner==null&&!g.solo?g.code+':'+g.round:undefined

// ask(body): resolves to the new state. show(state,act): resolves once that is on the screen, which takes seconds
// when a round is played. failed(error,act): there was no answer, or a refusal. free(): nothing is going on any more.
// stream(): opens an EventSource. Only states with `streamed` set get one.
export function createLive({ask,show,failed,free,stream}){
 let state=null,busy=null,again=false,ok=true,heard=0,deadline=null,next
 let source=null,reopen,tries=0,silent,spoke=0
 // What the player did while another request was running. A second press of the same button is dropped.
 const queue=[]
 async function call(act='state',data={}){
  if(busy){
   // Nobody else will ask for the state, so it can't be dropped.
   if(act==='state')again=true
   else if(act!==busy&&!queue.some(q=>q[0]===act))queue.push([act,data])
   return
  }
  busy=act;again=false
  clearTimeout(next)
  let error=null
  const seen=roundOf(state?.game)
  try{
   const {left,...answer}=await ask({act,...data,seen})
   deadline=left==null?null:Date.now()+left
   await show(answer,act)
   state=answer
  }catch(e){error=e}
  busy=null;ok=!error;heard=Date.now()
  // The answer may have been lost, this page may be behind, or its login may be over. The state tells.
  if(error&&act!=='state')again=true
  follow()
  if(error)failed(error,act)
  free()
  const round=roundOf(state?.game)
  if(queue.length)call(...queue.shift())
  else if(again||ok&&round&&round!==seen)call()
 }
 function follow(){
  if(state?.streamed&&!source)connect()
  if(source&&!state.streamed){rest();source=null;tries=0}
  plan()
 }
 function hear(){
  spoke=Date.now()
  clearTimeout(silent)
  silent=setTimeout(connect,SILENCE)
 }
 function rest(){
  for(const timer of [next,reopen,silent])clearTimeout(timer)
  source?.close()
 }
 function connect(){
  clearTimeout(reopen)
  source?.close()
  source=stream()
  hear()
  source.onopen=()=>{tries=0;hear();call()}
  source.onmessage=()=>{hear();call()}
  source.addEventListener('beat',hear)
  // After a lost connection the browser tries again by itself. After any answer that isn't a stream it stops for good:
  // the game is being updated, this login is over, or too many tabs are open.
  source.onerror=()=>{
   plan()
   if(source.readyState!==CLOSED)return
   clearTimeout(silent)
   if(!tries)call()
   reopen=setTimeout(connect,Math.min(LONGEST,RETRY*2**tries++))
  }
 }
 function plan(){
  clearTimeout(next)
  const g=state?.game,quiet=ok&&(!state?.streamed||source.readyState===OPEN),now=Date.now()
  // Counted from the last answer, because a stream that keeps failing comes by here every time.
  const at=!quiet?heard+(!state||g&&g.winner==null?NEAR:FAR):deadline==null?null:Math.max(deadline,now)+LATE
  if(at!=null)next=setTimeout(call,Math.max(0,at-now))
 }
 return {
  call,
  // The page is being looked at again, or the network is back.
  wake(){
   if(ok&&!state?.streamed)return
   if(source&&(source.readyState===CLOSED||Date.now()-spoke>SILENCE))connect()
   call()
  },
  // The page is being left. The browser may keep it to come back to, and an open stream would tell the game that its
  // player is still here.
  rest,
  // What is being asked or shown right now, or null.
  get busy(){return busy},
  // Milliseconds left to pick, or null when there is no clock.
  get left(){return deadline==null?null:deadline-Date.now()}
 }
}
