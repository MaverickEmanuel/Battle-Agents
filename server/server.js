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
const refuse=message=>{console.error(message);process.exit(1)}
// Online play is on when the game knows its public address.
function online(){
 if(!env.PUBLIC_URL)return null
 const missing=['GITHUB_CLIENT_ID','GITHUB_CLIENT_SECRET'].filter(k=>!env[k])
 if(missing.length)refuse('PUBLIC_URL is set, so this is an online game. Players log in with GitHub, which also needs '+missing.join(' and ')+'.')
 if(!/^https?:$/.test(URL.parse(env.PUBLIC_URL)?.protocol))refuse('PUBLIC_URL must be a full address, such as https://play.example.com')
 return {url:new URL(env.PUBLIC_URL).origin,github:{clientId:env.GITHUB_CLIENT_ID,clientSecret:env.GITHUB_CLIENT_SECRET,url:env.GITHUB_URL||'https://github.com',apiUrl:env.GITHUB_API_URL||'https://api.github.com'},ipHeader:env.IP_HEADER}
}
const hosted=online()
let app
const patience={
 // A proxy keeps connections open to use them again. Node's 5 seconds can end one just as a new request comes in.
 keepAliveTimeout:120000,
 // Nobody holds a place by sending slowly. Node ignores this for unfinished bodies if it is set after the server is made.
 requestTimeout:15000,headersTimeout:15000,connectionsCheckingInterval:5000
}
const server=http.createServer(patience,(req,res)=>app.handler(req,res)).on('error',err=>{
 console.error('Battle Agents could not start on port '+wanted+' ('+err.code+').')
 process.exitCode=1
}).listen(wanted,'0.0.0.0',()=>{
 // The database waits for the port. A second start while an older game still runs must not copy its save.json: what
 // that game saves afterwards would be left behind.
 const {port}=server.address(),url='http://'+lan+':'+port
 try{app=createApp({save:env.SAVE||'save.db',url,...hosted})}catch(e){refuse(e.message)}
 if(hosted)return console.log('Battle Agents is online at '+hosted.url+', on port '+port)
 if(!env.TEST_GAME)watchUsage(app.credit,{since:app.trackedSince()})
 console.log('Host http://127.0.0.1:'+port+'   Friends '+url)
})
// Nobody holds a place by not reading what they asked for. Event streams say something every 25 seconds.
server.timeout=60000
// Pages come back by themselves once the game is up again.
function stop(){
 const quit=()=>{app?.close();process.exit(0)}
 app?.hangUp()
 server.close(quit)
 // Whoever is still connected by then doesn't hold it up.
 setTimeout(quit,3000)
}
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,stop)
