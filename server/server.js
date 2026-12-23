// Starts the game: reads the settings, opens the port and counts what the host uses.
import http from 'node:http'
import os from 'node:os'
import {resolve} from 'node:path'
import {createApp} from './app.js'
import {watchUsage} from './tracker.js'
const {env}=process
process.chdir(resolve(import.meta.dirname,'..'))
const lan=Object.entries(os.networkInterfaces()).sort(([a],[b])=>Number(b.startsWith('en'))-Number(a.startsWith('en'))).flatMap(([,list])=>list).find(n=>n.family==='IPv4'&&!n.internal)?.address||'localhost'
const wanted=Number(env.PORT||4321)
let app
const server=http.createServer((req,res)=>app.handler(req,res)).on('error',err=>{
 console.error('Battle Agents could not start on port '+wanted+' ('+err.code+').')
 process.exitCode=1
}).listen(wanted,'0.0.0.0',()=>{
 // The database waits for the port. A second start while an older game still runs must not copy its save.json: what
 // that game saves afterwards would be left behind.
 const {port}=server.address(),url='http://'+lan+':'+port
 try{app=createApp({save:env.SAVE||'save.db',url})}catch(e){console.error(e.message);process.exit(1)}
 if(!env.TEST_GAME)watchUsage(app.credit,{since:app.trackedSince()})
 console.log('Host http://127.0.0.1:'+port+'   Friends '+url)
})
// Pages come back by themselves once the game is up again.
function stop(){
 const quit=()=>{app?.close();process.exit(0)}
 app?.hangUp()
 server.close(quit)
 // Whoever is still connected by then doesn't hold it up.
 setTimeout(quit,3000)
}
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,stop)
