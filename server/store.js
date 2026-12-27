// Everything that is kept: players, sessions, unfinished fights, results, which computer counts a log, and a few settings.
// The only file that touches SQLite.
import {closeSync,existsSync,openSync,readSync,statSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import {DAY} from '../shared/days.js'
import {newTools} from '../shared/player.js'
import {KEEP,MATCH,USAGE} from '../shared/settings.js'
import {id,loadSave,newUser} from './save.js'

const SCHEMA=2
const TABLES=`
CREATE TABLE players(
 id TEXT PRIMARY KEY, github INTEGER UNIQUE, login TEXT, name TEXT NOT NULL, title TEXT NOT NULL, country TEXT NOT NULL,
 tracker TEXT UNIQUE NOT NULL, trophies INTEGER NOT NULL, wins INTEGER NOT NULL, created INTEGER NOT NULL, data TEXT NOT NULL);
CREATE UNIQUE INDEX account_names ON players(name COLLATE NOCASE) WHERE github IS NOT NULL;
CREATE INDEX leaderboard ON players(trophies DESC) WHERE wins>0;
CREATE INDEX country_board ON players(country,trophies DESC) WHERE wins>0;
CREATE TABLE sessions(hash TEXT PRIMARY KEY, player TEXT NOT NULL REFERENCES players(id), expires INTEGER NOT NULL);
CREATE INDEX session_expiry ON sessions(expires);
CREATE TABLE fights(code TEXT PRIMARY KEY, state TEXT NOT NULL);
CREATE TABLE results(
 at INTEGER NOT NULL, a TEXT NOT NULL, b TEXT, winner INTEGER NOT NULL, kind TEXT NOT NULL, rounds INTEGER NOT NULL, ended TEXT,
 trophies_a INTEGER NOT NULL, trophies_b INTEGER NOT NULL);
CREATE INDEX results_a ON results(a,at);
CREATE INDEX results_b ON results(b,at);
CREATE INDEX result_age ON results(at);
CREATE TABLE logs(player TEXT NOT NULL, log TEXT NOT NULL, sender TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY(player,log)) WITHOUT ROWID;
CREATE INDEX log_age ON logs(at);
CREATE TABLE meta(key TEXT PRIMARY KEY, value TEXT NOT NULL);
PRAGMA user_version=${SCHEMA};`
// Which GitHub account used a name here first. It is never overwritten, because on GitHub a name can go to someone else.
// Databases from before it get it on their next start.
const LOGINS=`
CREATE TABLE IF NOT EXISTS logins(login TEXT PRIMARY KEY COLLATE NOCASE, github INTEGER NOT NULL) WITHOUT ROWID;
INSERT OR IGNORE INTO logins SELECT login,github FROM players WHERE github IS NOT NULL ORDER BY created;`

function inspect(file){
 const wrong=file+' is not a SwarmBrawl database. It has not been changed. SAVE names a database file, such as save.db, and a save.json beside it is imported.'
 if(file.endsWith('.json'))throw Error(wrong)
 if(!existsSync(file))return
 const head=Buffer.alloc(16),fd=openSync(file,'r')
 const size=readSync(fd,head)
 closeSync(fd)
 if(!size)return
 if(head.toString('latin1')!=='SQLite format 3\0')throw Error(wrong)
 const db=new DatabaseSync(file,{readOnly:true})
 const {user_version}=db.prepare('PRAGMA user_version').get()
 db.close()
 if(user_version&&user_version<SCHEMA)throw Error(file+' is from an early test version of SwarmBrawl. It has not been changed. Move it away and start again.')
 if(user_version>SCHEMA)throw Error(file+' is from a newer version of SwarmBrawl. It has not been changed.')
}
function toUser(row){
 if(!row)return
 const {data,...columns}=row,user={...JSON.parse(data),...columns}
 // A coding tool that was added after this player was last saved starts at nothing.
 user.progress.tools={...newTools(),...user.progress.tools}
 return user
}
function toRow({name,title,country,tracker,trophies,wins,...data}){
 delete data.created
 return [name,title,country,tracker,trophies,wins,JSON.stringify(data)]
}

export function openStore(file,{local=false,log=console.log,patience=5000}={}){
 inspect(file)
 // Held for as long as the game runs, and let go by the system if it crashes. Two games on one database would both
 // play the same fights.
 const lock=new DatabaseSync(file+'.lock')
 try{lock.exec('PRAGMA busy_timeout='+patience+';BEGIN EXCLUSIVE')}catch{
  lock.close()
  throw Error('Another SwarmBrawl is already using '+file+'. Stop it first, or set SAVE to a different file.')
 }
 // Pairing keys are in here, so nobody else on this computer may read it. SQLite gives its other files the same mode.
 closeSync(openSync(file,'a',0o600))
 const db=new DatabaseSync(file)
 db.exec('PRAGMA busy_timeout=5000;PRAGMA journal_mode=WAL;PRAGMA synchronous=NORMAL;PRAGMA foreign_keys=ON')
 function transaction(fn){
  db.exec('BEGIN IMMEDIATE')
  try{
   const result=fn()
   db.exec('COMMIT')
   return result
  }catch(e){
   try{db.exec('ROLLBACK')}catch{/* SQLite has already undone it */}
   throw e
  }
 }
 if(!db.prepare('PRAGMA user_version').get().user_version)transaction(()=>db.exec(TABLES))
 transaction(()=>db.exec(LOGINS))
 function onBoard(write){
  const all=db.prepare(write('wins>0')),one=db.prepare(write('wins>0 AND country=?'))
  return (country,...rest)=>country?one.all(country,...rest):all.all(...rest)
 }
 const sql={
  player:db.prepare('SELECT name,title,country,tracker,trophies,wins,created,data FROM players WHERE id=?'),
  add:db.prepare('INSERT INTO players(id,github,login,created,name,title,country,tracker,trophies,wins,data) VALUES(?,?,?,?,?,?,?,?,?,?,?)'),
  update:db.prepare('UPDATE players SET name=?,title=?,country=?,tracker=?,trophies=?,wins=?,data=? WHERE id=?'),
  login:db.prepare('UPDATE players SET login=? WHERE id=?'),
  github:db.prepare('SELECT id FROM players WHERE github=?'),
  named:db.prepare('SELECT 1 FROM players WHERE github IS NOT NULL AND name=? COLLATE NOCASE AND id IS NOT ?'),
  addSession:db.prepare('INSERT INTO sessions VALUES(?,?,?)'),
  newestSessions:db.prepare(`DELETE FROM sessions WHERE player=?1 AND rowid NOT IN (
   SELECT rowid FROM sessions WHERE player=?1 ORDER BY expires DESC,rowid DESC LIMIT ${KEEP.sessions})`),
  session:db.prepare('SELECT player FROM sessions WHERE hash=? AND expires>?'),
  dropSession:db.prepare('DELETE FROM sessions WHERE hash=?'),
  forgetSessions:db.prepare('DELETE FROM sessions WHERE expires<=?'),
  loggedIn:db.prepare('SELECT DISTINCT player,login,github FROM sessions JOIN players ON players.id=player'),
  endSessions:db.prepare('DELETE FROM sessions WHERE player=?'),
  endOtherSessions:db.prepare('DELETE FROM sessions WHERE player=? AND hash<>?'),
  claimLogin:db.prepare('INSERT OR IGNORE INTO logins VALUES(?,?)'),
  ownerOf:db.prepare('SELECT github FROM logins WHERE login=?'),
  tracker:db.prepare('SELECT id,login,github FROM players WHERE tracker=?'),
  board:onBoard(where=>"SELECT id,name,title,country,trophies,wins,json_extract(data,'$.team[0]') agent FROM players WHERE "+where+' ORDER BY trophies DESC,rowid LIMIT ?'),
  ahead:onBoard(where=>'SELECT count(*) n FROM players WHERE '+where+' AND trophies>?'),
  total:onBoard(where=>'SELECT count(*) n FROM players WHERE '+where),
  addResult:db.prepare('INSERT INTO results(at,a,b,winner,kind,rounds,ended,trophies_a,trophies_b) VALUES(?,?,?,?,?,?,?,?,?)'),
  // Such fights cost nothing to start, so without this one player could fill the disk. The page shows KEEP.history, and
  // metComputer has to find the ones of today.
  keepNewest:db.prepare(`DELETE FROM results WHERE a=?1 AND kind=?2 AND b IS ?3 AND rowid NOT IN (
   SELECT rowid FROM results WHERE a=?1 AND kind=?2 AND b IS ?3 ORDER BY at DESC,rowid DESC LIMIT ${Math.max(KEEP.history,MATCH.computerADay)})`),
  history:db.prepare(`SELECT at,kind,side,winner,r.trophies,rounds,ended,foe,f.name,f.title,f.country,f.trophies foeTrophies FROM (
   SELECT * FROM (SELECT rowid n,at,kind,0 side,winner,trophies_a trophies,rounds,ended,b foe FROM results WHERE a=?1 ORDER BY at DESC,rowid DESC LIMIT ?2)
   UNION ALL SELECT * FROM (SELECT rowid n,at,kind,1 side,winner,trophies_b trophies,rounds,ended,a foe FROM results WHERE b=?1 ORDER BY at DESC,rowid DESC LIMIT ?2)
  ) r LEFT JOIN players f ON f.id=foe ORDER BY at DESC,n DESC LIMIT ?2`),
  met:db.prepare(`SELECT (SELECT count(*) FROM results WHERE a=?1 AND at>=?3 AND b=?2 AND kind='ranked')
   +(SELECT count(*) FROM results WHERE a=?2 AND at>=?3 AND b=?1 AND kind='ranked') n`),
  metComputer:db.prepare("SELECT count(*) n FROM results WHERE a=? AND at>=? AND b IS NULL AND kind='ranked'"),
  forgetResults:db.prepare('DELETE FROM results WHERE at<?'),
  claimLog:db.prepare('INSERT INTO logs VALUES(?,?,?,?) ON CONFLICT(player,log) DO UPDATE SET at=excluded.at WHERE sender=excluded.sender RETURNING 1 mine'),
  hasLog:db.prepare('SELECT 1 FROM logs WHERE player=? AND log=?'),
  countLogs:db.prepare('SELECT count(*) n FROM logs WHERE player=?'),
  dropLogs:db.prepare('DELETE FROM logs WHERE player=?'),
  forgetLogs:db.prepare('DELETE FROM logs WHERE at<?'),
  saveFight:db.prepare('INSERT INTO fights VALUES(?,?) ON CONFLICT(code) DO UPDATE SET state=excluded.state'),
  dropFight:db.prepare('DELETE FROM fights WHERE code=?'),
  fights:db.prepare('SELECT state FROM fights ORDER BY rowid'),
  meta:db.prepare('SELECT value FROM meta WHERE key=?'),
  setMeta:db.prepare('INSERT INTO meta VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value')
 }
 const meta=key=>sql.meta.get(key)?.value
 const setMeta=(key,value)=>{sql.setMeta.run(key,String(value))}
 const player=key=>toUser(sql.player.get(key))
 function addPlayer(key,user=newUser(key),{id:github=null,login=null}={}){
  sql.add.run(key,github,login,Date.now(),...toRow(user))
 }
 function update(key,fn){
  const user=player(key)
  fn(user)
  sql.update.run(...toRow(user),key)
  return user
 }
 // The host is stored in the same transaction as everyone imported, so finding one means there is nothing left to import.
 function firstStart(){
  const json=join(dirname(file),'save.json'),found=existsSync(json),{host,users,trackedAt}=found?loadSave(json):{host:id(),users:{}}
  const keys=new Set()
  for(const [key,user] of Object.entries(users)){
   if(keys.has(user.tracker))user.tracker=id()
   keys.add(user.tracker)
   addPlayer(key,user)
  }
  if(!users[host])addPlayer(host)
  if(trackedAt)setMeta('trackedAt',trackedAt)
  if(found)setMeta('imported',statSync(json).mtimeMs)
  setMeta('host',host)
  return found&&json
 }
 // Someone who went back to the version before the database has newer progress there.
 function checkOld(){
  const json=join(dirname(file),'save.json')
  if(meta('imported')&&existsSync(json)&&statSync(json).mtimeMs!==Number(meta('imported')))log('An older version of the game changed '+json+' after it was copied. That progress is not in '+file+'. To use it instead, move '+file+' away and start again.')
 }
 function close(){
  db.close()
  lock.close()
 }
 function forget(){
  const now=Date.now()
  sql.forgetSessions.run(now)
  sql.forgetResults.run(now-KEEP.results*DAY)
  // From then on another computer may count that log.
  sql.forgetLogs.run(now-USAGE.logFree*DAY)
 }
 function board(country,key){
  const list=sql.board(country,KEEP.board),me=key&&player(key)
  let rank=0
  return {
   board:list.map(({id,...row},i)=>{
    if(row.trophies!==list[i-1]?.trophies)rank=i+1
    return {...row,rank,...(id===key&&{you:true})}
   }),
   rank:me?.wins&&(!country||country===me.country)?1+sql.ahead(country,me.trophies)[0].n:null,
   total:sql.total(country)[0].n
  }
 }
 const history=key=>sql.history.all(key,KEEP.history).map(({side,winner,foe,name,title,country,foeTrophies,...row})=>(
  {...row,won:winner===2?null:winner===side,foe:foe&&{name,title,country,trophies:foeTrophies}}))
 forget()
 if(local&&!meta('host')){
  let from
  try{from=transaction(firstStart)}catch(e){close();throw e}
  if(from)log('Copied your progress from '+from+' to '+file+'. The old file is no longer used, and has not been changed.')
 }
 if(local)checkOld()
 return {
  host:local?meta('host'):null,
  player,addPlayer,update,transaction,meta,setMeta,
  byTracker:key=>sql.tracker.get(key),
  byGithub:number=>sql.github.get(number)?.id,
  claimLogin(login,github){sql.claimLogin.run(login,github)},
  ownerOf:login=>sql.ownerOf.get(login)?.github,
  // The computer's name in a fight is not for players.
  nameTaken:(name,key=null)=>/^computer$/i.test(name)||!!sql.named.get(name,key),
  addSession(hash,key,expires){
   sql.addSession.run(hash,key,expires)
   sql.newestSessions.run(key)
  },
  playerIn:hash=>sql.session.get(hash,Date.now())?.player,
  dropSession(hash){sql.dropSession.run(hash)},
  setLogin(key,login){sql.login.run(login,key)},
  endOtherSessions(key,hash){sql.endOtherSessions.run(key,hash)},
  keepSessions(ok){for(const {player,...account} of sql.loggedIn.all())if(!ok(account))sql.endSessions.run(player)},
  forget,board,history,
  // keys and trophies are for both sides, and winner is a side, or 2 for a draw.
  addResult({at,keys:[a,b],winner,kind,rounds,ended=null,trophies}){
   sql.addResult.run(at,a,b,winner,kind,rounds,ended,...trophies)
   if(!b||kind!=='ranked')sql.keepNewest.run(a,kind,b)
  },
  // Ranked fights since then between two players, or between one and the computer.
  met:(a,b,since)=>(b?sql.met.get(a,b,since):sql.metComputer.get(a,since)).n,
  // Whether it is this computer that counts a log: the first one to report it does.
  claimLog:(key,log,sender)=>(!!sql.hasLog.get(key,log)||sql.countLogs.get(key).n<KEEP.logs)&&!!sql.claimLog.get(key,log,sender,Date.now()),
  dropLogs(key){sql.dropLogs.run(key)},
  saveFight(fight){sql.saveFight.run(fight.code,JSON.stringify(fight))},
  dropFight(code){sql.dropFight.run(code)},
  fights:()=>sql.fights.all().map(x=>JSON.parse(x.state)),
  close
 }
}
