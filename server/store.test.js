import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync,statSync,utimesSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import {DAY} from '../shared/days.js'
import {KEEP,MATCH,USAGE} from '../shared/settings.js'
import {newUser} from './save.js'
import {openStore} from './store.js'

const A='a'.repeat(32),B='b'.repeat(32),C='c'.repeat(32),KEY='1'.repeat(32)
const v2={version:2,host:A,trackedAt:1234,users:{
  [A]:{name:'Maker',score:420,wins:31,count:512,tracker:KEY,streak:3,bestStreak:9,tutored:true,title:'claude-25m',earned:{'claude-25m':7},batches:{[B]:C},
    progress:{tools:{claude:{tokens:3e7,prompts:500,days:['2026-12-01'],recent:{}}},cpuWins:30,lanWins:1}},
  [B]:{name:'Friend',score:30,wins:1,count:4,tracker:'2'.repeat(32)}
}}
const v1={host:A,users:{[A]:{name:'Maker',score:420,wins:31,count:512,tracker:KEY,streak:3,bestStreak:9,unlocked:[0,1,7]}}}
function box(t,json){
  const dir=mkdtempSync(join(tmpdir(),'ba-store-')),file=join(dir,'save.db'),old=join(dir,'save.json'),stores=[],said=[]
  const write=x=>writeFileSync(old,typeof x==='string'?x:JSON.stringify(x))
  t.after(()=>{stores.forEach(s=>s.close());rmSync(dir,{recursive:true,force:true})})
  if(json!==undefined)write(json)
  function open(options={local:true}){
    const store=openStore(file,{log:x=>said.push(x),...options})
    stores.push(store)
    return {...store,close(){stores.splice(stores.indexOf(store),1);store.close()}}
  }
  return {dir,file,old,write,open,said}
}

test('the first start copies everything from save.json, and later ones never do it again',t=>{
  const s=box(t,v2),before=readFileSync(s.old,'utf8')
  let db=s.open()
  assert.equal(db.host,A)
  assert.equal(db.meta('trackedAt'),'1234')
  const u=db.player(A)
  assert.deepEqual([u.name,u.title,u.coins,u.trophies,u.wins,u.tracker,u.streak,u.bestStreak,u.tutored],['Maker','claude-25m',420,0,0,KEY,3,9,true])
  assert.deepEqual([u.earned,u.unlocked],[{'claude-25m':7},{headphones:7}])
  assert.deepEqual(u.progress.tools.claude,{tokens:0,prompts:500,days:['2026-12-01'],recent:{}})
  assert.deepEqual([u.progress.cpuWins,u.progress.lanWins],[30,1])
  assert.equal(db.player(B).name,'Friend')
  assert.equal(db.byTracker('2'.repeat(32)).id,B)
  assert.equal(readFileSync(s.old,'utf8'),before)
  assert.equal(s.said.length,1)
  db.update(A,x=>{x.coins+=10})
  db.close()
  s.write({...v2,users:{[A]:{name:'Older',score:1}}})
  db=s.open()
  assert.deepEqual([db.host,db.player(A).name,db.player(A).coins],[A,'Maker',430])
  assert.match(s.said[1],/^An older version of the game changed /)
})

test('a version 1 save is upgraded on the way in, and the file itself is left alone',t=>{
  const s=box(t,v1),u=s.open().player(A)
  assert.deepEqual([u.name,u.coins,u.wins,u.progress.cpuWins,u.bestStreak,u.tracker],['Maker',420,0,31,9,KEY])
  assert.deepEqual(u.earned,{})
  assert.deepEqual(u.unlocked,{})
  assert.equal(readFileSync(s.old,'utf8'),JSON.stringify(v1))
})

test('a damaged save.json stops the start, is left alone, and is copied once it is repaired',t=>{
  const s=box(t,'{"host":"a')
  assert.throws(()=>s.open(),/save\.json is damaged and could not be read\. It has not been changed/)
  assert.throws(()=>s.open(),/damaged/)
  assert.equal(readFileSync(s.old,'utf8'),'{"host":"a')
  s.write(v2)
  assert.equal(s.open().player(A).coins,420)
})

