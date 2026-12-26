import test from 'node:test'
import assert from 'node:assert/strict'
import {amount,short} from './ui.js'

test('large numbers are short, and never "1000K"',()=>{
 assert.deepEqual([999,1500,999499,999500,1234567,2.5e9].map(n=>amount(n)),['999','2K','999K','1M','1.2M','2.5B'])
 assert.deepEqual([0,12840,99999,100000,1234567].map(short),['0','12,840','99,999','100K','1.2M'])
})
