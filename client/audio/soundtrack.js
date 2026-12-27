// Which song plays when: what is on the screen goes in, and a song with its mood comes out. No page and no sound in here.
import {stageOf} from '../art/stages/index.js'
import {alive,isLow} from '../../shared/fight.js'

const PAGES={home:'title',arena:'lobby',agents:'lobby',leagues:'calm',leaderboard:'calm',progress:'calm',connect:'calm',guide:'calm'}
// By winner. After a draw the song of the fight goes on.
const RESULTS=['victory','defeat']
// The tutorial takes place in the valley, which has no song of its own.
const battleOf=g=>g.tutorial?'neon':g.difficulty==='boss'?'boss':stageOf(g.code)
const nearlyOut=p=>{const [last,...more]=alive(p);return !!last&&!more.length&&isLow(last)}
// page: the one that is open. game: the player's view of their fight, or null. attack: attacks are flying. invite: the code of a
// friend's room, for somebody who came with a link.
// song and next are ids, and mood is one of MIX. fight: the code of the fight that the song belongs to, or null. next: a song that
// will be needed soon, so it can be drawn ahead.
export function songFor({page,game:g,attack=false,invite}){
 const battle=g?battleOf(g):invite?stageOf(invite):null,over=g?.winner!=null
 const calm=(song,next=null)=>({song,mood:'choosing',fight:null,next})
 if(page!=='arena'||!g)return calm(PAGES[page],over?null:battle)
 if(over)return calm(RESULTS[g.winner]??battle)
 if(g.p.length<2)return calm('search',battle)
 return {song:battle,mood:attack?'attack':g.p.some(nearlyOut)?'last':'choosing',fight:g.code,next:null}
}
