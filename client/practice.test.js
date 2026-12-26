import test from 'node:test'
import assert from 'node:assert/strict'
import {createPractice,SAVED} from './practice.js'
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
const tab=()=>{const kept=new Map();return {get:k=>kept.get(k)??null,set:(k,v)=>kept.set(k,v)}}
test('a fight goes on after the page is reloaded, and a finished or left one is as it was',()=>{
 const storage=tab(),open=()=>createPractice({storage}),before=open()
 let {game}=before({act:'solo',team:TEAM,difficulty:'boss'})
 game=before({act:'pick',agent:0,move:1,round:0,code:game.code}).game
 assert.equal(game.log.length,1)
 const after=open()
 assert.deepEqual(after({act:'state'}).game,game)
 const end=playOut(after)
 assert.deepEqual(open()({act:'state'}).game,end)
 open()({act:'leave',from:'result'})
 assert.equal(open()({act:'state'}).game,null)
})
test('a saved fight that cannot be read, or that this version does not know, is dropped',()=>{
 const storage=tab()
 createPractice({storage})({act:'solo',team:TEAM})
 const saved=storage.get(SAVED),{code,difficulty,...rest}=JSON.parse(saved)
 assert.ok(createPractice({storage})({act:'state'}).game)
 for(const text of ['','{','null','{}','{"p":[]}',saved.replace('"'+TEAM[0]+'"','"nobody"'),JSON.stringify({...rest,code}),JSON.stringify({...rest,difficulty})]){
  const ask=createPractice({storage:{get:()=>text,set(){}}})
  assert.equal(ask({act:'state'}).game,null,text)
  assert.equal(ask({act:'solo',team:TEAM}).game.round,0)
 }
})
test('the computer’s pick stays secret after a reload too',()=>{
 const storage=tab();createPractice({storage})({act:'solo',team:TEAM})
 const {game}=createPractice({storage})({act:'state'})
 assert.deepEqual([game.locked,game.mine,game.log],[[false,true],null,[]])
 assert.equal('picks' in game,false)
})
