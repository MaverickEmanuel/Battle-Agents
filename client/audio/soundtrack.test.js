import test from 'node:test'
import assert from 'node:assert/strict'
import {songFor} from './soundtrack.js'
import {MIX} from './music.js'
import {SONGS} from './songs/index.js'
import {STAGES,stageOf} from '../art/stages/index.js'
import {PAGES} from '../words.js'

// Every song is written, or only the ones named here.
const only=(...ids)=>Object.fromEntries(Object.keys(SONGS).map(id=>[id,ids.includes(id)?{load(){}}:{}])),ALL=only(...Object.keys(SONGS)),NOW=only('title','neon','forge')
const side=(...hp)=>({team:hp.map(hp=>({hp,level:1}))}),FRESH=side(100,100,100)
// The codes decide the arena: The Desk and the Sunken City.
const DESK='code-0',DEEP='code-4'
const fight=(change={})=>({code:DESK,kind:'practice',difficulty:'rival',winner:null,p:[FRESH,FRESH],...change})
const plays=(page,game=null,songs=ALL,attack=false)=>{const {song,mood,next}=songFor({page,game,attack},songs);return [song,mood,next].join()}

test('the codes of these tests stand for the arenas they say',()=>{
 assert.deepEqual([stageOf(DESK),stageOf(DEEP)],['desk','deep'])
})
test('every page has its song, also during a fight that is on another page',()=>{
 const heard=Object.fromEntries(['home','arena','agents','leagues','leaderboard','progress','connect','guide'].map(page=>[page,plays(page)]))
 assert.deepEqual(heard,{home:'title,choosing,',arena:'lobby,choosing,',agents:'lobby,choosing,',leagues:'calm,choosing,',leaderboard:'calm,choosing,',progress:'calm,choosing,',connect:'calm,choosing,',guide:'calm,choosing,'})
 for(const page of Object.keys(PAGES))assert(heard[page],page+' has no song')
 assert.equal(plays('leagues',fight()),'calm,choosing,desk')
})
test('looking for an opponent has a song, and the one of the fight to come is drawn ahead',()=>{
 assert.equal(plays('arena',fight({code:DEEP,kind:'room',difficulty:undefined,p:[FRESH]})),'search,choosing,deep')
 assert.equal(plays('agents',fight({code:DEEP,kind:'ranked',difficulty:undefined,p:[FRESH]})),'lobby,choosing,deep')
 assert.deepEqual(songFor({page:'arena',game:null,invite:DEEP},ALL),{song:'lobby',mood:'choosing',fight:null,next:'deep'},'the room of an invite')
})
test('a fight has the song of its arena, the Boss computer has its own, and so has the tutorial',()=>{
 assert.equal(plays('arena',fight()),'desk,choosing,')
 assert.equal(plays('arena',fight({kind:'ranked',difficulty:undefined,code:DEEP})),'deep,choosing,')
 assert.equal(plays('arena',fight({difficulty:'boss'})),'boss,choosing,')
 assert.equal(plays('arena',fight({code:DEEP,tutorial:true})),'neon,choosing,')
})
test('a song knows its fight, and forgets it on other pages and on the result',()=>{
 assert.equal(songFor({page:'arena',game:fight()}).fight,DESK)
 assert.deepEqual([songFor({page:'agents',game:fight()}).fight,songFor({page:'arena',game:fight({winner:0})}).fight],[null,null])
})
test('the music rises for attacks, and stays up when the last agent of one side is nearly out',()=>{
 const mood=(p,attack)=>songFor({page:'arena',game:fight({p}),attack},ALL).mood
 assert.equal(mood([FRESH,FRESH],true),'attack')
 assert.equal(mood([side(25,0,0),FRESH],false),'last')
 assert.equal(mood([FRESH,side(0,0,25)],false),'last')
 assert.equal(mood([side(25,0,0),FRESH],true),'attack')
 assert.equal(mood([side(26,0,0),FRESH],false),'choosing')
 assert.equal(mood([side(25,1,0),FRESH],false),'choosing')
 for(const m of ['choosing','attack','last'])assert(MIX[m],m)
})
test('a result has its song, and after a draw the one of the fight goes on',()=>{
 assert.equal(plays('arena',fight({winner:0,p:[side(20,0,0),side(0,0,0)]})),'victory,choosing,')
 assert.equal(plays('arena',fight({winner:1})),'defeat,choosing,')
 assert.equal(plays('arena',fight({winner:2,p:[side(0,0,0),side(0,0,0)]})),'desk,choosing,')
 assert.equal(plays('leagues',fight({winner:0})),'calm,choosing,')
})
test('until a song is written another one stands in for it, and after a fight that is the song of the fight, calm',()=>{
 assert.equal(plays('leagues',null,NOW),'title,choosing,')
 assert.equal(plays('arena',fight({p:[FRESH]}),NOW),'title,choosing,neon')
 assert.equal(plays('arena',fight(),NOW,true),'neon,attack,')
 assert.equal(plays('arena',fight({difficulty:'boss'}),NOW),'forge,choosing,')
 assert.equal(plays('arena',fight({winner:0,p:[side(20,0,0),side(0,0,0)]}),NOW),'neon,choosing,')
 assert.equal(plays('arena',fight({winner:1}),only('title','neon','forge','defeat')),'defeat,choosing,')
 assert.equal(plays('arena',fight(),only('title','neon','forge','desk')),'desk,choosing,')
})
test('whatever happens today, the game has a song for it',()=>{
 const codes=new Map()
 for(let i=0;codes.size<Object.keys(STAGES).length;i++)codes.set(stageOf('code-'+i),'code-'+i)
 const games=[null,...[...codes.values()].map(code=>fight({code})),fight({difficulty:'boss'}),fight({p:[FRESH]}),fight({winner:0}),fight({winner:1}),fight({winner:2})]
 for(const page of ['home','arena','agents','leagues'])for(const game of games){
  const {song,next}=songFor({page,game})
  assert(SONGS[song].load,page+' '+game?.code)
  if(next)assert(SONGS[next].load,next)
 }
})
