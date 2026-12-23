// The game over HTTP: pages and art, who is asking, and what they get back. It opens no port: server.js does that.
import fs from 'node:fs'
import {extname,join,resolve} from 'node:path'
import {award,recordReport,validReport} from '../shared/achievements.js'
import {check,createFights} from './fights.js'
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
async function readBody(req){
 let body=''
 for await(const c of req){body+=c;check(body.length<4096,'Too large')}
 let b
 try{b=JSON.parse(body)}catch{/* refused below */}
 check(b&&typeof b==='object','Invalid request')
 return b
}

// save: the database file. url: the address other players use.
export function createApp({save,url,log=console}){
 const store=openStore(save,{local:true,log:log.log})
 const live=createLive(),fights=createFights({store,listed:true,here:live.has,tell:live.nudge}),timers=[]
 function every(ms,fn){
  const timer=setInterval(()=>{try{fn()}catch(e){log.error(e)}},ms)
  timer.unref()
  timers.push(timer)
 }
 every(1000,fights.tick)
 every(60000,fights.sweep)
 every(25000,live.beat)

 // Whoever plays on this computer is the host. Guests are known by their cookie.
 function whoIs(req){
  if(req.socket.remoteAddress==='127.0.0.1')return store.host
  const key=req.headers.cookie?.match(/(?:^|; )league=([a-f0-9]{32})/)?.[1]
  return key&&key!==store.host&&store.player(key)?key:null
 }
 const checkOrigin=req=>check(!req.headers.origin||req.headers.origin==='http://'+req.headers.host,'Invalid origin')
 function newGuest(){
  const key=id()
  store.addPlayer(key)
  return key
 }
 // The 50 best, plus whoever asks.
 function leaderboard(key){
  const board=store.board(),rank=store.rank(key),{name,wins,score,title}=store.player(key)
  if(!rank||rank>board.length)board.push({name,wins,score,title})
  return {board,rank}
 }
 function rename(key,b,by){
  check(validName(b.name),'Use 2–16 letters, numbers, _ or -')
  check(!b.title||typeof b.title==='string'&&Object.hasOwn(store.player(key).earned,b.title),'Title not earned yet')
  store.update(key,u=>{u.name=b.name;u.title=b.title||''})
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
  return {url,me:store.player(key),local:key===store.host,...fights.view(key)}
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
   b.reports.forEach(r=>recordReport(u,r))
   earned=award(u).map(a=>a.id)
   if(named)u.batches=Object.fromEntries([...Object.entries(u.batches).filter(([k])=>k!==b.from),[b.from,b.batch]].slice(-20))
  })
  live.nudge([key])
  return {earned}
 }
 async function api(req,res){
  check(req.headers['content-type']==='application/json','Invalid request')
  checkOrigin(req)
  const b=await readBody(req)
  if(b.act==='track')return track(b)
  const key=whoIs(req)??newGuest()
  if(key!==store.host)res.setHeader('Set-Cookie','league='+key+'; HttpOnly; SameSite=Strict; Max-Age=31536000')
  return play(key,b)
 }
 function events(req,res){
  checkOrigin(req)
  const key=whoIs(req)
  check(key,'Log in to do that',401)
  live.open(key,new URLSearchParams(req.url.split('?')[1]).get('tab'),res)
  fights.back(key)
 }
 function json(res,status,body){
  res.statusCode=status
  res.setHeader('Content-Type','application/json')
  res.end(JSON.stringify(body))
 }
 async function handler(req,res){
  try{
   res.setHeader('Cache-Control','no-store')
   const path=req.url.split('?')[0],get=req.method==='GET'
   if(path==='/health')return res.end('battle-agents-v2')
   const hit=get?asset(path):null
   if(hit){
    res.setHeader('Content-Type',hit.type)
    if(hit.cache)res.setHeader('Cache-Control',hit.cache)
    return res.end(fs.readFileSync(hit.file))
   }
   if(get&&path==='/events')return events(req,res)
   check(path==='/api'&&req.method==='POST','Invalid request')
   json(res,200,await api(req,res))
  }catch(e){json(res,e.status??400,{error:e.message})}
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
