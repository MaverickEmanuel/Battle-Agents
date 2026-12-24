import test from 'node:test'
import assert from 'node:assert/strict'
import {longestStreak} from './days.js'
import {validReport} from './harnesses.js'

const report=more=>({tool:'claude',day:'2026-12-01',night:false,prompts:1,tokens:0,...more})
test('a report names a known tool, a real day, whole numbers and at most a hash of a log',()=>{
 for(const good of [report(),report({log:'0123456789abcdef'}),report({day:'2028-02-29',prompts:0,tokens:5e9})])assert.equal(validReport(good),true)
 for(const bad of [null,{},...[{tool:'gemini'},{tool:'__proto__'},{day:'yesterday'},{day:'2026-13-01'},{day:'2026-02-30'},{day:'2026-02-29'},{prompts:-1},{prompts:1.5},{prompts:1e5},{tokens:'9'},{tokens:1e12},{log:''},{log:'0123456789ABCDEF'},{log:'/Users/ada/project'},{log:7},{log:null}].map(report)])assert.equal(validReport(bad),false,JSON.stringify(bad))
})
test('a streak is days in a row, across the end of a month',()=>{
 assert.deepEqual([longestStreak(['2026-02-27','2026-02-28','2026-03-01','2026-03-03']),longestStreak(['2026-12-01']),longestStreak([])],[3,1,0])
})
