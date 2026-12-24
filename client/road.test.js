import test from 'node:test'
import assert from 'node:assert/strict'
import {pastFight,road,whereIs} from './road.js'

const place=trophies=>{const {league,part,text}=whereIs(trophies);return [league.name,part,text]}
test('where a player stands',()=>{
 assert.deepEqual(place(0),['Bronze',0,'300 to Silver'])
 assert.deepEqual(place(500),['Silver',.5,'200 to Gold'])
 assert.deepEqual(place(1200),['Platinum',0,'600 to Diamond'])
 assert.deepEqual(place(3100),['Champion',1,'The highest league'])
})
test('the road says what each league pays, costs and opens',()=>{
 const row=({name,from,win,lose,coins,reward,opens,state})=>[name,from,win,lose,coins,reward,opens,state],rows=road(412).map(row)
 assert.equal(rows.length,6)
 assert.deepEqual(rows.slice(0,3),[
  ['Bronze',0,30,8,10,0,['headphones','gamer','boombox'],'done'],
  ['Silver',300,30,15,12,200,['detective','nightshift','probe'],'here'],
  ['Gold',700,30,23,14,400,['hardhat','janitor','gardener'],'ahead']])
 assert.deepEqual(road(null).map(l=>l.state),['','','','','',''])
})
test('a fight that is over, in words',()=>{
 const now=Date.UTC(2026,11,24,12),at=now-2*36e5,foe={name:'Ada',trophies:700}
 assert.deepEqual(pastFight({at,kind:'ranked',won:true,trophies:31,ended:'left',foe},now),{foe:'Ada',league:'gold',outcome:'Won',why:'They left',trophies:'+31',when:'2 hours ago'})
 assert.deepEqual(pastFight({at,kind:'ranked',won:false,trophies:-12,ended:'time',foe:null},now),{foe:'Computer',league:null,outcome:'Lost',why:'You ran out of time',trophies:'−12',when:'2 hours ago'})
 assert.deepEqual(pastFight({at,kind:'room',won:null,trophies:0,ended:null,foe},now),{foe:'Ada',league:'gold',outcome:'Draw',why:'',trophies:'Friendly',when:'2 hours ago'})
})
