import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {bee} from './icons.js'
import {goHtml} from './landing.js'
import {WORDS} from './words.js'

const page=readFileSync(new URL('index.html',import.meta.url),'utf8')

test('what the page shows before its scripts is what they would draw',()=>{
 assert(page.includes('<strong>'+bee()+'<span>'),'the bee in the header is out of date. Copy it from icons.js')
 assert(page.includes('<div class=hero-go>'+goHtml(WORDS.visitor,'/login')+'</div>'),'the buttons of the landing page are out of date')
 assert(page.includes("innerHTML='"+goHtml(WORDS.local)+"'"),'the button of a player is out of date')
})
