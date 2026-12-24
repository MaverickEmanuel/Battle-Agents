// What a new player does first, and which of it comes next. No DOM in here.
import {connected} from './goals.js'

const STEPS={
 login:{title:'Log in with GitHub',text:'It keeps your trophies, coins and agents.',act:'login',label:'Log in',done:()=>false},
 name:{title:'Choose your name',text:'Other players see it.',act:'profile',label:'Choose a name',done:me=>me.named??!/^Scout[0-9a-f]{4}$/.test(me.name)},
 tutorial:{title:'Win a practice fight',text:'It shows you the rules as you play.',act:'tutorial',label:'Practice fight',done:me=>me.tutored},
 connect:{title:'Connect your coding tool',text:'One line to paste. Your work then unlocks agents.',act:'view:connect',label:'Connect',done:connected},
 ranked:{title:'Win a ranked fight',text:'This is how you get trophies.',act:'ranked',label:'Ranked fight',done:me=>me.progress.rankedWins>0}
}
// The game on someone's own computer counts what they do there by itself.
const orderFor=({mode,local})=>({visitor:['tutorial','login'],online:['name','tutorial','connect','ranked'],local:local?['name','tutorial','ranked']:['name','tutorial','connect','ranked'],practice:[]})[mode]
export const steps=state=>orderFor(state).map(id=>({...STEPS[id],id,done:STEPS[id].done(state.me)}))
export const nextStep=list=>list.find(s=>!s.done)??null
