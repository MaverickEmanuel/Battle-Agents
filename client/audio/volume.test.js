import test from 'node:test'
import assert from 'node:assert/strict'
import {firstLevel,gainOf,readVolumes} from './volume.js'

const read=(saved={})=>readVolumes(key=>saved[key]??null)

test('both volumes start in the middle, which is as loud as the game always was',()=>{
 assert.deepEqual(read(),{music:50,effects:50})
 assert.deepEqual([0,50,100].map(level=>+gainOf(level).toFixed(2)),[0,.2,1])
})
test('what the player has set counts, each volume for itself',()=>{
 assert.deepEqual(read({music:'0',effects:'100'}),{music:0,effects:100})
 assert.deepEqual(read({music:'7',agentLeagueVolume:'80',mute:'1'}),{music:7,effects:0})
 assert.deepEqual(read({effects:'30',mute:'1'}),{music:50,effects:30})
})
test('the volume from before Settings sounds the same as it did',()=>{
 const levels=[0,5,20,60,100].map(old=>read({agentLeagueVolume:String(old)}))
 assert.deepEqual(levels.map(l=>l.music),[0,27,50,80,100])
 assert.deepEqual(levels.map(l=>l.effects),[0,27,50,80,100])
 assert.deepEqual([27,80].map(level=>+gainOf(level).toFixed(2)),[.05,.6])
})
test('the old switches leave the music on, and the one for the sounds still counts for them',()=>{
 assert.deepEqual(read({agentLeagueBgm:'false'}),{music:50,effects:50})
 assert.deepEqual(read({mute:'1',agentLeagueBgm:'false'}),{music:50,effects:0})
 assert.deepEqual(read({mute:'0'}),{music:50,effects:50})
 assert.equal(firstLevel(key=>({mute:'1',agentLeagueVolume:'60'})[key]??null),80,'to go back to when the effects come on')
})
test('a saved value that is no level counts as none',()=>{
 for(const junk of ['','-1','101','5.5','50%','1e1','NaN','loud'])assert.deepEqual(read({music:junk,effects:junk,agentLeagueVolume:junk}),{music:50,effects:50},junk)
})
