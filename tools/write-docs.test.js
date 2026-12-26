import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import {fill,pages} from './write-docs.js'

test('the tables in the README and docs/ show the numbers the game uses',()=>{
 const old=pages().filter(p=>{const text=fs.readFileSync(p,'utf8');return fill(text)!==text}).map(p=>path.basename(p))
 assert.deepEqual(old,[],'Run npm run docs')
})
test('a number inside a sentence is filled in, and a wrong name is an error',()=>{
 assert.equal(fill('Your first <!-- number:computerADay -->3<!-- /number --> fights.'),'Your first <!-- number:computerADay -->10<!-- /number --> fights.')
 assert.throws(()=>fill('<!-- number:nothing -->3<!-- /number -->'),/No number called nothing/)
})
test('a table is written between its markers, and a wrong name is an error',()=>{
 const text=fill('Before\n<!-- table:trophies -->\nold\n<!-- /table -->\nAfter')
 assert.match(text,/^Before\n<!-- table:trophies -->\n\| Setting \| Value \| Meaning \|\n/)
 assert.match(text,/\| `stake` \| 30 \|/)
 assert.doesNotMatch(text,/old/)
 assert.match(text,/<!-- \/table -->\nAfter$/)
 assert.throws(()=>fill('<!-- table:nothing --><!-- /table -->'),/No table called nothing/)
})
