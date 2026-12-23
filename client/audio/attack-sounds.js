// What one attack sounds like, beat by beat. Used by duels, the Agents page and the Attack Lab.
import {agent} from '../../shared/agents.js'

// How long the wind-up takes, and how long a Fork's ghost needs to be heard first.
const CHARGE=460,GHOST=300
// answerType: the element of whoever is being attacked. cue and effect are the players from cues.js.
export function attackSounds(ev,answerType,{cue,effect}){
 const power=ev.move===1
 let ghost=false,charged=false,launched=false
 return {
  time(t,plan){
   if(ev.fork&&!ghost){ghost=true;effect('fork')}
   if(power&&!charged&&t>=Math.max(ev.fork?GHOST:0,plan.launches[0]-CHARGE)){charged=true;effect('charge')}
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
   const weak=last&&ev.eff==='resist'
   effect(power&&last?'heavy':'hit',{gain:weak?.5:1})
   if(weak)effect('weak')
   if(last&&ev.eff==='super')effect('strong')
  },
  answer:()=>cue(answerType,'quick'),
  counter(){
   effect('counter')
   if(ev.counter.heal)effect('heal',{delay:.26})
  }
 }
}
