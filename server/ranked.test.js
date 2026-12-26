import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { DAY } from '../shared/days.js'
import { hpOf } from '../shared/fight.js'
import { cpuFor, worth } from '../shared/league.js'
import { COINS, LEAGUES, MATCH } from '../shared/settings.js'
import { clock, pick, start, TEAM } from './testkit.js'

const SECOND = 1000, NOTHING = {win:0,lose:0}, PAID = {'first-ranked':1,'lan-champion':1}
// Players with a page open, by name. Each gets the trophies, levels and so on it is given.
async function players(t, all, options) {
  const tick = clock(t), game = start(t, options), people = {}
  for (const [i,[name,data]] of Object.entries(all).entries()) {
    const ask = i ? game.client('192.168.1.' + (i + 10)) : game.host
    await ask('name', {name})
    game.adjust(name, data)
    people[name] = Object.assign(ask, { page:await ask.listen('one'), seek:async more => (await ask('ranked', {team:TEAM,...more})).game })
  }
  return { ...game, ...people, tick }
}
const trophies = saved => Object.fromEntries(saved().users.map(u => [u.name,u.trophies]))

test('two players near each other fight at once, and get what they were told', async t => {
  const {Ada,Bob,saved} = await players(t, {Ada:{trophies:500,levels:{tracer:3}},Bob:{trophies:460}})
  const waiting = await Ada.seek()
  assert.deepEqual([waiting.kind,waiting.p.length,waiting.looking], ['ranked',1,MATCH.wait * SECOND])
  Ada.page.news()
  const hers = worth(500,460), his = worth(460,500), {game,left} = await Bob('ranked', {team:TEAM})
  assert.deepEqual([game.kind,game.solo,game.worth,game.looking,left], ['ranked',false,his,undefined,35000])
  assert.deepEqual(game.p.map(p => [p.name,p.trophies,p.country,p.team.map(a => a.level)]), [['Bob',460,'',[1,1,1]],['Ada',500,'',[1,3,1]]])
  assert.equal(game.p[1].team[1].hp, hpOf(3))
  assert.equal(Ada.page.news(), 1)
  assert.deepEqual((await Ada('state')).game.worth, hers)
  await Bob('leave')
  const {me,game:end} = await Ada('state')
  assert.deepEqual([end.winner,end.ended,end.result.trophies,end.result.coins], [0,'left',hers.win,0])
  assert.deepEqual([me.trophies,me.wins,me.streak], [500 + hers.win,1,1])
  assert.deepEqual(trophies(saved), {Ada:500 + hers.win,Bob:460 - his.lose})
  const [{at,...row}] = (await Bob('history')).history
  assert.equal(at, 1e12)
  assert.deepEqual(row, {kind:'ranked',won:false,trophies:-his.lose,rounds:0,ended:'left',foe:{name:'Ada',title:'',country:'',trophies:500 + hers.win}})
})

test('a fight that is fought out pays coins by league, and the first win of the day more', async t => {
  const {Ada,Bob} = await players(t, {Ada:{trophies:500,leagues:{silver:1},earned:PAID},Bob:{trophies:500}})
  await Ada.seek()
  let theirs = await Bob.seek()
  for (let i = 0; i < COINS.fullFight; i++) {
    await Ada('pick', pick((await Ada('state')).game,2))
    theirs = (await Bob('pick', pick(theirs,2))).game
  }
  await Bob('leave')
  const {me,game:{result}} = await Ada('state'), coins = COINS.win.silver + COINS.firstWin
  assert.deepEqual([result.coins,result.firstWin,result.badges], [coins,COINS.firstWin,[]])
  assert.deepEqual([me.coins,me.daily], [coins,{day:'2001-09-09',coins,won:true}])
})

test('a search widens every second, and takes the closest', async t => {
  const far = MATCH.window + 2 * MATCH.widen, {Ada,Bob,Cleo,tick} = await players(t, {Ada:{trophies:1000},Bob:{trophies:1000 + far},Cleo:{trophies:1000 - far + 10}})
  for (const p of [Ada,Bob,Cleo]) assert.equal((await p.seek()).p.length, 1)
  tick(SECOND)
  assert.equal((await Ada('state')).game.p.length, 1)
  tick(SECOND)
  assert.equal((await Ada('state')).game.p[1].name, 'Cleo')
  assert.equal((await Bob('state')).game.p.length, 1)
})

test('of two just as close, the one who has waited longer is taken', async t => {
  const {Ada,Bob,Cleo,tick} = await players(t, {Ada:{trophies:1000},Bob:{trophies:1000 + 2 * MATCH.window},Cleo:{trophies:1000 + MATCH.window}})
  await Ada.seek()
  tick(SECOND)
  await Bob.seek()
  assert.equal((await Cleo.seek()).p[1].name, 'Ada')
})

test('nobody is further away than the widest search', async t => {
  const {Ada,Bob,tick} = await players(t, {Ada:{},Bob:{trophies:MATCH.widest + 1}})
  await Ada.seek()
  await Bob.seek()
  tick(MATCH.wait * SECOND)
  assert.deepEqual([(await Ada('state')).game.solo,(await Bob('state')).game.solo], [true,true])
})

