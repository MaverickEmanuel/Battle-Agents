import test from 'node:test'
import assert from 'node:assert/strict'
import {agents,STARTERS,TYPES} from './agents.js'
import {achievements,award,hasAgent,longestStreak,newProgress,owned,recordReport,recordWin,unlockFor,validReport} from './achievements.js'

const user=()=>({count:0,streak:0,earned:{},progress:newProgress()})
const report=(tool,day,extra={})=>({tool,day,night:false,prompts:1,tokens:0,...extra})
const ids=list=>list.map(a=>a.id).sort()

test('37 achievements, and each fighter has exactly one way in',()=>{
  assert.equal(achievements.length,37)
  assert.equal(new Set(achievements.map(a=>a.id)).size,37)
  assert.equal(new Set(achievements.map(a=>a.name)).size,37)
  for(const a of agents){
    const goal=unlockFor(a.id)
    assert.equal(!goal,STARTERS.includes(a.id))
    // Tool only: a fighter comes from its own family's tool.
    if(goal)assert.equal(goal.family,a.family)
    assert.equal(achievements.filter(x=>x.agent===a.id).length,goal?1:0)
  }
  assert.deepEqual(ids(award(user())),[])
  assert.deepEqual(owned(user()).sort(),[...STARTERS].sort())
})

test('tokens unlock only their own family, once',()=>{
  const u=user()
  recordReport(u,report('claude','2026-12-01',{tokens:24_999_999}))
  assert.deepEqual(ids(award(u,5)),['claude-first'])
  recordReport(u,report('claude','2026-12-01',{prompts:0,tokens:1}))
  assert.deepEqual(ids(award(u,9)),['claude-25m'])
  assert.equal(u.earned['claude-25m'],9)
  assert.deepEqual(award(u),[])
  assert(hasAgent(u,'headphones'))
  assert(!hasAgent(u,'gamer'))
  assert(!hasAgent(u,'hardhat'))
  recordReport(u,report('claude','2026-12-01',{prompts:0,tokens:275_000_000}))
  assert.deepEqual(ids(award(u)),['claude-100m','claude-300m','total-100m','total-250m'])
  assert.equal(u.count,1)
})

test('days, streaks, nights, weekends and using all three tools',()=>{
  assert.equal(longestStreak(['2026-02-27','2026-02-28','2026-03-01','2026-03-03']),3)
  assert.equal(longestStreak([]),0)
  const u=user()
  // Seven separate days, never two in a row.
  for(let i=0;i<7;i++)recordReport(u,report('codex','2026-12-'+String(1+2*i).padStart(2,'0'),{night:true}))
  recordReport(u,report('codex','2026-12-01'))
  assert.deepEqual(ids(award(u)),['codex-days','codex-first'])
  assert(hasAgent(u,'nightshift'))
  assert.equal(u.progress.nights.length,7)
  // Token-only news doesn't make a day count as used.
  recordReport(u,report('claude','2026-12-02',{prompts:0,tokens:10}))
  assert.equal(u.progress.tools.claude.days.length,0)
  recordReport(u,report('claude','2026-12-01'));recordReport(u,report('antigravity','2026-12-01'))
  assert(ids(award(u)).includes('polyglot'))
  // 2026-12-05 is a Saturday. Both days of one weekend count once.
  const w=user(),rule=achievements.find(a=>a.id==='weekend-warrior')
  for(const d of ['2026-12-05','2026-12-06','2026-12-12','2026-12-14'])recordReport(w,report('claude',d))
  assert.equal(rule.value(w.progress),2)
})

test('element goals count the whole team beaten; the Gauntlet counts knockouts by one family',()=>{
  const u=user(),of=(f,types)=>types.map(t=>agents.find(a=>a.type===t&&a.family===f).id)
  const win=(types,difficulty,by)=>{const foes=of('claude',types);u.streak++;recordWin(u,{solo:true,difficulty,foes,knockouts:foes.map((id,i)=>({id,by:by[i%by.length]}))})}
  const [one,two]=[TYPES.slice(0,3),TYPES.slice(3)]
  win(one,'spar',['tracer']);win(two,'spar',['tracer'])
  assert.deepEqual(u.progress.gauntlet.codex,[])
  assert.deepEqual(ids(award(u)),['first-blood','spar-cleared'])
  // Each agent's knockouts count for its own family only.
  win(one,'rival',['tracer','barista','tracer'])
  assert.deepEqual(u.progress.gauntlet,{claude:[one[1]],codex:[one[0],one[2]].sort(),antigravity:[]})
  win(two,'boss',['tracer'])
  assert.deepEqual(award(u),[])
  win(one,'rival',['gamer'])
  assert.deepEqual(award(u),[])
  recordReport(u,report('codex','2026-12-01'))
  assert.deepEqual(ids(award(u)),['codex-first','codex-gauntlet'])
  assert(hasAgent(u,'courier'))
  win(two,'rival',['tracer'])
  assert.deepEqual(ids(award(u)),['rival-cleared'])
  recordWin(u,{solo:false,foes:['barista','tracer','astronomer'],knockouts:[]})
  assert.deepEqual(ids(award(u)),['lan-champion'])
})

test('tracker reports are checked',()=>{
  assert(validReport(report('claude','2026-12-01')))
  for(const bad of [null,{},report('gemini','2026-12-01'),report('claude','yesterday'),report('claude','2026-13-01'),report('claude','2026-12-01',{prompts:-1}),report('claude','2026-12-01',{prompts:1.5}),report('claude','2026-12-01',{tokens:'9'}),report('claude','2026-12-01',{tokens:1e12}),report('__proto__','2026-12-01')])assert(!validReport(bad))
})
