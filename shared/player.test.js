import test from 'node:test'
import assert from 'node:assert/strict'
import {countryOpens,levelOf,newPlayer,setCountry,validName} from './player.js'
import {COUNTRY} from './settings.js'

const NOW=Date.parse('2026-12-24T10:00Z'),wait=COUNTRY.days*864e5
test('the first country is free, and after that one change opens again a month later',()=>{
 const u=newPlayer()
 assert.equal(countryOpens(u),0)
 assert.equal(setCountry(u,'IT',NOW),true)
 assert.equal(setCountry(u,'US',NOW+5),true)
 assert.deepEqual([u.country,u.countryAt,countryOpens(u)],['US',NOW+5,NOW+5+wait])
 for(const next of ['IT',''])assert.equal(setCountry(u,next,NOW+4+wait),false)
 assert.equal(setCountry(u,'US',NOW+6),true)
 assert.deepEqual([u.country,u.countryAt],['US',NOW+5])
 assert.equal(setCountry(u,'',NOW+5+wait),true)
 // Emptying it is a change as well, so it isn't a way round the wait.
 assert.equal(setCountry(u,'IT',NOW+6+wait),false)
 assert.equal(u.country,'')
})
test('a name is 2 to 16 plain letters, numbers, _ or -',()=>{
 for(const name of ['Al','night-owl_42','W'.repeat(16)])assert(validName(name),name)
 for(const name of ['','a','W'.repeat(17),'Ada L','é_é','😀😀',' Al','Al\n',undefined,null,['Al']])assert(!validName(name),String(name))
})
test('an agent is at level 1 until it is upgraded',()=>{
 assert.deepEqual([levelOf(newPlayer(),'barista'),levelOf({levels:{barista:4}},'barista')],[1,4])
})