test('when nobody comes, a computer of the player\'s strength does, and there is no clock', async t => {
  const {Ada,tick,restart,saved} = await players(t, {Ada:{trophies:800}}), {level,difficulty} = cpuFor(800), stake = worth(800,800,{cpu:true})
  await Ada.seek()
  tick(MATCH.wait * SECOND - SECOND)
  assert.equal((await Ada('state')).game.looking, SECOND)
  Ada.page.news()
  tick(SECOND)
  assert.equal(Ada.page.news(), 1)
  const {game,left,computerLeft} = await Ada('state'), [,{team,...computer}] = game.p
  assert.deepEqual([game.kind,game.solo,game.difficulty,game.worth,left,computerLeft], ['ranked',true,difficulty,stake,undefined,MATCH.computerADay])
  assert.deepEqual([computer,team.map(a => a.level)], [{name:'Computer',title:'',trophies:null,country:''},[level,level,level]])
  tick(20 * 36e5)
  await Ada('pick', pick(game,0))
  restart()
  tick(23 * 36e5)
  assert.deepEqual([(await Ada('state')).game.round,trophies(saved)], [1,{Ada:800}])
  tick(DAY + 60 * SECOND)
  assert.equal((await Ada('state')).game, undefined)
  const [{won,trophies:change,foe,ended}] = (await Ada('history')).history
  assert.deepEqual([won,change,foe,ended,trophies(saved)], [false,-stake.lose,null,'left',{Ada:800 - stake.lose}])
})

test('only the first fights of a day against the computer move trophies', async t => {
  const {Ada,tick} = await players(t, {Ada:{trophies:1000}}), day = MATCH.computerADay
  async function lose() {
    await Ada.seek()
    tick(MATCH.wait * SECOND)
    const {game} = await Ada('state'), after = await Ada('leave')
    return [game.worth.lose > 0,after.computerLeft]
  }
  for (let n = 1; n <= day; n++) assert.deepEqual(await lose(), [true,day - n])
  const {me:{trophies:kept}} = await Ada('state')
  assert(kept < 1000)
  await Ada.seek()
  tick(MATCH.wait * SECOND)
  assert.deepEqual((await Ada('state')).game.worth, NOTHING)
  assert.equal((await Ada('leave')).me.trophies, kept)
  tick(DAY)
  assert.equal((await Ada('state')).computerLeft, day)
  assert.deepEqual(await lose(), [true,day - 1])
})

test('two players only meet so often in a day', async t => {
  const {Ada,Bob,tick} = await players(t, {Ada:{},Bob:{}})
  for (let n = 0; n < MATCH.sameFoeADay; n++) {
    const [first,second] = n % 2 ? [Bob,Ada] : [Ada,Bob]
    await first.seek()
    assert.equal((await second.seek()).p.length, 2)
    await first('leave')
  }
  await Ada.seek()
  assert.equal((await Bob.seek()).p.length, 1)
  await Ada('leave')
  await Bob('leave')
  tick(DAY)
  await Ada.seek()
  assert.equal((await Bob.seek()).p.length, 2)
})

test('pressing again changes nothing, while looking and in the fight', async t => {
  const {Ada,Bob} = await players(t, {Ada:{},Bob:{}}), {code} = await Ada.seek()
  assert.deepEqual([(await Ada.seek()).code,(await Ada.seek({team:['barista']})).p.length], [code,1])
  const fight = await Bob.seek()
  assert.deepEqual([(await Bob.seek()).code,fight.code,fight.p.length], [code,code,2])
  await Ada('solo', {team:TEAM}, 400)
})

test('someone whose page is gone is not put into a fight, and stops waiting', async t => {
  const {Ada,Bob,tick} = await players(t, {Ada:{},Bob:{}})
  await Ada.seek()
  tick(5 * SECOND)
  Ada.page.close()
  assert.equal((await Bob.seek()).p.length, 1)
  await Bob('leave')
  tick(MATCH.away * SECOND)
  assert.equal((await Ada('state')).game, undefined)
  await Ada.seek()
  tick(5 * SECOND)
  await Ada.listen('one')
  tick(5 * SECOND)
  assert.equal((await Ada('state')).game.solo, true)
})

test('a page that can only ask is there for as long as it asks', async t => {
  const {Ada,Bob,tick} = await players(t, {Ada:{},Bob:{}})
  Ada.page.close()
  await Ada.seek()
  for (let s = 0; s < MATCH.wait; s += 2) {
    assert.equal((await Ada('state')).game.p.length, 1)
    tick(2 * SECOND)
  }
  assert.equal((await Ada('state')).game.solo, true)
  await Ada('leave')
  await Ada.seek()
  tick(6 * SECOND)
  assert.equal((await Bob.seek()).p.length, 1)
})

