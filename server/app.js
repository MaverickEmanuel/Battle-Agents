// The game over HTTP: pages and art, who is asking, and what they get back. It opens no port: server.js does that.
import fs from 'node:fs'
import {extname,join,resolve} from 'node:path'
import {award,recordReport,validReport} from '../shared/achievements.js'
import {createAccounts} from './accounts.js'
import {check,createFights} from './fights.js'
import {createLimiter,networkOf} from './limits.js'
import {createLive} from './live.js'
import {id,isId,validName} from './save.js'
import {openStore} from './store.js'
const root=resolve(import.meta.dirname,'..')
const types={'.js':'text/javascript','.css':'text/css','.ttf':'font/ttf','.html':'text/html; charset=utf-8'}
// The fighters' art is the one thing served from assets/, and only these three folders of it.
const art=/^\/sprites\/(?:clawd|codex|spark)\/[a-z0-9]+(?:\.[a-z0-9]+)*\.(png|json)$/
// Browser files live in client/ and shared/. Nothing else (tests, server code, save.db) is ever served.
function asset(path){
 const picture=path.match(art)
 if(picture){
  const file=join(root,'assets',path)
  return fs.existsSync(file)?{file,type:picture[1]==='png'?'image/png':'application/json',cache:'max-age=3600'}:null
 }
 if(path==='/')path='/index.html'
 const type=types[extname(path)]
 if(!type||path.includes('..')||path.endsWith('.test.js'))return null
 const f=join(root,path.startsWith('/shared/')?'':'client',path)
 return fs.existsSync(f)?{file:f,type}:null
}
// Kept in memory, so that many slow downloads share one copy.
const files=new Map()
function load(file){
 const {size,mtimeMs}=fs.statSync(file),tag='"'+size.toString(36)+'-'+Math.trunc(mtimeMs).toString(36)+'"'
 if(files.get(file)?.tag!==tag)files.set(file,{tag,body:fs.readFileSync(file)})
 return files.get(file)
}
// Trackers catch up after a long break, but not on days nobody can have worked. Each day is kept, so that caps the list.
const isRecent=(day,now=Date.now())=>day<=new Date(now+864e5).toISOString().slice(0,10)&&day>=new Date(now-366*864e5).toISOString().slice(0,10)
async function readBody(req){
 let body=''
 for await(const c of req){body+=c;check(body.length<4096,'Too large')}
 let b
 try{b=JSON.parse(body)}catch{/* refused below */}
 check(b&&typeof b==='object','Invalid request')
 return b
}

