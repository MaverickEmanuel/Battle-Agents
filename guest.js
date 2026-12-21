import {watchPrompts} from './tracker.js'
const [url,token]=process.argv.slice(2)
if(!url||!token)throw Error('Use the pairing command under Prompt progress in your guest browser.')
let pending=0,sending=false
watchPrompts(n=>{pending+=n})
console.log('Counting new prompts. Press Control-C to stop.')
setInterval(async()=>{
 if(!pending||sending)return
 sending=true
 const n=pending
 try{
 const r=await fetch(new URL('/api',url),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({act:'track',token,n}),signal:AbortSignal.timeout(5000)})
 if(!r.ok)throw Error('Check pairing key')
 pending-=n
 console.log('Synced',n)
 }catch(e){console.error(e.message)}
 finally{sending=false}
},3000)
