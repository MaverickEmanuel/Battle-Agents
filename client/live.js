// Keeps the page in step with the game: one request at a time, and its answer is on the screen before the next.
// An event stream says when to ask for the state. While there is none, the page asks every few seconds.
// No DOM and no network in here, so tests can run it in Node.
const NEAR=2000,FAR=10000,LATE=2000,RETRY=2000,LONGEST=30000
// After a lost answer the page asks this often every NEAR ms, so it is back soon after the game is.
const HASTY=15
// The game says something on every stream each 10 seconds. After this long without a word, the connection is dead,
// although the browser may still call it open.
const SILENCE=25000
const OPEN=1,CLOSED=2
const roundOf=g=>g?.p.length===2&&g.winner==null&&!g.solo?g.code+':'+g.round:undefined

// ask(body): resolves to the new state. show(state,act): resolves once that is on the screen, which takes seconds
// when a round is played. failed(error,act): there was no answer, or a refusal. free(): nothing is going on any more.
// stream(): opens an EventSource. Only states with `streamed` set get one.
// missed(open): a pick never got there, although it was sent twice or its round is over. open: there is still time to pick.
export function createLive({ask,show,failed,free,stream,missed}){
 let state=null,busy=null,again=false,misses=0,heard=0,deadline=null,next
 // A pick without an answer: {pick, twice}. Nothing else is ever sent again.
 let lost=null
 let source=null,reopen,tries=0,silent,spoke=0
 const queue=[]
 async function call(act='state',data={}){
  if(busy){
   if(act==='state')again=true
   else{
    // Pressed twice is meant once. Only of teams, the last one counts.
    const same=queue.find(q=>q[0]===act)
    if(same&&act==='team')same[1]=data
    else if(!same&&(act!==busy||act==='team'))queue.push([act,data])
   }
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
   if(act==='pick')lost=null
   if(lost)resend()
  }catch(e){
   error=e
   if(act==='pick')lost=e.refused?null:{pick:data,twice:lost?.pick===data}
  }
  busy=null;misses=error?misses+1:0;heard=Date.now()
  // The answer may have been lost, this page may be behind, or its login may be over. The state tells.
  if(error&&act!=='state')again=true
  follow()
  if(error)failed(error,act)
  free()
  const round=roundOf(state?.game)
  if(queue.length)call(...queue.shift())
  else if(again||!misses&&round&&round!==seen)call()
 }
 // The game takes one pick a round, so one that did get there can't count twice.
 function resend(){
  const {pick,twice}=lost,g=state.game?.code===pick.code?state.game:null,open=g?.winner==null&&g?.round===pick.round,arrived=g?.round===pick.round&&!!g.mine
  if(open&&!arrived&&!twice)return queue.some(q=>q[0]==='pick')||queue.unshift(['pick',pick])
  lost=null
  const played=g?.log[pick.round]?.picks[0]
  if(!arrived&&(open||!played||played.auto))missed(open)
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
  const g=state?.game,quiet=!misses&&(!state?.streamed||source.readyState===OPEN),now=Date.now()
  // Counted from the last answer, because a stream that keeps failing comes by here every time.
  const at=!quiet?heard+((misses?misses<=HASTY:g&&g.winner==null)?NEAR:FAR):deadline==null?null:Math.max(deadline,now)+LATE
  if(at!=null)next=setTimeout(call,Math.max(0,at-now))
 }
 return {
  call,
  wake(){
   if(!misses&&!state?.streamed)return
   if(source&&(source.readyState===CLOSED||Date.now()-spoke>SILENCE))connect()
   call()
  },
  // The page is being left. The browser may keep it to come back to, and an open stream would tell the game that its
  // player is still here.
  rest,
  // The player has started to choose again.
  forget(){lost=null},
  get busy(){return busy},
  // Something the player did is on its way, or waits for its turn.
  get sending(){return queue.length>0||!!busy&&busy!=='state'},
  get left(){return deadline==null?null:deadline-Date.now()}
 }
}