// save: the database file. url: the address other players use.
// github: online play, where players are GitHub accounts. Without it this is a game on someone's own computer.
// ipHeader: where a proxy in front of an online game puts the visitor's address.
export function createApp({save,url,github,ipHeader,log=console}){
 const online=!!github,store=openStore(save,{local:!online,log:log.log})
 const accounts=online&&createAccounts({store,url,github,log})
 const live=createLive(),fights=createFights({store,listed:!online,here:live.has,tell:live.nudge}),timers=[]
 function every(ms,fn){
  const timer=setInterval(()=>{try{fn()}catch(e){log.error(e)}},ms)
  timer.unref()
  timers.push(timer)
 }
 const headers=!online?{}:{
  'X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin',
  'Content-Security-Policy':"frame-ancestors 'none'; base-uri 'none'; object-src 'none'",
  ...(url.startsWith('https:')&&{'Strict-Transport-Security':'max-age=31536000'})
 }
 // A fight takes about 7 requests a round, so a player never gets near this. Many visitors can share one address.
 const playing=createLimiter({burst:120,rate:10}),loggingIn=createLimiter({burst:60,rate:1}),renaming=createLimiter({burst:5,rate:.1})
 const limit=(take,key)=>check(!online||take(key),'Too many requests. Wait a moment and try again.',429)
 const addressOf=req=>networkOf(ipHeader&&req.headers[ipHeader.toLowerCase()]||req.socket.remoteAddress)
 every(1000,fights.tick)
 every(60000,fights.sweep)
 every(60000,store.forgetSessions)
 every(25000,live.beat)

 // Online only a session counts: behind a proxy, everyone's requests can come from this same computer.
 // Otherwise whoever plays on this computer is the host, and guests are known by their cookie.
 function whoIs(req){
  if(online)return accounts.playerOf(req)
  if(req.socket.remoteAddress==='127.0.0.1')return store.host
  const key=req.headers.cookie?.match(/(?:^|; )league=([a-f0-9]{32})/)?.[1]
  return key&&key!==store.host&&store.player(key)?key:null
 }
 const checkOrigin=req=>check(!req.headers.origin||req.headers.origin===(online?url:'http://'+req.headers.host),'Invalid origin')
 function newGuest(){
  const key=id()
  store.addPlayer(key)
  return key
 }
 // The 50 best. Among friends whoever asks is always on it.
 function leaderboard(key){
  const board=store.board(),rank=key&&store.rank(key)
  if(!online&&(!rank||rank>board.length)){
   const {name,wins,score,title}=store.player(key)
   board.push({name,wins,score,title})
  }
  return {board,rank}
 }
 function rename(key,b,by){
  // Every page that shows this name asks for news, on its own player's allowance.
  limit(renaming,key)
  check(validName(b.name),'Use 2–16 letters, numbers, _ or -')
  check(!b.title||typeof b.title==='string'&&Object.hasOwn(store.player(key).earned,b.title),'Title not earned yet')
  check(!online||!store.nameTaken(b.name,key),'That name is taken')
  store.update(key,u=>{
   u.name=b.name;u.title=b.title||''
   if(online)u.named=true
  })
  live.nudge(fights.audience(key),by)
 }
 function play(key,b){
  const by={id:key,tab:b.tab}
  if(b.act==='board')return leaderboard(key)
  if(b.act==='name')rename(key,b,by)
  // The tutorial fight runs in the browser. All the server keeps is that this player has had it.
  if(b.act==='tutored'){
   store.update(key,u=>{u.tutored=true})
   live.nudge([key],by)
  }
  fights.act(key,b)
  return {...(online&&{online}),url,me:store.player(key),local:key===store.host,...fights.view(key)}
 }
 // Without an account you can look at the leaderboard, and that is all.
 function visit(b){
  if(b.act==='board')return leaderboard(null)
  check(b.act==='state','Log in to do that',401)
  return {online,signedOut:true,url}
 }
 function logout(key,req,res){
  live.end(key,accounts.sessionOf(req))
  accounts.logout(req,res)
  return visit({act:'state'})
 }
 // Counts from a tracker on a guest's own computer.
 function track(b){
  const key=isId(b.token)&&store.byTracker(b.token)
  check(key&&key!==store.host,'Invalid tracker')
  // Newer trackers name themselves and each batch. A batch we already counted is only confirmed, and
  // one without reports is the tracker asking whether we can tell.
  const named=isId(b.from)&&isId(b.batch)
  if(named&&(!b.reports||store.player(key).batches[b.from]===b.batch))return {earned:[]}
  check(Array.isArray(b.reports)&&b.reports.length&&b.reports.length<=20&&b.reports.every(validReport),'Update Battle Agents on this computer, then start the tracker again')
  let earned
  store.update(key,u=>{
   b.reports.filter(r=>isRecent(r.day)).forEach(r=>recordReport(u,r))
   earned=award(u).map(a=>a.id)
   if(named)u.batches=Object.fromEntries([...Object.entries(u.batches).filter(([k])=>k!==b.from),[b.from,b.batch]].slice(-20))
  })
  live.nudge([key])
  return {earned}
 }
 async function api(req,res){
  check(req.headers['content-type']==='application/json','Invalid request')
  checkOrigin(req)
  const known=whoIs(req)
  limit(playing,known??addressOf(req))
  const b=await readBody(req)
  if(b.act==='track')return track(b)
  const key=known??(online?null:newGuest())
  if(!key)return visit(b)
  if(online&&b.act==='logout')return logout(key,req,res)
  if(!online&&key!==store.host)res.setHeader('Set-Cookie','league='+key+'; HttpOnly; SameSite=Strict; Max-Age=31536000')
  return play(key,b)
 }
 const query=req=>new URLSearchParams(req.url.split('?')[1])
 function events(req,res){
  checkOrigin(req)
  const key=whoIs(req)
  limit(playing,key??addressOf(req))
  check(key,'Log in to do that',401)
  live.open(key,query(req).get('tab'),res,online&&accounts.sessionOf(req))
  fights.back(key)
 }
 function json(res,status,body){
  res.statusCode=status
  res.setHeader('Content-Type','application/json')
  res.end(JSON.stringify(body))
 }
 async function handler(req,res){
  const path=req.url.split('?')[0],get=req.method==='GET'
  try{
   res.setHeader('Cache-Control','no-store')
   for(const [k,v] of Object.entries(headers))res.setHeader(k,v)
   if(path==='/health')return res.end('battle-agents-v2')
   // Logins and moves only work at the public address, so a link to an older one goes there.
   if(online&&get&&(path==='/'||path==='/login')&&req.headers.host!==new URL(url).host){
    res.statusCode=302
    res.setHeader('Location',url+req.url)
    return res.end()
   }
   const hit=get?asset(path):null
   if(hit){
    const {tag,body}=load(hit.file)
    res.setHeader('Content-Type',hit.type)
    // The browser asks each time, but only gets a file again when it has changed. A proxy that packs files marks tags with W/.
    res.setHeader('Cache-Control',hit.cache??'no-cache')
    res.setHeader('ETag',tag)
    if(req.headers['if-none-match']?.replace(/^W\//,'')===tag){res.statusCode=304;return res.end()}
    return res.end(body)
   }
   if(get&&path==='/events')return events(req,res)
   if(online&&get&&/^\/login(\/callback)?$/.test(path)){
    limit(loggingIn,addressOf(req))
    return path==='/login'?accounts.login(res,query(req).get('room')):await accounts.finish(req,res,query(req))
   }
   check(path==='/api'&&req.method==='POST','Invalid request')
   json(res,200,await api(req,res))
  }catch(e){
   if(e.status)return json(res,e.status,{error:e.message})
   // Only the path: what follows it can hold a login code. A reset is the visitor hanging up.
   if(e.code!=='ECONNRESET')log.error(req.method+' '+path+' failed. '+e.stack)
   if(res.headersSent)return res.destroy()
   json(res,500,{error:'Something went wrong. Try again.'})
  }
 }
 // What the host used on this computer. The time is saved with it, so the next start carries on from there.
 function credit(reports,at){
  store.transaction(()=>{
   store.update(store.host,u=>{
    reports.forEach(r=>recordReport(u,r))
    award(u)
   })
   store.setMeta('trackedAt',at)
  })
  live.nudge([store.host])
 }
 function trackedSince(){
  if(!store.meta('trackedAt'))store.setMeta('trackedAt',Date.now())
  return Number(store.meta('trackedAt'))
 }
 function close(){
  timers.forEach(clearInterval)
  live.close()
  store.close()
 }
 return {handler,credit,trackedSince,hangUp:live.close,close}
}
