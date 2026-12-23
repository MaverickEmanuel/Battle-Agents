// Everything that is kept: players, sessions, unfinished fights and a few settings. The only file that touches SQLite.
import {closeSync,existsSync,openSync,readSync,statSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import {id,loadSave,newUser} from './save.js'

const SCHEMA=1
const TABLES=`
CREATE TABLE players(
 id TEXT PRIMARY KEY, github INTEGER UNIQUE, name TEXT NOT NULL, title TEXT NOT NULL, tracker TEXT UNIQUE NOT NULL,
 score INTEGER NOT NULL, wins INTEGER NOT NULL, data TEXT NOT NULL, created INTEGER NOT NULL);
CREATE UNIQUE INDEX account_names ON players(name COLLATE NOCASE) WHERE github IS NOT NULL;
CREATE INDEX leaderboard ON players(score DESC) WHERE wins>0;
CREATE TABLE sessions(hash TEXT PRIMARY KEY, player TEXT NOT NULL REFERENCES players(id), expires INTEGER NOT NULL);
CREATE INDEX session_expiry ON sessions(expires);
CREATE TABLE fights(code TEXT PRIMARY KEY, state TEXT NOT NULL);
CREATE TABLE meta(key TEXT PRIMARY KEY, value TEXT NOT NULL);
PRAGMA user_version=${SCHEMA};`

// Refuses a file that isn't ours to write, before anything has opened it for writing.
function inspect(file){
 const wrong=file+' is not a Battle Agents database. It has not been changed. SAVE names a database file, such as save.db, and a save.json beside it is imported.'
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
 if(user_version>SCHEMA)throw Error(file+' is from a newer version of Battle Agents. It has not been changed.')
}
const toUser=row=>row&&{...JSON.parse(row.data),name:row.name,title:row.title,tracker:row.tracker,score:row.score,wins:row.wins}
const toRow=({name,title,tracker,score,wins,...data})=>[name,title,tracker,score,wins,JSON.stringify(data)]

// local: someone plays on this computer. They are the host, and an old save.json beside the database is theirs.
export function openStore(file,{local=false,log=console.log,patience=5000}={}){
 inspect(file)
 // Held for as long as the game runs, and let go by the system if it crashes. Two games on one database would both
 // play the same fights.
 const lock=new DatabaseSync(file+'.lock')
 try{lock.exec('PRAGMA busy_timeout='+patience+';BEGIN EXCLUSIVE')}catch{
  lock.close()
  throw Error('Another Battle Agents is already using '+file+'. Stop it first, or set SAVE to a different file.')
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
 const sql={
  player:db.prepare('SELECT name,title,tracker,score,wins,data FROM players WHERE id=?'),
  add:db.prepare('INSERT INTO players(id,github,created,name,title,tracker,score,wins,data) VALUES(?,?,?,?,?,?,?,?,?)'),
  update:db.prepare('UPDATE players SET name=?,title=?,tracker=?,score=?,wins=?,data=? WHERE id=?'),
  github:db.prepare('SELECT id FROM players WHERE github=?'),
  named:db.prepare('SELECT 1 FROM players WHERE github IS NOT NULL AND name=? COLLATE NOCASE AND id IS NOT ?'),
  addSession:db.prepare('INSERT INTO sessions VALUES(?,?,?)'),
  session:db.prepare('SELECT player FROM sessions WHERE hash=? AND expires>?'),
  dropSession:db.prepare('DELETE FROM sessions WHERE hash=?'),
  forgetSessions:db.prepare('DELETE FROM sessions WHERE expires<=?'),
  tracker:db.prepare('SELECT id FROM players WHERE tracker=?'),
  board:db.prepare('SELECT name,wins,score,title FROM players WHERE wins>0 ORDER BY score DESC,rowid LIMIT 50'),
  rank:db.prepare('SELECT 1+(SELECT count(*) FROM players WHERE wins>0 AND (score>me.score OR score=me.score AND rowid<me.rowid)) place FROM players me WHERE id=? AND wins>0'),
  saveFight:db.prepare('INSERT INTO fights VALUES(?,?) ON CONFLICT(code) DO UPDATE SET state=excluded.state'),
  dropFight:db.prepare('DELETE FROM fights WHERE code=?'),
  fights:db.prepare('SELECT state FROM fights ORDER BY rowid'),
  meta:db.prepare('SELECT value FROM meta WHERE key=?'),
  setMeta:db.prepare('INSERT INTO meta VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value')
 }
 const meta=key=>sql.meta.get(key)?.value
 const setMeta=(key,value)=>{sql.setMeta.run(key,String(value))}
 const player=key=>toUser(sql.player.get(key))
 function addPlayer(key,user=newUser(key),github=null){
  sql.add.run(key,github,Date.now(),...toRow(user))
 }
 // The one way to change a player: fn gets a fresh copy and what it does to it is saved. A copy kept from before
 // another update would undo that one.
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
 const forgetSessions=()=>{sql.forgetSessions.run(Date.now())}
 forgetSessions()
 if(local&&!meta('host')){
  let from
  try{from=transaction(firstStart)}catch(e){close();throw e}
  if(from)log('Copied your progress from '+from+' to '+file+'. The old file is no longer used, and has not been changed.')
 }
 if(local)checkOld()
 return {
  host:local?meta('host'):null,
  player,addPlayer,update,transaction,meta,setMeta,
  byTracker:key=>sql.tracker.get(key)?.id,
  byGithub:number=>sql.github.get(number)?.id,
  // Does another account have this name, in any mix of capitals?
  nameTaken:(name,key=null)=>!!sql.named.get(name,key),
  addSession(hash,key,expires){sql.addSession.run(hash,key,expires)},
  playerIn:hash=>sql.session.get(hash,Date.now())?.player,
  dropSession(hash){sql.dropSession.run(hash)},
  forgetSessions,
  board:()=>sql.board.all(),
  // Someone's place on the leaderboard, or null before their first win.
  rank:key=>sql.rank.get(key)?.place??null,
  saveFight(fight){sql.saveFight.run(fight.code,JSON.stringify(fight))},
  dropFight(code){sql.dropFight.run(code)},
  // Oldest first.
  fights:()=>sql.fights.all().map(x=>JSON.parse(x.state)),
  close
 }
}
