import test from 'node:test'
import assert from 'node:assert/strict'
import { DAY } from '../shared/days.js'
import { hpOf } from '../shared/fight.js'
import { COUNTRY, LEVELS } from '../shared/settings.js'
import { clock, start, TEAM } from './testkit.js'

const lan = '192.168.1.45'
async function player(t, data) {
  const game = start(t)
  await game.host('name', {name:'Ada'})
  game.adjust('Ada', data)
  return game
}

test('an upgrade is paid once, however often the button is pressed, and helps in the next fight', async t => {
  const [first,second] = LEVELS.costs, {host} = await player(t, {coins:first + second + 7,earned:{'first-upgrade':1}}), page = await host.listen('two')
  const {me} = await host('upgrade', {agent:'tracer',to:2,tab:'one'})
  assert.deepEqual([me.coins,me.levels,page.news()], [second + 7,{tracer:2},1])
  assert.deepEqual(await host('upgrade', {agent:'tracer',to:2}, 400), {error:'Tracer is at level 2 now'})
  assert.deepEqual((await host('state')).me.coins, second + 7)
  assert.deepEqual((await host('upgrade', {agent:'tracer',to:3})).me.levels, {tracer:3})
  assert.match((await host('upgrade', {agent:'tracer',to:4}, 400)).error, /^You need \d+ more coins$/)
  assert.deepEqual((await host('solo', {team:TEAM})).game.p[0].team.map(a => [a.level,a.hp]), [[1,hpOf(1)],[3,hpOf(3)],[1,hpOf(1)]])
})

test('only an agent the player has can be upgraded, one level at a time', async t => {
  const {host} = await player(t, {coins:99999,levels:{tracer:LEVELS.max}})
  for (const data of [{agent:'hardhat',to:2},{agent:'__proto__',to:2},{to:2},{agent:'barista',to:3},{agent:'barista',to:'2'},{agent:'barista'},{agent:'tracer',to:LEVELS.max + 1}]) await host('upgrade', data, 400)
  assert.deepEqual([(await host('state')).me.coins,(await host('state')).me.levels], [99999,{tracer:LEVELS.max}])
})

test('a country is chosen freely once, and then changes once in 30 days', async t => {
  const tick = clock(t), {host} = await player(t, {}), country = async (country, status) => (await host('name', {name:'Ada',country}, status)).me?.country
  assert.equal(await country('IT'), 'IT')
  assert.equal(await country('FR'), 'FR')
  assert.deepEqual(await host('name', {name:'Other',country:'DE'}, 400), {error:'You can change your country again on 2001-10-09'})
  assert.equal(await country('', 400), undefined)
  assert.deepEqual([(await host('name', {name:'Ada2'})).me.country,await country('FR')], ['FR','FR'])
  tick(COUNTRY.days * DAY)
  assert.equal(await country(''), '')
  for (const wrong of ['it','XX','EU','<b>',7,null,['IT']]) await country(wrong, 400)
  const {me} = await host('state')
  assert.deepEqual([me.name,me.country], ['Ada',''])
})

test('the leaderboard of everyone and of a country, with the player\'s own place', async t => {
  const {host,client,adjust} = await player(t, {trophies:300,wins:2}), guest = client(lan)
  await host('name', {name:'Ada',country:'IT'})
  await guest('name', {name:'Bob',country:'FR'})
  adjust('Bob', {trophies:900,wins:9})
  const ada = {name:'Ada',title:'',country:'IT',trophies:300,wins:2,agent:'barista'}, bob = {name:'Bob',title:'',country:'FR',trophies:900,wins:9,agent:'barista'}
  assert.deepEqual(await host('board'), {board:[{...bob,rank:1},{...ada,rank:2,you:true}],rank:2,total:2})
  assert.deepEqual(await guest('board', {country:'IT'}), {board:[{...ada,rank:1}],rank:null,total:1})
  assert.deepEqual(await host('board', {country:'DE'}), {board:[],rank:null,total:0})
  for (const country of ['XX',7,null,{}]) await host('board', {country}, 400)
})
