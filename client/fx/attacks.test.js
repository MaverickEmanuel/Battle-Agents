import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {agents,FAMILIES} from '../../shared/agents.js'
import {drawAttack,hitsOf,launchesOf,lengthOf,planTurn,shieldTime,STRIPS} from './attacks.js'

const art=join(import.meta.dirname,'../../assets/sprites'),SLOTS=['quick','power','shield']
const read=f=>JSON.parse(readFileSync(join(art,f,'moves.json')))
const files=Object.fromEntries(Object.values(FAMILIES).map(f=>[f.art,read(f.art)]))
const moves=agents.map(a=>({a,folder:FAMILIES[a.family].art,m:SLOTS.map(s=>files[FAMILIES[a.family].art][a.id]?.[s])}))

test('every fighter has all its art, and the names match the game',()=>{
  for(const {a,folder,m} of moves){
    for(const f of ['1x','idle'])assert(existsSync(join(art,folder,`${a.id}.${f}.png`)))
    SLOTS.forEach((slot,i)=>{
      assert.equal(m[i].name,a.moves[i].name)
      assert(existsSync(join(art,folder,`${a.id}.${slot}.png`)))
      for(const k of STRIPS)if(m[i][k])assert(existsSync(join(art,folder,`${a.id}.${slot}.${k}.png`)))
    })
  }
})

test('every turn plays in order and is never cut short',()=>{
  for(const x of moves)for(const y of moves){
    const shield=y.m[2]
    const up=planTurn({move:2},x.m[2])
    assert(up.end>x.m[2].block)
    for(const i of [0,1])for(const fork of i?[false,true]:[false]){
      const move=x.m[i],open=planTurn({move:i,fork},move)
      assert(open.launches.length&&open.hits.length)
      assert(open.launches[0]<=open.hits[0])
      assert(open.main<open.end&&open.end>=open.lead+lengthOf(move))
      const met=planTurn({move:i,fork,counter:{dmg:1}},move,shield)
      // The hit lands, then the attacker finishes, then the shield answers in full.
      assert(met.main<met.turnAt&&met.turnAt>=open.end&&met.turnAt<met.counterAt&&met.counterAt<met.end)
      // It takes the hit, returns to its raised pose, and never waits on a frame showing the impact.
      assert.equal(shieldTime(met,shield,met.blockAt),shield.block)
      assert.equal(shieldTime(met,shield,met.turnAt-1),met.turnAt-1-met.blockAt<met.settle-shield.block?met.settle-1:shield.block-1)
      for(let t=met.turnAt;t+10<=met.end;t+=10)assert(shieldTime(met,shield,t+10)>shieldTime(met,shield,t))
      assert(met.turnAt<=met.answerAt&&met.answerAt<met.counterAt)
      assert.equal(shieldTime(met,shield,0),shield.block-1)
      assert.equal(shieldTime(met,shield,met.counterAt),shield.hit)
      assert(Math.abs(shieldTime(met,shield,met.end)-lengthOf(shield))<1)
      const ko=planTurn({move:i,fork},move,shield)
      assert.equal(ko.counterAt,undefined)
    }
  }
})

test('drawing stays on whole pixels, inside the strips, with a balanced canvas',()=>{
  let depth=0
  const g={save(){depth++},restore(){depth--},translate(){},scale(){},fillRect(...n){assert(n.every(Number.isInteger),'off-grid box '+n)},
    drawImage(img,...n){
      assert(n.every(Number.isInteger),'off-grid strip '+n)
      assert(n[0]>=0&&n[0]+n[2]<=img.w&&n[1]+n[3]<=img.h,'outside its strip')
    }}
  for(const {m} of moves)for(const move of m){
    const pic={body:{w:120*move.ms.length,h:64}}
    for(const k of STRIPS)if(move[k])pic[k]={w:move[k][0]*move[k][2],h:move[k][1]}
    for(const look of [{},{tx:92,behindShield:true}])for(let t=0;t<=lengthOf(move)+100;t+=20)drawAttack(g,move,pic,t,look)
    assert.equal(depth,0)
    assert(hitsOf(move).main<lengthOf(move));assert(launchesOf(move).every(Number.isFinite))
  }
})

test('a blocked attack stops at the shield instead of covering its owner',()=>{
  const tx=92
  for(const {a,m} of moves)for(const move of m.slice(0,2)){
    const pic={body:'body'},seen=[];let guarded=false
    for(const k of STRIPS)if(move[k])pic[k]=k
    const g={fillRect(){},drawImage(img,sx,sy,w,h,x){if(guarded&&img!=='body')seen.push([img,x,w])}}
    for(let t=0;t<=lengthOf(move)+100;t+=20){guarded=false;drawAttack(g,move,pic,t,{tx,behindShield:true,foe(){guarded=true}})}
    // Anything drawn over the defender is small, or centred at the shield's face.
    for(const [img,x,w] of seen)assert(x+w/2<=tx+8,`${a.id} ${move.name}: ${img} is drawn over the defender`)
  }
})
