// The game over HTTP: pages and art, who is asking, and what they get back. It opens no port: server.js does that.
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import {isIP} from 'node:net'
import {hostname} from 'node:os'
import {extname,join,resolve} from 'node:path'
import {gzipSync} from 'node:zlib'
import {COUNTRIES} from '../shared/countries.js'
import {dayOf} from '../shared/days.js'
import {isEmote,PAUSE} from '../shared/emotes.js'
import {validReport} from '../shared/harnesses.js'
import {countryOpens,NAME_RULE,setCountry,validName} from '../shared/player.js'
import {isOpen,recordReport,upgrade,upgradeProblem} from '../shared/rewards.js'
import {KEEP} from '../shared/settings.js'
import {createAccounts} from './accounts.js'
import {check,createFights} from './fights.js'
import {createLimiter,createPlaces,networkOf} from './limits.js'
import {createLive} from './live.js'
import {id,isId} from './save.js'
import {openStore} from './store.js'
const SYSTEMS=['darwin','linux','win32']
const OUTDATED='Update SwarmBrawl on this computer. The Connect page of the game shows how.'
const root=fs.realpathSync.native(resolve(import.meta.dirname,'..'))
const types={'.js':'text/javascript','.css':'text/css','.ttf':'font/ttf','.html':'text/html; charset=utf-8'}
// The fighters' art is the one thing served from assets/, and only these three folders of it.
const art=/^\/sprites\/(?:clawd|codex|spark)\/[a-z0-9]+(?:\.[a-z0-9]+)*\.(png|json)$/
// The disk of a Mac or a Windows computer also finds a file under its name in other capitals.
function isFile(file){
 try{return fs.realpathSync.native(file)===file}catch{return false}
}
// Browser files live in client/ and shared/. Nothing else (tests, server code, save.db) is ever served.
function asset(path){
 const picture=path.match(art)
 if(picture){
  const file=join(root,'assets',path)
  return isFile(file)?{file,type:picture[1]==='png'?'image/png':'application/json',cache:'max-age=3600'}:null
 }
 if(path==='/')path='/index.html'
 const type=types[extname(path)]
 if(!type||path.includes('..')||path.endsWith('.test.js'))return null
 const f=join(root,path.startsWith('/shared/')?'':'client',path)
 return isFile(f)?{file:f,type}:null
}
const files=new Map()
function load(file){
 const {size,mtimeMs}=fs.statSync(file),tag='"'+size.toString(36)+'-'+Math.trunc(mtimeMs).toString(36)+'"'
 if(files.get(file)?.tag!==tag)files.set(file,{tag,body:fs.readFileSync(file)})
 return files.get(file)
}
const TEXT=/javascript|css|html|json/ // what gets much smaller when it is packed
const takesGzip=req=>/(?:^|,)\s*gzip\s*(?:;\s*q=(?!0(?:\.0*)?\s*(?:,|$))|,|$)/i.test(req.headers['accept-encoding']??'')
// The page has one script of its own. Every other one has to be a file of the game, so text that slips into a page can't run.
// Restart the game after changing it.
const boot=createHash('sha256').update(fs.readFileSync(join(root,'client/index.html'),'utf8').replaceAll('\r\n','\n').match(/<script id="boot">([^]*?)<\/script>/)[1]).digest('base64')
// The names of this computer itself.
const own=hostname().toLowerCase(),ownNames=['localhost','127.0.0.1','0.0.0.0',own,own.split('.')[0]+'.local']
const nameIn=req=>(req.headers.host??'localhost').replace(/:\d+$/,'').replace(/^\[|\]$/g,'').toLowerCase()
// Another website can lead a name of its own to this computer, but not an address. A router may add an ending to our name.
const isOurs=name=>!!isIP(name)||name==='localhost'||name.split('.')[0]===own.split('.')[0]
async function readBody(req){
 let body=''
 for await(const c of req){body+=c;check(body.length<4096,'Too large')}
 let b
 try{b=JSON.parse(body)}catch{/* refused below */}
 check(typeof b?.act==='string','Invalid request')
 return b
}

