import test from 'node:test'
import assert from 'node:assert/strict'
import {nextDay} from '../shared/days.js'
import {amount,nextLocalDay,short,timeTo} from './ui.js'

test('large numbers are short, and never "1000K"',()=>{
 assert.deepEqual([999,1500,999499,999500,1234567,2.5e9].map(n=>amount(n)),['999','2K','999K','1M','1.2M','2.5B'])
 assert.deepEqual([0,12840,99999,100000,1234567].map(short),['0','12,840','99,999','100K','1.2M'])
})
test('how long is left of the day, in UTC and where the player is',()=>{
 const at=Date.parse('2026-12-24T19:00Z'),noon=new Date(2026,11,24,12).getTime()
 assert.equal(timeTo(nextDay(at),at),'5 hours')
 assert.equal(timeTo(nextLocalDay(noon),noon),'12 hours')
 assert.deepEqual([0,36e5,82.5*6e4,59.5*6e4,6e4,1].map(ms=>timeTo(ms,0)),['0 minutes','1 hour','2 hours','1 hour','1 minute','1 minute'])
})
