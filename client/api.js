// The only file that talks to the server.
// Other computers open the page over plain http, where crypto.randomUUID() is missing.
const tab=Math.random().toString(36).slice(2)
export const stream=()=>new EventSource('/events?tab='+tab)
// Fails with an Error whose message can be shown to the player.
export async function post(body){
 let answer,v
 try{
  answer=await fetch('/api',{signal:AbortSignal.timeout(5000),method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,tab})})
  v=await answer.json()
 }catch{throw Error('No answer from the game. Try again.')}
 if(!answer.ok)throw Error(v.error)
 return v
}
