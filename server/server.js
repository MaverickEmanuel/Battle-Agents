import http from 'node:http'
import fs from 'node:fs'
import os from 'node:os'
import {randomBytes} from 'node:crypto'
import {join,extname,resolve} from 'node:path'
import {agents} from '../shared/agents.js'
import {ensureUnlocked,hasAgent,recordPrompts} from '../shared/catch.js'
import {startTurns,strike,switchAgent} from "../shared/turns.js"
import {chooseCpuMove,pickSoloOpponent} from '../shared/combat-kit.js'
import {watchPrompts} from './tracker.js'
const root=resolve(import.meta.dirname,'..')
process.chdir(root)
const types={'.js':'text/javascript','.css':'text/css','.ttf':'font/ttf','.html':'text/html; charset=utf-8'}
// Browser files live in client/ and shared/. Nothing else (tests, server code, save.json) is ever served.
function asset(path){
 if(path==='/')path='/index.html'
 const type=types[extname(path)]
 if(!type||path.includes('..')||path.endsWith('.test.js'))return null
 const f=join(root,path.startsWith('/shared/')?'':'client',path)
 return fs.existsSync(f)?{file:f,type}:null
}
const port=Number(process.env.PORT||4321), file=process.env.SAVE||'save.json'
const id=()=>randomBytes(16).toString('hex')
const db=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{host:id(),users:{}}
const save=()=>{fs.writeFileSync(file+'.tmp',JSON.stringify(db),{mode:0o600});fs.renameSync(file+'.tmp',file)}
function profile(key){
 const u=db.users[key]??={name:'Scout'+key.slice(0,4),score:0,wins:0,count:0,tracker:id(),streak:0,bestStreak:0,unlocked:[0,1],recentCatches:[]}
 u.streak??=0;u.bestStreak??=0
 ensureUnlocked(u)
 return u
}
const host=profile(db.host)
const rooms=new Map(), active=new Map()
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const url='http://'+(Object.entries(os.networkInterfaces()).sort(([a],[b])=>Number(b.startsWith('en'))-Number(a.startsWith('en'))).flatMap(([,list])=>list).find(n=>n.family==='IPv4'&&!n.internal)?.address||'localhost')+':'+port
function finish(g,w){
 g.winner=w
 const u=db.users[g.p[w]?.key]
 if(u){
  u.score+=g.solo?10:30;u.wins++;u.streak=(u.streak||0)+1
  if(u.streak>(u.bestStreak||0))u.bestStreak=u.streak
 }
 const loser=w===0||w===1?db.users[g.p[1-w]?.key]:null
 if(loser)loser.streak=0
 if(u||loser)save()
 rooms.delete(g.code)
}
function api(key,b){
 const u=profile(key)
 let g=active.get(key),i=g?.p.findIndex(x=>x.key===key)
 const p=g?.p[i]
 if(b.act==='name'){
 check(/^[a-zA-Z0-9_-]{2,16}$/.test(b.name),'Use 2–16 letters, numbers, _ or -')
 u.name=b.name;save()
 }
 if(b.act==='leave'&&g){
 check(!b.code||g.code===b.code,'Room changed')
 if(g.winner==null&&g.p.length===2)finish(g,1-i)
 if(rooms.get(g.code)===g)rooms.delete(g.code)
 active.delete(key);g=null
 }
 if(b.act==='rematch'&&g&&g.solo&&g.winner!=null){
  const prevA=hasAgent(u,b.a)?b.a:g.p[0].a
  const difficulty=['spar','rival','boss'].includes(b.difficulty)?b.difficulty:(g.difficulty||'rival')
  const requestedCpu=Number.isInteger(b.cpu)&&b.cpu>=0&&b.cpu<agents.length?b.cpu:undefined
  const cpuIdx=pickSoloOpponent(prevA,{requestedCpu,streak:u.streak||0,total:agents.length})
  const player=(key,a)=>({key,a,hp:100,cd:[0,0,0],move:null})
  let code
  do{code=randomBytes(3).toString('hex').toUpperCase()}while(rooms.has(code))
  g={code,p:[player(key,prevA),player(null,cpuIdx)],solo:true,difficulty,round:0,log:[]}
  i=0;active.set(key,g)
 }
 if(['solo','create','join'].includes(b.act)){
 check(!g,'Leave your current duel first')
 check(hasAgent(u,b.a),'Agent not caught yet')
 const player=(key,a)=>({key,a,hp:100,cd:[0,0,0],move:null})
 const me=player(key,b.a)
 if(b.act==='join'){
 g=rooms.get(b.code)
 check(g?.p.length===1,'Room unavailable')
 g.p.push(me);i=1
 }else{
 let code
 do{code=randomBytes(3).toString('hex').toUpperCase()}while(rooms.has(code))
 const difficulty=['spar','rival','boss'].includes(b.difficulty)?b.difficulty:'rival'
 g={code,p:[me],solo:b.act==='solo',difficulty:b.act==='solo'?difficulty:undefined,round:0,log:[]}
 if(g.solo){
  const requestedCpu=Number.isInteger(b.cpu)&&b.cpu>=0&&b.cpu<agents.length?b.cpu:undefined
  const cpuIdx=pickSoloOpponent(b.a,{requestedCpu,streak:u.streak||0,total:agents.length})
  g.p.push(player(null,cpuIdx))
 }
 else rooms.set(code,g)
 i=0
 }
 active.set(key,g)
 }
 if(g&&g.p.length===2&&g.winner==null){
  startTurns(g)
  if(g.solo&&g.turn===1){
   g.cpuAt??=Date.now()+1450
   if(b.act==='state'&&Date.now()>=g.cpuAt){
    const m=g.p[1].fork!=null?3:chooseCpuMove(g.p[1],g.p[0],agents,{difficulty:g.difficulty})
    strike(g,1,m)
    delete g.cpuAt
    if(g.winner!=null)finish(g,g.winner)
   }
  }
 }
 if(b.act==='switch'){
  check(g&&g.code===b.code&&g.round===b.round&&hasAgent(u,b.a),'Switch unavailable')
  switchAgent(g,i,b.a)
 }
 if(b.act==='attack'){
  check(g&&g.code===b.code&&g.round===b.round&&g.turn===i,'Move unavailable')
  strike(g,i,b.m)
  if(g.winner!=null)finish(g,g.winner)
  else if(g.solo)g.cpuAt=Date.now()+1550
 }
 const openRooms=[...rooms.values()].filter(r=>r.p.length===1&&r.p[0].key!==key).map(r=>({code:r.code,host:profile(r.p[0].key).name,agent:r.p[0].a}))
 return {url,me:u,local:key===db.host,openRooms,board:Object.values(db.users).filter(x=>x===u||x.wins).sort((a,b)=>b.score-a.score).map(({name,wins,score})=>({name,wins,score})),game:g&&{...g,i,p:g.p.map(({key,move,...x})=>({...x,name:key?profile(key).name:'CPU',ready:move!==null}))}}
}
http.createServer(async(req,res)=>{
 try{
 res.setHeader('Cache-Control','no-store')
 const path=req.url.split('?')[0]
 if(path==='/health')return res.end('battle-agents-poses-5')
 const hit=req.method==='GET'?asset(path):null
 if(hit){
 res.setHeader('Content-Type',hit.type)
 return res.end(fs.readFileSync(hit.file))
 }
 check(path==='/api'&&req.method==='POST'&&req.headers['content-type']==='application/json','Invalid request')
 check(!req.headers.origin||req.headers.origin==='http://'+req.headers.host,'Invalid origin')
 let body=''
 for await(const c of req){body+=c;check(body.length<2048,'Too large')}
 const b=JSON.parse(body)
 if(b.act==='track'){
 const u=Object.values(db.users).find(x=>x.tracker===b.token&&x!==host)
 check(u&&Number.isSafeInteger(b.n)&&b.n>0&&b.n<=10000,'Invalid tracker')
 const caught=recordPrompts(u,b.n);save();return res.end(JSON.stringify({caught}))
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
 if(!process.env.TEST_GAME)watchPrompts(n=>{recordPrompts(host,n);save()})
 console.log('Host http://127.0.0.1:'+port+'   Friends '+url)
})