test('a crash in the middle of copying leaves nothing behind, and the next start copies it all',t=>{
  const s=box(t,v2)
  const child=spawnSync(process.execPath,['--input-type=module','-e',`
    import {DatabaseSync} from 'node:sqlite'
    import {openStore} from ${JSON.stringify(new URL('./store.js',import.meta.url).href)}
    const exec=DatabaseSync.prototype.exec
    DatabaseSync.prototype.exec=function(sql){
      if(sql==='COMMIT'&&this.prepare('SELECT count(*) n FROM players').get().n===2)process.kill(process.pid,'SIGKILL')
      return exec.call(this,sql)
    }
    openStore(${JSON.stringify(s.file)},{local:true})`])
  assert.equal(child.signal,'SIGKILL')
  const halfway=new DatabaseSync(s.file)
  assert.equal(halfway.prepare('SELECT count(*) n FROM players').get().n,0)
  halfway.close()
  const db=s.open()
  assert.deepEqual([db.host,db.player(A).coins,db.player(B).coins],[A,420,30])
})

test('two players who somehow share a connection key both get in, and the first one keeps it',t=>{
  const s=box(t,{...v2,users:{[A]:{name:'One',tracker:KEY},[B]:{name:'Two',tracker:KEY}}}),db=s.open()
  assert.equal(db.byTracker(KEY).id,A)
  assert.equal(db.player(B).name,'Two')
  assert.match(db.player(B).tracker,/^[a-f0-9]{32}$/)
  assert.notEqual(db.player(B).tracker,KEY)
})

test('one player can only claim so many logs, and keeps the ones they have',t=>{
  const s=box(t,v2),db=s.open(),log=i=>i.toString(16).padStart(16,'0')
  db.transaction(()=>{for(let i=0;i<KEEP.logs;i++)assert.equal(db.claimLog(A,log(i),'pc'),true)})
  assert.deepEqual([db.claimLog(A,log(KEEP.logs),'pc'),db.claimLog(A,log(0),'pc'),db.claimLog(B,log(KEEP.logs),'pc')],[false,true,true])
  db.dropLogs(A)
  assert.equal(db.claimLog(A,log(KEEP.logs),'pc'),true)
})

test('without a save.json there is a new host, who is still the host next time',t=>{
  const s=box(t),first=s.open(),{host}=first
  assert.match(host,/^[a-f0-9]{32}$/)
  assert.equal(first.player(host).coins,0)
  first.close()
  s.write(v2)
  assert.equal(s.open().host,host)
  assert.equal(s.said.length,0)
})

test('online there is no host, and save.json is not read',t=>{
  const db=box(t,v2).open({local:false})
  assert.equal(db.host,null)
  assert.equal(db.player(A),undefined)
})

test('files that are not ours, or from a newer version, are refused and left alone',t=>{
  const s=box(t,v2)
  assert.throws(()=>openStore(s.old,{local:true}),/save\.json is not a SwarmBrawl database\. It has not been changed/)
  assert.equal(readFileSync(s.old,'utf8'),JSON.stringify(v2))
  assert.throws(()=>openStore(join(s.dir,'new.json'),{local:true}),/not a SwarmBrawl database/)
  writeFileSync(s.file,'{"version":2}')
  assert.throws(()=>s.open(),/not a SwarmBrawl database/)
  assert.equal(readFileSync(s.file,'utf8'),'{"version":2}')
  rmSync(s.file)
  const newer=new DatabaseSync(s.file)
  newer.exec('CREATE TABLE later(x);PRAGMA user_version=3')
  newer.close()
  const before=readFileSync(s.file)
  assert.throws(()=>s.open(),/newer version of SwarmBrawl\. It has not been changed/)
  assert(readFileSync(s.file).equals(before))
  const early=new DatabaseSync(s.file)
  early.exec('PRAGMA user_version=1')
  early.close()
  assert.throws(()=>s.open(),/early test version of SwarmBrawl\. It has not been changed/)
})

test('only the owner of the computer can read the database',{skip:process.platform==='win32'},t=>{
  const s=box(t)
  s.open()
  for(const end of ['','-wal','-shm'])assert.equal(statSync(s.file+end).mode&0o777,0o600)
})

