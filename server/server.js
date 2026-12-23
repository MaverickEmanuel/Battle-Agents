import http from 'node:http'
import fs from 'node:fs'
import os from 'node:os'
import {randomBytes} from 'node:crypto'
import {join,extname,resolve} from 'node:path'
import {award,hasAgent,recordReport,recordWin,validReport} from '../shared/achievements.js'
import {isTeam} from '../shared/fight.js'
import {knockoutsBy,lockIn,movesOf,newMatch,randomPick,viewFor} from '../shared/match.js'
import {chooseCpu,cpuTeam,isLevel} from '../shared/cpu.js'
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
// Wi-Fi picks have a time limit. It starts once both pages have shown the last round, or after SHOW at the latest.
// LATE allows for a pick already on its way.
const PICK=20000,SHOW=15000,LATE=1000
function finish(g,w){
 g.winner=w
 const u=db.users[g.keys[w]]
 if(u){
  u.score+=g.solo?10:30;u.wins++;u.streak++
  u.bestStreak=Math.max(u.bestStreak,u.streak)
  recordWin(u,{solo:g.solo,difficulty:g.difficulty,foes:g.p[1-w].team.map(a=>a.id),knockouts:knockoutsBy(g,w)})
  award(u)
 }
 const loser=w===0||w===1?db.users[g.keys[1-w]]:null
 if(loser)loser.streak=0
 if(u||loser)save()
 rooms.delete(g.code)
}
function newCode(){
 let code
 do{code=randomBytes(3).toString('hex').toUpperCase()}while(rooms.has(code))
 return code
}
const checkTeam=(u,team)=>{check(isTeam(team)&&team.every(a=>hasAgent(u,a)),'Choose three different agents you have unlocked');return team}
// Starts the next round. The CPU commits straight away, before the player has chosen.
function openRound(g){
 if(g.solo)lockIn(g,1,chooseCpu(g,1,movesOf(g,0),{level:g.difficulty}))
 else Object.assign(g,{seen:[false,false],deadline:Date.now()+SHOW+PICK})
}
function afterPick(g,revealed){
 if(!revealed)return
 if(g.winner!=null)finish(g,g.winner)
 else openRound(g)
}
function soloGame(key,u,team,b,difficulty){
 const g={...newMatch([team,cpuTeam(b.cpu,u.progress.cpuWins,team)]),code:newCode(),keys:[key,null],solo:true,difficulty}
 openRound(g)
 return g
}
// The first miss plays a random move. A second in a row forfeits.
function runOut(g){
 const late=[0,1].filter(s=>!g.picks[s]),out=late.filter(s=>g.missed[s])
 if(out.length){g.ended='time';return finish(g,out.length===2?2:1-out[0])}
 let revealed=false
 for(const s of late){g.missed[s]=true;revealed=lockIn(g,s,randomPick(g,s),{auto:true})}
 afterPick(g,revealed)
}
function api(key,b){
 const u=profile(key)
 let g=active.get(key),i=g?.keys.indexOf(key)
 const fighting=()=>g?.p.length===2&&g.winner==null
 if(fighting()&&!g.solo){
  if(b.seen===g.code+':'+g.round&&!g.seen[i]){
   g.seen[i]=true
   if(g.seen[1-i])g.deadline=Math.min(g.deadline,Date.now()+PICK)
  }
  if(Date.now()>=g.deadline+LATE)runOut(g)
 }
 if(b.act==='name'){
 check(validName(b.name),'Use 2–16 letters, numbers, _ or -')
 check(!b.title||u.earned[b.title],'Title not earned yet')
 u.name=b.name;u.title=b.title||'';save()
 }
 // The tutorial fight runs in the browser. All the server keeps is that this player has had it.
 if(b.act==='tutored'&&!u.tutored){u.tutored=true;save()}
 if(b.act==='leave'&&g){
 check(!b.code||g.code===b.code,'Room changed')
 if(fighting()){g.ended='left';finish(g,1-i)}
 if(rooms.get(g.code)===g)rooms.delete(g.code)
 active.delete(key);g=null
 }
 if(b.act==='rematch'&&g&&g.solo&&g.winner!=null){
  g=soloGame(key,u,checkTeam(u,b.team??g.p[0].team.map(a=>a.id)),b,isLevel(b.difficulty)?b.difficulty:g.difficulty)
  i=0;active.set(key,g)
 }
 if(['solo','create','join'].includes(b.act)){
 check(!g,'Leave your current fight first')
 const team=checkTeam(u,b.team)
 if(b.act==='join'){
 g=rooms.get(b.code)
 check(g?.p.length===1,'Room unavailable')
 const seat=newMatch([g.p[0].team.map(a=>a.id),team])
 Object.assign(g,seat,{keys:[g.keys[0],key]});i=1
 openRound(g)
 }else{
 i=0
 if(b.act==='solo')g=soloGame(key,u,team,b,isLevel(b.difficulty)?b.difficulty:'rival')
 else{
  g={...newMatch([team]),code:newCode(),keys:[key],solo:false,missed:[false,false]}
  rooms.set(g.code,g)
 }
 }
 active.set(key,g)
 }
 if(b.act==='pick'){
  check(fighting()&&g.code===b.code&&g.round===b.round,'Move unavailable')
  const revealed=lockIn(g,i,{agent:b.agent,move:b.move})
  if(!g.solo)g.missed[i]=false
  afterPick(g,revealed)
 }
 const openRooms=[...rooms.values()].filter(r=>r.p.length===1&&r.keys[0]!==key).map(r=>({code:r.code,host:profile(r.keys[0]).name,title:profile(r.keys[0]).title}))
 const board=Object.values(db.users).filter(x=>x===u||x.wins).sort((a,b)=>b.score-a.score).map(({name,wins,score,title})=>({name,wins,score,title}))
 return {url,me:u,local:key===db.host,openRooms,board,game:g?gameFor(g,i):undefined,...(fighting()&&!g.solo&&{left:Math.max(0,g.deadline-Date.now())})}
}
// Everything one player may see of a fight. Never the other side's pick, and never anyone's key.
function gameFor(g,i){
 const view=viewFor(g,i)
 return {...view,code:g.code,solo:g.solo,difficulty:g.difficulty,ended:g.ended,
  p:view.p.map((p,s)=>{const k=g.keys[i?1-s:s];return {...p,name:k?profile(k).name:'CPU',title:k?profile(k).title:''}})}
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
