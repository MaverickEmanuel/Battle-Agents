import http from 'node:http'
import fs from 'node:fs'
import os from 'node:os'
import {randomBytes} from 'node:crypto'
import {join,extname,resolve} from 'node:path'
import {award,hasAgent,recordReport,recordWin,validReport} from '../shared/achievements.js'
import {newPlayer,startTurns,strike,switchAgent} from "../shared/turns.js"
import {chooseCpuMove,pickSoloOpponent} from '../shared/cpu.js'
import {watchUsage} from './tracker.js'
import {id,isId,loadSave,newUser,validName,writeSave} from './save.js'
const root=resolve(import.meta.dirname,'..')
process.chdir(root)
const types={'.js':'text/javascript','.css':'text/css','.ttf':'font/ttf','.html':'text/html; charset=utf-8'}
// The fighters' art is the one thing served from assets/, and only these three folders of it.
const art=/^\/sprites\/(?:clawd|codex|spark)\/[a-z0-9]+(?:\.[a-z0-9]+)*\.(png|json)$/
// Browser files live in client/ and shared/. Nothing else (tests, server code, save.json) is ever served.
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
const port=Number(process.env.PORT||4321), file=process.env.SAVE||'save.json'
let db
try{db=loadSave(file)}catch(e){console.error(e.message);process.exit(1)}
const save=()=>writeSave(file,db)
const profile=key=>db.users[key]??=newUser(key)
const host=profile(db.host)
const rooms=new Map(), active=new Map()
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const url='http://'+(Object.entries(os.networkInterfaces()).sort(([a],[b])=>Number(b.startsWith('en'))-Number(a.startsWith('en'))).flatMap(([,list])=>list).find(n=>n.family==='IPv4'&&!n.internal)?.address||'localhost')+':'+port
function finish(g,w){
 g.winner=w
 const u=db.users[g.p[w]?.key]
 if(u){
  u.score+=g.solo?10:30;u.wins++;u.streak++
  u.bestStreak=Math.max(u.bestStreak,u.streak)
  recordWin(u,{solo:g.solo,difficulty:g.difficulty,foe:g.p[1-w].a,used:g.p[w].used})
  award(u)
 }
 const loser=w===0||w===1?db.users[g.p[1-w]?.key]:null
 if(loser)loser.streak=0
 if(u||loser)save()
 rooms.delete(g.code)
}
const player=(key,a)=>({...newPlayer(key,a),used:[a]})
function newCode(){
 let code
 do{code=randomBytes(3).toString('hex').toUpperCase()}while(rooms.has(code))
 return code
}
const level=(d,other='rival')=>['spar','rival','boss'].includes(d)?d:other
function soloGame(key,u,b,a,difficulty){
 return {code:newCode(),p:[player(key,a),player(null,pickSoloOpponent(a,{requestedCpu:b.cpu,streak:u.streak}))],solo:true,difficulty,round:0,log:[]}
}
function api(key,b){
 const u=profile(key)
 let g=active.get(key),i=g?.p.findIndex(x=>x.key===key)
 if(b.act==='name'){
 check(validName(b.name),'Use 2–16 letters, numbers, _ or -')
 check(!b.title||u.earned[b.title],'Title not earned yet')
 u.name=b.name;u.title=b.title||'';save()
 }
 if(b.act==='leave'&&g){
 check(!b.code||g.code===b.code,'Room changed')
 if(g.winner==null&&g.p.length===2)finish(g,1-i)
 if(rooms.get(g.code)===g)rooms.delete(g.code)
 active.delete(key);g=null
 }
 if(b.act==='rematch'&&g&&g.solo&&g.winner!=null){
  g=soloGame(key,u,b,hasAgent(u,b.a)?b.a:g.p[0].a,level(b.difficulty,g.difficulty))
  i=0;active.set(key,g)
 }
 if(['solo','create','join'].includes(b.act)){
 check(!g,'Leave your current duel first')
 check(hasAgent(u,b.a),'Agent not unlocked yet')
 if(b.act==='join'){
 g=rooms.get(b.code)
 check(g?.p.length===1,'Room unavailable')
 g.p.push(player(key,b.a));i=1
 }else{
 i=0
 if(b.act==='solo')g=soloGame(key,u,b,b.a,level(b.difficulty))
 else{
  g={code:newCode(),p:[player(key,b.a)],solo:false,round:0,log:[]}
  rooms.set(g.code,g)
 }
 }
 active.set(key,g)
 }
 if(g&&g.p.length===2&&g.winner==null){
  startTurns(g)
  if(g.solo&&g.turn===1){
   g.cpuAt??=Date.now()+1450
   if(b.act==='state'&&Date.now()>=g.cpuAt){
    strike(g,1,chooseCpuMove(g.p[1],g.p[0],{difficulty:g.difficulty}))
    delete g.cpuAt
    if(g.winner!=null)finish(g,g.winner)
   }
  }
 }
 if(b.act==='switch'){
  check(g&&g.code===b.code&&g.round===b.round&&hasAgent(u,b.a),'Switch unavailable')
  switchAgent(g,i,b.a)
  g.p[i].used.push(b.a)
 }
 if(b.act==='attack'){
  check(g&&g.code===b.code&&g.round===b.round&&g.turn===i,'Move unavailable')
  strike(g,i,b.m)
  if(g.winner!=null)finish(g,g.winner)
  // Thinking time only. The page asks for the CPU's move after it has finished playing this one.
  else if(g.solo)g.cpuAt=Date.now()+600
 }
 const openRooms=[...rooms.values()].filter(r=>r.p.length===1&&r.p[0].key!==key).map(r=>({code:r.code,host:profile(r.p[0].key).name,title:profile(r.p[0].key).title,agent:r.p[0].a}))
 return {url,me:u,local:key===db.host,openRooms,board:Object.values(db.users).filter(x=>x===u||x.wins).sort((a,b)=>b.score-a.score).map(({name,wins,score,title})=>({name,wins,score,title})),game:g&&{...g,i,p:g.p.map(({key,...x})=>({...x,name:key?profile(key).name:'CPU',title:key?profile(key).title:''}))}}
}
http.createServer(async(req,res)=>{
 try{
 res.setHeader('Cache-Control','no-store')
 const path=req.url.split('?')[0]
 if(path==='/health')return res.end('battle-agents-v2')
 const hit=req.method==='GET'?asset(path):null
 if(hit){
 res.setHeader('Content-Type',hit.type)
 if(hit.cache)res.setHeader('Cache-Control',hit.cache)
 return res.end(fs.readFileSync(hit.file))
 }
 check(path==='/api'&&req.method==='POST'&&req.headers['content-type']==='application/json','Invalid request')
 check(!req.headers.origin||req.headers.origin==='http://'+req.headers.host,'Invalid origin')
 let body=''
 for await(const c of req){body+=c;check(body.length<4096,'Too large')}
 const b=JSON.parse(body)
 if(b.act==='track'){
 const u=Object.values(db.users).find(x=>x.tracker===b.token&&x!==host)
 check(u,'Invalid tracker')
 // Newer trackers name themselves and each batch. A batch we already counted is only confirmed, and
 // one without reports is the tracker asking whether we can tell.
 const named=isId(b.from)&&isId(b.batch)
 if(named&&(!b.reports||u.batches[b.from]===b.batch))return res.end(JSON.stringify({earned:[]}))
 check(Array.isArray(b.reports)&&b.reports.length&&b.reports.length<=20&&b.reports.every(validReport),'Update Battle Agents on this computer, then start the tracker again')
 b.reports.forEach(r=>recordReport(u,r))
 const earned=award(u).map(a=>a.id)
 if(named)u.batches=Object.fromEntries([...Object.entries(u.batches).filter(([k])=>k!==b.from),[b.from,b.batch]].slice(-20))
 save();return res.end(JSON.stringify({earned}))
 }
 const token=req.headers.cookie?.match(/(?:^|; )league=([a-f0-9]{32})/)?.[1]
 const key=req.socket.remoteAddress==='127.0.0.1'?db.host:token&&db.users[token]&&token!==db.host?token:id()
 if(!db.users[key]){profile(key);save()}
 if(key!==db.host)res.setHeader('Set-Cookie','league='+key+'; HttpOnly; SameSite=Strict; Max-Age=31536000')
 res.end(JSON.stringify(api(key,b)))
 }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message}))}
}).on('error',err=>{
 console.error('Battle Agents could not start on port '+port+' ('+err.code+').')
 process.exitCode=1
}).listen(port,'0.0.0.0',()=>{
 save()
 if(!process.env.TEST_GAME){
  db.trackedAt??=Date.now()
  save()
  watchUsage((reports,at)=>{
   reports.forEach(r=>recordReport(host,r))
   award(host)
   db.trackedAt=at
   save()
  },{since:db.trackedAt})
 }
 console.log('Host http://127.0.0.1:'+port+'   Friends '+url)
})
