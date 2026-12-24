import test from 'node:test'
import assert from 'node:assert/strict'
import {agents,TYPES} from './agents.js'
import {achievements,award,noteDay,noteWin} from './achievements.js'
import {newPlayer} from './player.js'
import {BADGES,LEAGUES} from './settings.js'

const ids=u=>award(u,1).map(a=>a.id).sort()
const used=(u,tool,day,night=false)=>noteDay(u.progress,tool,day,night)
// Every id a save from before the leagues can hold. Titles refer to them.
const OLD=[...['claude','codex','antigravity'].flatMap(f=>['first','25m','days','100m','gauntlet','300m'].map(k=>f+'-'+k)),
 ...[100,250,500,1000,5000,10000].map(n=>'total-'+n+'m'),'warm-up','week-one','habit-loop','centurion','night-owl','weekend-warrior','polyglot','first-blood','spar-cleared','rival-cleared','boss-cleared','lan-champion','unbroken']

test('43 badges: all 37 old ones and six new, each with its own name and 20 to 250 coins',()=>{
 const all=achievements.map(a=>a.id)
 assert.deepEqual([all.length,new Set(all).size,new Set(achievements.map(a=>a.name)).size],[43,43,43])
 assert.deepEqual(all.filter(id=>!OLD.includes(id)).sort(),['first-ranked','first-upgrade','max-level','reach-champion','reach-gold','second-tool'])
 assert.equal(OLD.filter(id=>!all.includes(id)).length,0)
 for(const a of achievements)assert(a.coins>=20&&a.coins<=250,a.id)
 assert.deepEqual(ids(newPlayer()),[])
})
test('token badges count new tokens, and their names say how many',()=>{
 const u=newPlayer(),{claude}=u.progress.tools,named=id=>achievements.find(a=>a.id===id)
 assert.deepEqual([named('claude-25m').name,named('claude-25m').rule],['Claude 5M','Use 5M new tokens in Claude Code'])
 assert.deepEqual([named('total-10000m').name,named('total-10000m').rule],['Billionaire','Use 1B new tokens across all tools'])
 claude.tokens=BADGES.family[0]-1
 assert.deepEqual(ids(u),[])
 claude.tokens++
 assert.deepEqual(ids(u),['claude-25m'])
 assert.deepEqual(ids(u),[])
 claude.tokens=BADGES.total[3]
 assert.deepEqual(ids(u),['claude-100m','claude-300m','total-1000m','total-100m','total-250m','total-500m'])
})
test('days, streaks, nights, weekends and more than one tool',()=>{
 const u=newPlayer()
 // Seven separate days, never two in a row.
 for(let i=0;i<7;i++)used(u,'codex','2026-12-'+String(1+2*i).padStart(2,'0'),true)
 used(u,'codex','2026-12-01')
 assert.deepEqual(ids(u),['codex-days','codex-first'])
 assert.equal(u.progress.nights.length,7)
 used(u,'claude','2026-12-02')
 assert.deepEqual(ids(u),['claude-first','second-tool','warm-up'])
 used(u,'claude','2026-12-01');used(u,'antigravity','2026-12-01')
 assert.deepEqual(ids(u),['antigravity-first','polyglot'])
 // 2026-12-05 is a Saturday. Both days of one weekend count once.
 const w=newPlayer()
 for(const d of ['2026-12-05','2026-12-06','2026-12-12','2026-12-14'])used(w,'claude',d)
 assert.equal(achievements.find(a=>a.id==='weekend-warrior').value(w),2)
})
test('element badges count the whole team beaten; the Gauntlet counts knockouts by one family',()=>{
 const u=newPlayer(),[one,two]=[TYPES.slice(0,3),TYPES.slice(3)]
 const win=(types,difficulty,by)=>{
  const foes=types.map(t=>agents.find(a=>a.type===t&&a.family==='claude').id)
  noteWin(u,{kind:'practice',cpu:true,difficulty,foes,knockouts:foes.map((id,i)=>({id,by:by[i%by.length]}))})
 }
 win(one,'spar',['tracer']);win(two,'spar',['tracer'])
 assert.deepEqual(u.progress.gauntlet.codex,[])
 assert.deepEqual(ids(u),['first-blood','spar-cleared'])
 win(one,'rival',['tracer','barista','tracer'])
 assert.deepEqual(u.progress.gauntlet,{claude:[one[1]],codex:[one[0],one[2]].sort(),antigravity:[]})
 win(two,'boss',['tracer'])
 assert.deepEqual(ids(u),[])
 win(one,'rival',['gamer'])
 assert.deepEqual(ids(u),['codex-gauntlet'])
 win(two,'rival',['tracer'])
 assert.deepEqual(ids(u),['rival-cleared'])
 noteWin(u,{kind:'room',cpu:false})
 assert.deepEqual(ids(u),['lan-champion'])
 noteWin(u,{kind:'ranked',cpu:false})
 assert.deepEqual(ids(u),['first-ranked'])
 for(let n=0;n<2;n++)noteWin(u,{kind:'room',cpu:false})
 assert.deepEqual([u.wins,u.streak,ids(u)],[10,10,['unbroken']])
})
test('Gold and Champion are badges too',()=>{
 const u=newPlayer(),at=id=>LEAGUES.find(l=>l.id===id).from
 u.trophies=at('gold')-1
 assert.deepEqual(ids(u),[])
 u.trophies=at('gold')
 assert.deepEqual(ids(u),['reach-gold'])
 u.trophies=at('champion')
 assert.deepEqual(ids(u),['reach-champion'])
})
