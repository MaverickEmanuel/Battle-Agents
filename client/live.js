// Keeps the page in step with the game: one request at a time, and its answer is on the screen before the next.
// An event stream says when to ask for the state. While there is none, the page asks every few seconds.
// No DOM and no network in here, so tests can run it in Node.
const NEAR=2000,FAR=10000,LATE=2000,RETRY=2000,LONGEST=30000
const OPEN=1,CLOSED=2
// The round on the screen, in a fight against another player. Its clock starts once both pages have shown it.
const roundOf=g=>g?.p.length===2&&g.winner==null&&!g.solo?g.code+':'+g.round:undefined

// ask(body): resolves to the new state. show(state,act): resolves once that is on the screen, which takes seconds
// when a round is played. failed(error,act): there was no answer, or a refusal. free(): nothing is going on any more.
// stream(): opens an EventSource. Only states with `streamed` set get one.
export function createLive({ask,show,failed,free,stream}){
 let state=null,busy=false,again=false,ok=true,heard=0,deadline=null,next
 let source=null,reopen,tries=0
 async function call(act='state',data={}){
  if(busy){
   // Nobody else will ask for the state, so it can't be dropped.
   if(act==='state')again=true
   else setTimeout(call,120,act,data)
   return
  }
  busy=true;again=false
  clearTimeout(next)
  let error=null
  const seen=roundOf(state?.game)
  try{
   const {left,...answer}=await ask({act,...data,seen})
   deadline=left==null?null:Date.now()+left
   await show(answer,act)
   state=answer
  }catch(e){error=e}
  busy=false;ok=!error;heard=Date.now()
  // The answer may have been lost, this page may be behind, or its login may be over. The state tells.
  if(error&&act!=='state')again=true
  follow()
  if(error)failed(error,act)
  free()
  const round=roundOf(state?.game)
  if(again||ok&&round&&round!==seen)call()
 }
 function follow(){
  if(state?.streamed&&!source)connect()
  if(source&&!state.streamed){source.close();source=null;clearTimeout(reopen);tries=0}
  plan()
 }
 function connect(){
  source=stream()
  source.onopen=()=>{tries=0;call()}
  source.onmessage=()=>call()
  // After a lost connection the browser tries again by itself. After any answer that isn't a stream it stops for good:
  // the game is being updated, this login is over, or too many tabs are open.
  source.onerror=()=>{
   plan()
   if(source.readyState!==CLOSED)return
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
   if(source?.readyState===CLOSED){clearTimeout(reopen);connect()}
   call()
  },
  get busy(){return busy},
  // Milliseconds left to pick, or null when there is no clock.
  get left(){return deadline==null?null:deadline-Date.now()}
 }
}