test('a result that can\'t be saved is tried again, and holds up nobody else', async t => {
  const {Ada,Bob,Cleo,tick,save} = await players(t, {Ada:{},Bob:{},Cleo:{trophies:2000}}, {log:{error() {}}}), db = new DatabaseSync(save)
  await Ada.seek()
  await Bob.seek()
  await Cleo.seek()
  db.exec("CREATE TRIGGER broken BEFORE INSERT ON results BEGIN SELECT raise(ABORT,'broken');END")
  await Bob('leave', {}, 500)
  tick(MATCH.wait * SECOND)
  assert.equal((await Cleo('state')).game.solo, true)
  assert.equal((await Ada('state')).me.trophies, 0)
  db.exec('DROP TRIGGER broken')
  db.close()
  tick(SECOND)
  assert.deepEqual([(await Ada('state')).me.trophies,(await Ada('state')).game.result.trophies], [worth(0,0).win,worth(0,0).win])
})

test('a restart ends a search, but not a fight', async t => {
  const {Ada,Bob,Cleo,restart} = await players(t, {Ada:{trophies:320},Bob:{trophies:310},Cleo:{trophies:2000}})
  await Ada.seek()
  const {code,worth:stake} = await Bob.seek()
  await Cleo.seek()
  restart()
  assert.equal((await Cleo('state')).game, undefined)
  const {game} = await Bob('state')
  assert.deepEqual([game.code,game.kind,game.worth], [code,'ranked',stake])
  await Bob('leave')
  assert.equal((await Ada('state')).me.trophies, 320 + worth(320,310).win)
})

test('cancelling a search costs nothing, and too late is not giving up', async t => {
  const {Ada,Bob,saved} = await players(t, {Ada:{trophies:400},Bob:{trophies:400}}), {code} = await Ada.seek()
  assert.equal((await Ada('leave', {code,waiting:true})).game, undefined)
  await Bob.seek()
  const mine = await Ada.seek()
  assert.notEqual(mine.code, code)
  assert.equal((await Ada('leave', {code,waiting:true})).game.winner, null)
  assert.deepEqual(trophies(saved), {Ada:400,Bob:400})
})

test('back to the arena right after Fight again ends the search, but never a ranked fight', async t => {
  const {Ada,Bob,saved} = await players(t, {Ada:{trophies:400},Bob:{trophies:400}})
  await Ada.seek()
  const {code} = await Bob.seek()
  await Bob('leave')
  const back = {code,from:'result'}, before = trophies(saved)
  await Ada.seek()
  assert.equal((await Ada('leave', back)).game, undefined)
  await Bob.seek()
  assert.equal((await Ada.seek()).p.length, 2)
  assert.equal((await Ada('leave', back)).game.winner, null)
  assert.deepEqual(trophies(saved), before)
})

test('the next ranked fight starts from the last one, without leaving it', async t => {
  const {Ada,Bob} = await players(t, {Ada:{},Bob:{}})
  await Ada.seek()
  const {code} = await Bob.seek()
  await Bob('leave')
  assert.equal((await Ada('rematch')).game.code, code)
  const next = await Ada.seek()
  assert.deepEqual([next.p.length,next.winner], [1,null])
  assert.equal((await Bob.seek()).p[1].name, 'Ada')
})

test('reaching a league pays its reward once', async t => {
  const silver = LEAGUES[1], {Ada,Bob} = await players(t, {Ada:{trophies:silver.from - 1,earned:PAID},Bob:{trophies:silver.from - 1}})
  async function win() {
    await Ada.seek()
    await Bob.seek()
    await Bob('leave')
    const {game:{result},me} = await Ada('state')
    return [result.league,result.leagueCoins,me.coins]
  }
  assert.deepEqual(await win(), ['silver',silver.reward,silver.reward])
  assert.deepEqual(await win(), [null,0,silver.reward])
})

test('a room is played at level 1 for nothing, and practice at the player\'s levels', async t => {
  const {Ada,Bob,saved} = await players(t, {Ada:{trophies:500,levels:{barista:6,tracer:4,astronomer:3}},Bob:{trophies:500}})
  const {code} = (await Ada('create', {team:TEAM})).game, {game} = await Bob('join', {code,team:TEAM})
  assert.deepEqual([game.kind,game.worth,game.p[1].team.map(a => a.level),game.p[1].trophies], ['room',undefined,[1,1,1],500])
  await Bob('leave')
  assert.deepEqual([(await Ada('state')).game.result.trophies,(await Ada('state')).me.wins,trophies(saved)], [0,0,{Ada:500,Bob:500}])
  const practice = (await Ada('solo', {team:TEAM,difficulty:'spar'})).game
  assert.deepEqual([practice.kind,practice.difficulty,practice.worth,practice.p.map(p => p.team.map(a => a.level))], ['practice','spar',undefined,[[6,4,3],[4,4,4]]])
})

test('the last team is remembered, whatever it was used for', async t => {
  const {Ada,restart} = await players(t, {Ada:{}}), team = ['astronomer','barista','tracer']
  await Ada('solo', {team})
  restart()
  assert.deepEqual((await Ada('state')).me.team, team)
  await Ada('leave')
  await Ada('ranked', {team:['barista','barista','tracer']}, 400)
  await Ada('ranked', {team:['barista','tracer','hardhat']}, 400)
  assert.deepEqual((await Ada('state')).me.team, team)
})
