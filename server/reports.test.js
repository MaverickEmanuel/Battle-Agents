import test from 'node:test'
import assert from 'node:assert/strict'
import { DAY, dayOf } from '../shared/days.js'
import { KEEP, USAGE } from '../shared/settings.js'
import { clock, online, report, sent, start } from './testkit.js'

const lan = '192.168.1.45', [A,B,C] = ['a','b','c'].map(x => x.repeat(32)), LOG = 'fedcba9876543210'
async function connected(t) {
  const game = start(t), guest = game.client(lan), {me} = await guest('name', {name:'Guest'})
  const send = (reports, more, status) => guest('track', sent(me.tracker, reports, more), status)
  return { ...game, guest, token:me.tracker, send, claude:async () => (await guest('state')).me.progress.tools.claude }
}

test('hello names the player and lists the computer, before anything is counted', async t => {
  clock(t)
  const {guest,token} = await connected(t), page = await guest.listen('one')
  assert.deepEqual(await guest('track', {token,from:A,os:'linux',hello:true}), {ok:true,name:'Guest'})
  assert.equal(page.news(), 1)
  await guest('track', {token,from:B,os:'<b>',hello:true})
  assert.deepEqual((await guest('state')).me.computers, {[B]:{os:'',at:1e12},[A]:{os:'linux',at:1e12}})
})

test('a batch that is sent again counts once, also after another hello', async t => {
  const {guest,token,send,claude} = await connected(t), batch = C, one = [report('claude',5)]
  assert.deepEqual(await send(one, {from:A,batch}), {ok:true,name:'Guest'})
  await guest('track', {token,from:A,os:'darwin',hello:true})
  assert.deepEqual(await send(one, {from:A,batch}), {ok:true,name:'Guest'})
  assert.deepEqual([(await claude()).prompts,(await claude()).tokens], [1,5])
  await send(one, {from:A})
  assert.equal((await claude()).prompts, 2)
})

test('a request that is wrong is refused, and its batch can still be sent', async t => {
  const {host,guest,token,send,claude} = await connected(t), good = report('claude',5), theirs = (await host('state')).me.tracker
  for (const reports of [[],'x',{},Array(21).fill(good)]) await send(reports, {from:A,batch:B}, 400)
  for (const more of [{from:'__proto__'},{from:undefined},{batch:'x'},{batch:undefined}]) await send([good], more, 400)
  for (const key of ['0'.repeat(32),{},undefined]) assert.match((await send([good], {token:key}, 400)).error, /^This connection key is not valid/)
  assert.match((await send([good], {token:theirs}, 400)).error, /^The game counts its own computer/)
  // Trackers from before the plugin counted rereading too, and don't name their system.
  assert.match((await send([good], {os:undefined}, 400)).error, /^Update SwarmBrawl/)
  assert.deepEqual([(await claude()).prompts,(await guest('state')).me.computers], [0,{}])
  await guest('track', sent(token, [good], {from:A,batch:B}))
  assert.equal((await claude()).prompts, 1)
})

test('a report the game can\'t read is left out, and the rest of the batch counts', async t => {
  const {send,claude,guest} = await connected(t), good = report('claude',5)
  const bad = [null,report('claude',-1),report('newtool',1),{...good,log:undefined},{...good,log:'../../etc/passwd'},{...good,day:'2026-02-31'}]
  assert.equal((await send([...bad,good], {from:A})).ok, true)
  assert.deepEqual([(await claude()).prompts,(await claude()).tokens], [1,5])
  assert.deepEqual(Object.keys((await guest('state')).me.progress.tools), ['claude','codex','antigravity'])
})

test('two computers add up, but a log they share counts once', async t => {
  const tick = clock(t), {send,claude} = await connected(t), own = log => [report('claude',10,1,log)]
  await send(own(LOG), {from:A})
  await send(own(LOG), {from:B})
  await send(own('1111222233334444'), {from:B})
  await send(own(LOG), {from:A})
  assert.deepEqual([(await claude()).prompts,(await claude()).tokens], [3,30])
  tick(USAGE.logFree * DAY - 60000)
  assert.equal((await send(own(LOG), {from:B})).ok, true)
  assert.equal((await claude()).prompts, 3)
  tick(120000)
  await send(own(LOG), {from:B})
  assert.equal((await claude()).prompts, 4)
  await send(own(LOG), {from:A})
  assert.equal((await claude()).prompts, 4)
})

test('a new key shuts the old one out, and forgets the computers and their logs', async t => {
  const {guest,token,send,claude} = await connected(t)
  await send([report('claude',5)], {from:A})
  const {me} = await guest('newkey')
  assert.match(me.tracker, /^[a-f0-9]{32}$/)
  assert.notEqual(me.tracker, token)
  assert.deepEqual(me.computers, {})
  await send([report('claude',5)], {from:A}, 400)
  await send([report('claude',5)], {from:B,token:me.tracker})
  assert.deepEqual([(await claude()).prompts,Object.keys((await guest('state')).me.computers)], [2,[B]])
})

test('the ten computers heard from last are listed', async t => {
  const tick = clock(t), {send,guest} = await connected(t), name = i => String(i).padStart(32,'0')
  for (let i = 0; i < KEEP.computers + 2; i++) {
    await send([report('claude',1)], {from:name(i)})
    tick(1000)
    await send([report('claude',1)], {from:A})
    tick(1000)
  }
  assert.deepEqual(Object.keys((await guest('state')).me.computers), [A,...Array.from({length:KEEP.computers - 1}, (_, i) => name(KEEP.computers + 1 - i))])
})

test('work turns into coins, badges and agents at once, on whatever page is open', async t => {
  const game = await online(t), ada = await game.player('ada'), page = await ada.listen('a'), {me} = await ada('state'), plugin = game.browser()
  assert.deepEqual(await plugin('track', sent(me.tracker, [report('claude',USAGE.tokensADay * 3)])), {ok:true,name:'ada'})
  await page.told()
  const after = (await ada('state')).me
  assert.deepEqual([after.progress.tools.claude.tokens,Object.keys(after.unlocked)], [USAGE.tokensADay,['headphones']])
  assert.deepEqual(Object.keys(after.earned).sort(), ['claude-25m','claude-first'])
  assert(after.coins > 0)
  await page.close()
})

test('days nobody can have worked are left out, and don\'t claim a log', async t => {
  const game = await online(t), ada = await game.player('ada'), {me} = await ada('state'), plugin = game.browser()
  const on = (day, log) => ({...report('claude',1000,1,log),day}), send = (from, reports) => plugin('track', sent(me.tracker, reports, {from}))
  await send(A, [on('0001-01-01',LOG),on('9999-12-31',LOG),on(dayOf(Date.now() - 3 * DAY),LOG)])
  assert.deepEqual((await ada('state')).me.progress.tools.claude, {tokens:0,prompts:0,days:[],recent:{}})
  await send(B, [on(dayOf(Date.now()),LOG),on('2020-05-05',LOG)])
  const {tokens,days} = (await ada('state')).me.progress.tools.claude
  assert.deepEqual([tokens,days.length], [1000,1])
})

test('a guest of a local game can report from the day before they joined, for time zones, until tomorrow', async t => {
  clock(t)
  const {send,claude} = await connected(t), day = n => dayOf(1e12 + n * DAY)
  await send(Array.from({length:17}, (_, i) => ({...report('claude',1000,1,LOG.slice(2) + (10 + i)),day:day(i - 14)})), {from:A})
  assert.deepEqual((await claude()).days, [day(-1),day(0),day(1)])
})