test('the leaderboard has the best 100 with a ranked win, and equal trophies share a place',t=>{
  const db=box(t).open(),key=n=>String(n).padStart(32,'0')
  for(let n=0;n<120;n++)db.addPlayer(key(n),{...newUser(key(n)),name:'P'+n,country:n%3?'IT':'FR',trophies:Math.floor(n/2)*10,wins:n?2:0})
  const {board,rank,total}=db.board('',key(118))
  assert.deepEqual([board.length,rank,total],[KEEP.board,1,119])
  assert.deepEqual({...board[0]},{name:'P118',title:'',country:'IT',trophies:590,wins:2,agent:'barista',rank:1,you:true})
  assert.deepEqual(board.slice(1,4).map(x=>[x.name,x.trophies,x.rank,x.you]),[['P119',590,1,undefined],['P116',580,3,undefined],['P117',580,3,undefined]])
  assert.deepEqual([1,0].map(n=>db.board('',key(n)).rank),[119,null])
  assert.equal(db.board('').rank,null)
})
test('the leaderboard of a country has its own places, and nobody has one in another',t=>{
  const db=box(t).open(),add=(k,name,country,trophies,wins=1)=>db.addPlayer(k,{...newUser(k),name,country,trophies,wins})
  add(A,'Ada','IT',300)
  add(B,'Bob','FR',500)
  add(C,'Cleo','IT',200)
  add('d'.repeat(32),'Dan','IT',900,0)
  assert.deepEqual(db.board('IT',C).board.map(x=>[x.name,x.rank]),[['Ada',1],['Cleo',2]])
  assert.deepEqual([db.board('IT',C).rank,db.board('IT',C).total,db.board('FR',C).rank,db.board('',C).rank],[2,2,null,3])
  assert.deepEqual(db.board('DE',C),{board:[],rank:null,total:0})
})

test('recent fights are told from each side, newest first, and are forgotten after 90 days',t=>{
  const db=box(t,v2).open(),now=Date.now(),fight=more=>db.addResult({at:now,keys:[A,B],winner:0,kind:'ranked',rounds:9,trophies:[30,-8],...more})
  db.update(B,u=>{u.trophies=70;u.country='IT'})
  fight({at:now-5000})
  fight({at:now-4000,keys:[B,A],winner:2,trophies:[0,0],ended:'time'})
  fight({at:now-3000,keys:[A,null],winner:1,kind:'practice',trophies:[0,0]})
  const foe={name:'Friend',title:'',country:'IT',trophies:70}
  assert.deepEqual(db.history(A),[
    {at:now-3000,kind:'practice',won:false,trophies:0,rounds:9,ended:null,foe:null},
    {at:now-4000,kind:'ranked',won:null,trophies:0,rounds:9,ended:'time',foe},
    {at:now-5000,kind:'ranked',won:true,trophies:30,rounds:9,ended:null,foe}])
  assert.deepEqual(db.history(B).map(x=>[x.won,x.trophies,x.foe.name]),[[null,0,'Maker'],[false,-8,'Maker']])
  for(let i=0;i<30;i++)fight({at:now+i})
  assert.deepEqual([db.history(A).length,db.history(A)[0].at,db.history(C)],[KEEP.history,now+29,[]])
  fight({at:now-(KEEP.results+1)*DAY,keys:[C,A]})
  assert.equal(db.history(C).length,1)
  db.forget()
  assert.deepEqual([db.history(C).length,db.history(A).length],[0,KEEP.history])
})

test('ranked fights are counted per opponent, whoever came first, and the computer is one of them',t=>{
  const db=box(t,v2).open(),fight=(at,keys,kind='ranked')=>db.addResult({at,keys,winner:0,kind,rounds:3,trophies:[0,0]})
  fight(100,[A,B])
  fight(200,[B,A])
  fight(300,[A,B],'room')
  fight(300,[A,C])
  fight(300,[A,null])
  fight(400,[A,null],'practice')
  assert.deepEqual([db.met(A,B,0),db.met(B,A,0),db.met(A,B,150),db.met(A,null,0),db.met(B,null,0),db.met(A,null,301)],[2,2,1,1,0,0])
})

test('of fights that cost nothing to start only the newest are kept, and that never brings back a fight for trophies',t=>{
  const {file,open}=box(t,v2),db=open(),many=(n,at,keys,kind)=>{for(let i=0;i<n;i++)db.addResult({at:at+i,keys,winner:0,kind,rounds:3,trophies:[0,0]})}
  many(50,100,[A,B],'ranked')
  many(MATCH.computerADay,200,[A,null],'ranked')
  many(100,300,[A,null],'practice')
  many(1,400,[A,C],'room')
  many(100,500,[A,B],'room')
  assert.deepEqual([db.met(A,B,0),db.met(A,null,0)],[50,MATCH.computerADay])
  many(100,700,[A,null],'ranked')
  many(1,900,[B,null],'practice')
  assert.deepEqual([db.met(A,B,0),db.met(A,null,0)],[50,KEEP.history])
  assert(db.met(A,null,700)>=MATCH.computerADay)
  assert.deepEqual([db.history(A).length,db.history(C).length],[KEEP.history,1])
  const disk=new DatabaseSync(file,{readOnly:true}),{n}=disk.prepare('SELECT count(*) n FROM results').get()
  disk.close()
  assert.equal(n,50+3*KEEP.history+2)
})

