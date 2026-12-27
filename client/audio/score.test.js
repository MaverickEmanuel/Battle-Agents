import test from 'node:test'
import assert from 'node:assert/strict'
import {noteName,readSong} from './score.js'

const song=(part,lines={lead:{play:'lead',layer:'lead'}})=>({bpm:120,form:'A',lines:{bass:{play:'bass',layer:'base',low:'E1'},...lines},parts:{A:{chords:'Am',bass:'1:16',...part}}})
// A line's notes the way somebody would write them down: start, length and pitches.
const heard=(s,id)=>readSong(s).lines.find(l=>l.id===id).notes.map(n=>[n.at,n.len,n.path.map(p=>noteName(p[1])).join('~')])
test('a line of notes, rests, long notes and slides is read as written',()=>{
 const s=song({chords:'Am | F',bass:'1:16',lead:'A4:3 .:1 C5:12 | _:4 E5:2 ~F5:2 D5:8'})
 assert.deepEqual(heard(s,'lead'),[[0,3,'A4'],[4,16,'C5'],[20,4,'E5~F5'],[24,8,'D5']])
})
test('numbers follow the chords, and a short line starts over',()=>{
 const s=song({chords:'Am | C/E Gsus4',bass:'1:8 5:4 8:4'},{})
 assert.deepEqual(heard(s,'bass'),[[0,8,'A1'],[8,4,'E2'],[12,4,'A2'],[16,8,'E1'],[24,4,'D2'],[28,4,'G2']])
})
test('c plays the chord with every note as near to the last one as it can be',()=>{
 const s=song({chords:'C | F',pad:'c:16'},{pad:{play:'pad',layer:'base',low:'G3'}})
 assert.deepEqual(heard(s,'pad').map(n=>n[2]),['G3','C4','E4','A3','C4','F4'])
})
test('drums are drawn as hits, with a rest, a roll, a bar that comes twice and an end',()=>{
 const s=song({chords:'Am *6',kick:'x... X... o... ...r | rest | x... .... .... .... *2 | stop'},{kick:{play:'kick',layer:'base'}})
 assert.deepEqual(readSong(s).lines[1].notes.map(n=>[n.at,n.v]),[[0,1],[4,1.4],[8,.5],[15,.75],[15.5,.75],[32,1],[48,1]])
})
test('swing and other bars change when things happen',()=>{
 const s=readSong({...song({bass:'1:2 8:1 1:9'},{}),beat:3,bar:12,swing:.5})
 assert.equal(s.seconds,2)
 assert.deepEqual([0,1,2,3].map(x=>+(s.time(x)*6).toFixed(3)),[0,1.5,2,3.5])
})
test('a mistake says where it is',()=>{
 const wrong=(part,why,lines)=>assert.throws(()=>readSong(song(part,lines)),{message:why})
 wrong({lead:'A4:15'},'A, lead, bar 1, 15 steps instead of 16')
 wrong({chords:'Am | F',lead:'A4:16 | A4:17'},'A, lead, bar 2, 17 steps instead of 16')
 wrong({lead:'H4:16'},'A, lead, bar 1, unknown note H4')
 wrong({lead:'A4'},'A, lead, bar 1, cannot read A4')
 wrong({lead:'2:16'},'A, lead, bar 1, unknown note 2')
 wrong({lead:'_:16'},'A, lead, bar 1, nothing to hold')
 wrong({chords:'Am | Hm'},'A, chords, bar 2, unknown chord Hm')
 wrong({chords:'Am | F | C',lead:'A4:16 | A4:16'},'A, lead, 2 bars do not fit into 3')
 wrong({solo:'A4:16'},'A, there is no line solo')
 wrong({},'lead, never plays')
 wrong({lead:'A4:16'},'lead, unknown instrument kazoo',{lead:{play:'kazoo',layer:'lead'}})
 wrong({lead:'A4:16'},'lead, unknown layer top',{lead:{play:'lead',layer:'top'}})
 wrong({lead:'A4:16'},'lead, only the base is in stereo',{lead:{play:'lead',layer:'lead',pan:.5}})
 wrong({kick:'x... x..k .... ....'},'A, kick, bar 1, unknown hit k',{kick:{play:'kick',layer:'base'}})
 assert.throws(()=>readSong({...song({lead:'A4:16'}),form:'A B'}),{message:'B, there is no such part'})
})
