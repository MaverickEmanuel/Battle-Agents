// What one attack sounds like, beat by beat. Used by duels, the Agents page and the Attack Lab.
import {agent} from '../../shared/agents.js'

// How long the wind-up takes.
const CHARGE=460
// answerType: the element of whoever is being attacked. cue and effect are the players from cues.js.
export function attackSounds(ev,answerType,{cue,effect}){
 const power=ev.move===1
 let charged=false,launched=false
 return {
  time(t,plan){
   if(power&&!charged&&t>=Math.max(0,plan.launches[0]-CHARGE)){charged=true;effect('charge')}
  },
  raise:()=>effect('raise'),
  launch(){
   // Volleys play the full sound once, so the later shots don't pile up on it.
   cue(agent(ev.source).type,launched?'repeat':power?'power':'quick')
   launched=true
  },
  hit(last){
   if(ev.shield)return effect('block')
   // A power move made of many small hits saves its big one for the end.
   effect(power&&last?'heavy':'hit')
  },
  answer:()=>cue(answerType,'quick'),
  counter:()=>effect('counter')
 }
}