test('a login belongs to the GitHub account that used it here first, also in a database from before that was kept',t=>{
  const {file,open}=box(t),db=open({local:false})
  db.addPlayer(A,undefined,{id:1,login:'Ada'})
  db.claimLogin('ada',2)
  assert.equal(db.ownerOf('ada'),2)
  assert.equal(db.ownerOf('bob'),undefined)
  db.addPlayer(B,undefined,{id:3,login:'Bob'})
  db.close()
  const again=open({local:false})
  assert.deepEqual([again.ownerOf('ADA'),again.ownerOf('bob')],[2,3])
  again.addPlayer(C,undefined,{id:4,login:'bob'})
  again.close()
  const disk=new DatabaseSync(file)
  disk.exec("DROP TABLE logins;UPDATE players SET created=1 WHERE github=4")
  disk.close()
  assert.equal(open({local:false}).ownerOf('bob'),4)
})

test('the first computer to report a log is the one that counts it, until it has been silent for a week',t=>{
  t.mock.timers.enable({apis:['Date'],now:1e12})
  const db=box(t,v2).open(),log='0123456789abcdef',owns=(player,sender)=>db.claimLog(player,log,sender),later=days=>{t.mock.timers.tick(days*DAY);db.forget()}
  assert.deepEqual([owns(A,B),owns(A,C),owns(A,B),owns(B,C)],[true,false,true,true])
  later(USAGE.logFree-1)
  assert.deepEqual([owns(A,C),owns(A,B)],[false,true])
  later(USAGE.logFree-1)
  assert.equal(owns(A,C),false)
  later(2)
  assert.deepEqual([owns(A,C),owns(A,B)],[true,false])
  db.dropLogs(A)
  assert.deepEqual([owns(A,B),owns(B,A)],[true,true])
})

test('only players who are still let in stay logged in',t=>{
  const db=box(t).open({local:false})
  db.addPlayer(A,undefined,{id:1,login:'Ada'})
  db.addPlayer(B,undefined,{id:2,login:'Bob'})
  for(const [session,player] of [['one',A],['two',A],['three',B]])db.addSession(session,player,Date.now()+DAY)
  db.setLogin(B,'Bobby')
  const asked=[]
  db.keepSessions(account=>{asked.push(account);return account.login==='Bobby'})
  assert.deepEqual(asked.sort((a,b)=>a.github-b.github).map(x=>({...x})),[{login:'Ada',github:1},{login:'Bobby',github:2}])
  assert.deepEqual(['one','two','three'].map(db.playerIn),[undefined,undefined,B])
})

test('a coding tool that is new since a player was last saved starts at nothing',t=>{
  const db=box(t,v2).open()
  db.update(A,u=>{delete u.progress.tools.codex;u.progress.tools.claude.tokens=5})
  const {tools}=db.player(A).progress
  assert.deepEqual([tools.codex,tools.claude.tokens],[{tokens:0,prompts:0,days:[],recent:{}},5])
})

test('changes made one after another all count, and a failed one changes nothing',t=>{
  const db=box(t,v2).open()
  db.update(A,u=>{u.coins+=30})
  db.update(A,u=>{u.progress.cpuWins++})
  assert.deepEqual([db.player(A).coins,db.player(A).progress.cpuWins],[450,31])
  assert.throws(()=>db.transaction(()=>{
    db.update(A,u=>{u.coins=0})
    throw Error('no')
  }),/no/)
  assert.equal(db.player(A).coins,450)
})

test('says so when an older version changed save.json after it was copied',t=>{
  const s=box(t,v2)
  s.open().close()
  s.said.length=0
  s.open().close()
  assert.deepEqual(s.said,[])
  utimesSync(s.old,new Date(),new Date(Date.now()+5000))
  s.open()
  assert.match(s.said[0],/changed .*save\.json after it was copied/)
})

test('a database is only ever used by one game at a time',t=>{
  const s=box(t),first=s.open()
  assert.throws(()=>s.open({local:true,patience:0}),/already using .*save\.db/)
  first.close()
  assert.equal(s.open({local:true,patience:0}).host,first.host)
})
