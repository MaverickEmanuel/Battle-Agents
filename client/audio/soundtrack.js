// Which song plays when: what is on the screen goes in, and a song with its mood comes out. No page and no sound in here.
import {stageOf} from '../art/stages/index.js'
import {alive,isLow} from '../../shared/fight.js'
import {SONGS} from './songs/index.js'

const PAGES={home:'title',arena:'lobby',agents:'lobby',leagues:'calm',leaderboard:'calm',progress:'calm',connect:'calm',guide:'calm'}
// By winner. A draw has no song.
const RESULTS=['victory','defeat']
// Who plays for a battle song that is still to be written. Any other song leaves it to the title, or after a fight to the song of that fight.
const STAND_INS={desk:'neon',server:'neon',deep:'neon',orbit:'neon',sakura:'neon',train:'neon',sunset:'neon',graveyard:'forge',dunes:'forge',kraken:'forge',hive:'forge',boss:'forge'}

// The tutorial takes place in the valley, which has no song of its own.
const battleOf=g=>g.tutorial?'neon':g.difficulty==='boss'?'boss':stageOf(g.code)
const nearlyOut=p=>{const [last,...more]=alive(p);return !!last&&!more.length&&isLow(last)}
// page: the one that is open. game: the player's view of their fight, or null. attack: attacks are flying. invite: the code of a
// friend's room, for somebody who came with a link.
// song and next are ids, and mood is one of MIX. fight: the code of the fight that the song belongs to, or null. next: a song that
// will be needed soon, so it can be drawn ahead.
export function songFor({page,game:g,attack=false,invite},songs=SONGS){
 const or=(id,other)=>songs[id]?.load?id:other
 const id=g?battleOf(g):invite&&stageOf(invite),battle=id?or(id,STAND_INS[id]):null,here=page==='arena'&&g
 const song=!here?or(PAGES[page],'title'):g.p.length<2?or('search','title'):g.winner==null?battle:or(RESULTS[g.winner],battle)
 if(g?.winner!=null)return {song,mood:'choosing',fight:null,next:null}
 if(song!==battle)return {song,mood:'choosing',fight:null,next:battle}
 return {song,mood:attack?'attack':g.p.some(nearlyOut)?'last':'choosing',fight:g.code,next:null}
}