export function createApp({save,url,github,allows,ipHeader,log=console}){
 const online=!!github,store=openStore(save,{local:!online,log:log.log})
 const accounts=online&&createAccounts({store,url,github,allows,log})
 const live=createLive(),fights=createFights({store,listed:!online,here:live.has,tell:live.nudge}),timers=[]
 function every(ms,fn){
  const timer=setInterval(()=>{try{fn()}catch(e){log.error(e)}},ms)
  timer.unref()
  timers.push(timer)
 }
 const headers={
  'X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin',
  'Content-Security-Policy':"script-src 'self' 'sha256-"+boot+"'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'",
  ...(url.startsWith('https:')&&{'Strict-Transport-Security':'max-age=31536000'})
 }
 // A fight takes about 7 requests a round, so a player never gets near this. Many visitors can share one address.
 // Requests and new keys are counted by session, so one login can't use up what the player needs to end it.
 const playing=createLimiter({burst:120,rate:10}),loggingIn=createLimiter({burst:60,rate:1}),renaming=createLimiter({burst:5,rate:.1})
 const rekeying=createLimiter({burst:5,rate:.1})
 // Each of these makes the game ask GitHub, which limits how often it answers.
 const finishing=createLimiter({burst:30,rate:.2})
 // A room's code is short enough to guess for someone who may try without end.
 const joining=createLimiter({burst:20,rate:.1})
 // A little faster than the page lets a player send emotes.
 const emoting=createLimiter({burst:4,rate:1250/PAUSE})
 // In bytes. A first visit loads about 0.4 MB, so a school or an office can share one address. Without an end, this rate is
 // 52 GB a month, and traffic costs money.
 const loading=createLimiter({burst:100e6,rate:20e3,more:4})
 const meeting=createLimiter({burst:30,rate:.1})
 // Requests that are still open, each of which holds a connection. A first visit asks for about 40 files at once, but the
 // game is done with each of them in a moment.
 const open=createPlaces(100,300)
 const within=ok=>check(ok,'Too many requests. Wait a moment and try again.',429)
 const limit=(take,key,cost)=>within(!online||take(key,cost))
 const addressOf=req=>networkOf(ipHeader&&req.headers[ipHeader.toLowerCase()]||req.socket.remoteAddress)
 // A place is held until the body is here and the answer is out, or the connection is gone: Node doesn't end a request that
 // was answered before its body came and then hung up. Without a socket, an answer has to wait for the one before it. No
 // browser or proxy asks like that, so a connection has one place at most.
 function enter(req,res){
  if(!online)return ()=>{}
  const {socket}=req,free=res.socket&&open(addressOf(req))
  if(!free)res.setHeader('Connection','close')
  within(free)
  let waiting=2
  const leave=()=>{socket.off('close',leave);free()}
  for(const side of [req,res])side.once('close',()=>{--waiting||leave()})
  socket.once('close',leave)
  return leave
 }
 every(1000,fights.tick)
 every(60000,fights.sweep)
 every(60000,store.forget)
 every(1000,live.beat)

 // Online only a session counts: behind a proxy, everyone's requests can come from this same computer.
 // Otherwise whoever plays on this computer is the host, and guests are known by their cookie.
 function whoIs(req){
  if(online)return accounts.playerOf(req)
  if(req.socket.remoteAddress==='127.0.0.1'&&ownNames.includes(nameIn(req)))return store.host
  const key=req.headers.cookie?.match(/(?:^|; )league=([a-f0-9]{32})/)?.[1]
  return key&&key!==store.host&&store.player(key)?key:null
 }
 function checkOrigin(req){
  check(online||isOurs(nameIn(req)),'Open this game at '+url)
  check(!req.headers.origin||req.headers.origin===(online?url:'http://'+req.headers.host),'Invalid origin')
 }
 const askerOf=req=>online&&whoIs(req)?accounts.sessionOf(req):addressOf(req)
 function newGuest(req){
  within(meeting(req.socket.remoteAddress))
  const key=id()
  store.addPlayer(key)
  return key
 }
 const checkCountry=country=>check(country===''||COUNTRIES.includes(country),'Unknown country')
 function leaderboard({country=''},key,from){
  checkCountry(country)
  const board=store.board(country,key)
  limit(loading,from,JSON.stringify(board).length)
  return board
 }
 function rename(key,b,by){
  limit(renaming,key)
  check(validName(b.name),NAME_RULE)
  check(!b.title||typeof b.title==='string'&&Object.hasOwn(store.player(key).earned,b.title),'Title not earned yet')
  check(!online||!store.nameTaken(b.name,key),'That name is taken')
  if(b.country!==undefined)checkCountry(b.country)
  store.update(key,u=>{
   check(b.country===undefined||setCountry(u,b.country,Date.now()),'You can change your country again on '+dayOf(countryOpens(u)))
   u.name=b.name;u.title=b.title||''
   if(online)u.named=true
  })
  live.nudge(fights.audience(key),by)
 }
 function play(key,b,session){
  const by={id:key,tab:b.tab}
  if(b.act==='join'||b.act==='invite')limit(joining,key)
  if(b.act==='emote')return emote(key,b)
  if(b.act==='history')return {history:store.history(key)}
  if(b.act==='invite')return {host:fights.hostOf(b.code)}
  if(b.act==='name')rename(key,b,by)
  if(b.act==='upgrade')improve(key,b,by)
  if(b.act==='newkey')newKey(key,by,session)
  // The tutorial fight runs in the browser. All the server keeps is that this player has had it.
  if(b.act==='tutored'){
   store.update(key,u=>{u.tutored=true})
   live.nudge([key],by)
  }
  fights.act(key,b)
  // closed: only players on a list can log in. The page may know that there is a list, but not who is on it.
  return {...(online&&{online,closed:!allows('*')}),url,me:store.player(key),local:key===store.host,...fights.view(key)}
 }
 // Nothing of it is kept.
 function emote(key,b){
  limit(emoting,key)
  check(isEmote(b.emote),'Unknown emote')
  live.emote(fights.facing(key,b.code),{code:b.code,emote:b.emote})
  return {ok:true}
 }
 function visit(b,from){
  if(b.act==='invite'){
   limit(joining,from)
   return {host:fights.hostOf(b.code)}
  }
  check(b.act==='state','Log in to do that',401)
  return {online,signedOut:true,url,closed:!allows('*')}
 }
 function logout(key,req,res){
  const mine=accounts.sessionOf(req)
  live.end(key,session=>session===mine)
  accounts.logout(req,res)
  return visit({act:'state'})
 }
 function improve(key,{agent,to},by){
  store.update(key,u=>{
   const problem=upgradeProblem(u,agent,to)
   check(!problem,problem)
   upgrade(u,agent,to,Date.now())
  })
  live.nudge([key],by)
 }
 // Whatever still has the old key can't report any more, and a lost computer that is still logged in can't read the new one.
 // The logs are free for whichever computer connects next.
 function newKey(key,by,mine){
  limit(rekeying,mine||key)
  store.transaction(()=>{
   store.update(key,u=>{u.tracker=id();u.computers={}})
   store.dropLogs(key)
   if(online)store.endOtherSessions(key,mine)
  })
  if(online)live.end(key,session=>session!==mine)
  live.nudge([key],by)
 }
 // What the plugin on one of a player's computers says. from: that computer. batch: the name of these reports, so when the
 // answer got lost they can be sent again and still count once.
 function track({token,from,os,hello,batch,reports}){
  const {id:key,...account}=isId(token)&&store.byTracker(token)||{}
  check(key&&(!online||accounts.mayPlay(account)),'This connection key is not valid any more. Copy the command from the Connect page again.')
  check(key!==store.host,'The game counts its own computer by itself.')
  check(isId(from)&&typeof os==='string'&&(hello||isId(batch)),OUTDATED)
  const {name,created,computers:{[from]:before}}=store.player(key)
  if(!hello&&before?.batch===batch)return {ok:true,name}
  check(hello||Array.isArray(reports)&&reports.length&&reports.length<=20,OUTDATED)
  store.transaction(()=>store.update(key,u=>{
   const now=Date.now()
   // One the game doesn't know, such as a tool from a newer plugin, is left out. Refusing it would hold up the rest for good.
   if(!hello)for(const r of reports)if(validReport(r)&&r.log&&isOpen(r.day,now,created)&&store.claimLog(key,r.log,from))recordReport(u,r,now,created)
   const others=Object.entries(u.computers).filter(([k])=>k!==from).sort(([,a],[,b])=>b.at-a.at)
   u.computers=Object.fromEntries([[from,{os:SYSTEMS.includes(os)?os:'',at:now,batch:hello?before?.batch:batch}],...others].slice(0,KEEP.computers))
  }))
  live.nudge([key])
  return {ok:true,name}
 }
 async function api(req,res){
  check(req.headers['content-type']==='application/json','Invalid request')
  checkOrigin(req)
  limit(playing,askerOf(req))
  const b=await readBody(req)
  if(b.act==='track')return track(b)
  // Asked again: the rest of a request can take its time, and the session may have ended meanwhile.
  const key=whoIs(req)??(online?null:newGuest(req))
  if(!online&&key!==store.host)res.setHeader('Set-Cookie','league='+key+'; HttpOnly; SameSite=Strict; Max-Age=31536000')
  if(b.act==='board')return leaderboard(b,key,addressOf(req))
  if(!key)return visit(b,addressOf(req))
  if(online&&b.act==='logout')return logout(key,req,res)
  return play(key,b,online&&accounts.sessionOf(req))
 }
 const query=req=>new URLSearchParams(req.url.split('?')[1])
 function events(req,res,leave){
  checkOrigin(req)
  const key=whoIs(req)
  limit(playing,askerOf(req))
  check(key,'Log in to do that',401)
  live.open(key,query(req).get('tab'),res,online&&accounts.sessionOf(req))
  leave() // streams have a limit of their own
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
   const leave=enter(req,res)
   if(path==='/health')return res.end('battle-agents-v2')
   // Logins and moves only work at the public address, so a link to an older one goes there.
   if(online&&get&&(path==='/'||path==='/login')&&req.headers.host!==new URL(url).host){
    res.statusCode=302
    res.setHeader('Location',url+req.url)
    return res.end()
   }
   const hit=get?asset(path):null
   if(hit){
    const file=load(hit.file),{tag}=file,text=TEXT.test(hit.type),packed=text&&takesGzip(req),same=req.headers['if-none-match']?.replace(/^W\//,'')===tag
    const body=same?'':packed?file.packed??=gzipSync(file.body):file.body
    if(!same)limit(loading,addressOf(req),body.length)
    res.setHeader('Content-Type',hit.type)
    // The browser asks each time, but only gets a file again when it has changed. W/ marks the tag of a packed file,
    // whether the game packed it or a proxy did.
    res.setHeader('Cache-Control',hit.cache??'no-cache')
    res.setHeader('ETag',packed?'W/'+tag:tag)
    if(text)res.setHeader('Vary','Accept-Encoding')
    if(same){res.statusCode=304;return res.end()}
    if(packed)res.setHeader('Content-Encoding','gzip')
    return res.end(body)
   }
   if(get&&path==='/events')return events(req,res,leave)
   if(online&&get&&/^\/login(\/callback)?$/.test(path)){
    limit(loggingIn,addressOf(req))
    if(path==='/login')return accounts.login(res,query(req).get('room'))
    limit(finishing,addressOf(req))
    const key=await accounts.finish(req,res,query(req))
    // The oldest login may have made room for this one.
    return live.end(key,session=>!store.playerIn(session))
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
 function credit(reports,at){
  store.transaction(()=>{
   store.update(store.host,u=>{reports.forEach(r=>recordReport(u,r,Date.now()))})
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
