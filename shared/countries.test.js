import test from 'node:test'
import assert from 'node:assert/strict'
import {COUNTRIES} from './countries.js'

test('every country is there once, and has a name the page can show',()=>{
 assert.deepEqual([COUNTRIES.length,new Set(COUNTRIES).size],[249,249])
 const names=new Intl.DisplayNames('en',{type:'region',fallback:'none'})
 assert.deepEqual(COUNTRIES.filter(c=>!/^[A-Z]{2}$/.test(c)||!names.of(c)),[])
 assert.deepEqual(['IT','US','GB','UK','EU','XK','ZZ',''].map(c=>COUNTRIES.includes(c)),[true,true,true,false,false,false,false,false])
})
