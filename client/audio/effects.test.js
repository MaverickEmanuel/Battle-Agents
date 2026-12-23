import test from 'node:test'
import assert from 'node:assert/strict'
import {EFFECTS,renderEffect} from './effects.js'
import {barsOf,renderSong,SONGS} from './music.js'
import {attackSounds} from './attack-sounds.js'
import {apply,newPlayer} from '../../shared/turns.js'

const peak=ch=>ch.reduce((n,v)=>Math.max(n,Math.abs(v)),0)
test('every effect is audible, clean, and leaves room for others on top',()=>{
 for(const id in EFFECTS)for(const ch of renderEffect(id)){
  assert(ch.every(Number.isFinite),id)
  assert(peak(ch)>.04&&peak(ch)<.45,id+' '+peak(ch))
  assert(Math.abs(ch.at(-1))<.001,id+' ends with a click')
 }
})
test('songs have full bars and render to a quiet loop',()=>{
 for(const [id,s] of Object.entries(SONGS)){
  for(const [,tune] of barsOf(s))assert.equal(tune.split(' ').reduce((n,x)=>n+Number(x.split(':')[1]),0),16,tune)
  const work=renderSong(id)
  let step
  while(!(step=work.next()).done);
  for(const ch of step.value)assert(ch.every(Number.isFinite)&&peak(ch)>.05&&peak(ch)<.25)
 }
})
function heard(ev,run){
 const names=[]
 run(attackSounds(ev,'Refactor',{cue:(type,kind)=>names.push(type+' '+kind),effect:id=>names.push(id)}))
 return names
}
test('quick, power, blocked and forked attacks each sound different',()=>{
 const fight=(m,change=()=>{})=>{const a=newPlayer(null,'barista'),b=newPlayer(null,'hardhat');change(a,b);return apply(a,b,m)}
 const plan={launches:[900]}
 const play=s=>{for(const t of [0,300,440,900])s.time(t,plan);s.launch();s.hit(false);s.hit(true)}
 assert.deepEqual(heard({...fight(0),eff:'normal'},play),['Caffeinated quick','hit','hit'])
 assert.deepEqual(heard({...fight(1),eff:'normal'},play),['charge','Caffeinated power','hit','heavy'])
 assert.deepEqual(heard({...fight(1),eff:'super'},play).slice(-2),['heavy','strong'])
 assert.deepEqual(heard({...fight(0),eff:'resist'},play).slice(-2),['hit','weak'])
 assert.deepEqual(heard(fight(3,a=>{a.fork='rocket'}),play).slice(0,3),['fork','charge','Ship power'])
 // Only the first shot of a volley plays the full sound.
 assert.deepEqual(heard({...fight(1),eff:'normal'},s=>{s.launch();s.launch();s.launch()}),['Caffeinated power','Caffeinated repeat','Caffeinated repeat'])
 // A shield that hits back sounds the same whatever element it blocked.
 const blocked=fight(1,(a,b)=>{b.guard=30;b.hp=50})
 blocked.eff='super'
 assert.deepEqual(heard(blocked,s=>{s.hit(true);s.answer();s.counter()}),['block','Refactor quick','counter','heal'])
})
