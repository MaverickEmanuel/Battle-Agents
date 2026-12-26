import test from 'node:test'
import assert from 'node:assert/strict'
import {createPractice} from './practice.js'
import {options} from '../shared/fight.js'

const TEAM=['barista','tracer','astronomer']
function playOut(ask){
 let {game}=ask({act:'state'})
 while(game.winner==null)game=ask({act:'pick',...options(game.p[0])[0],round:game.round,code:game.code}).game
 return game
}
test('giving up while the last round still plays leaves the result alone',()=>{
 const ask=createPractice(),{code}=ask({act:'solo',team:TEAM,difficulty:'spar'}).game,end=playOut(ask)
 assert.deepEqual(ask({act:'leave',code,from:'fight'}).game,end)
 assert.equal(ask({act:'leave',code,from:'result'}).game,null)
 ask({act:'solo',team:TEAM})
 assert.equal(ask({act:'leave',from:'fight'}).game,null)
})
