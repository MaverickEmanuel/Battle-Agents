// What a new player does first, and which of it comes next. No DOM in here.
import {connected} from './goals.js'

const STEPS={
 name:{title:'Choose your name',text:'Other players see it.',act:'profile',label:'Choose a name',done:me=>me.named??!/^Scout[0-9a-f]{4}$/.test(me.name)},
 tutorial:{title:'Learn the rules',text:'A short fight shows you how. It takes about 2 minutes.',act:'tutorial',label:'Start',done:me=>me.tutored},
 connect:{title:'Connect your coding tool',text:'One line to paste. Your work unlocks agents, but only what you do after this.',act:'view:connect',label:'Connect',done:connected},
 ranked:{title:'Win a ranked fight',text:'This is how you get trophies.',act:'ranked',label:'Ranked fight',done:me=>me.progress.rankedWins>0}
}
// The game on someone's own computer counts what they do there by itself.
const orderFor=({mode,local})=>({online:['name','tutorial','ranked','connect'],local:local?['name','tutorial','ranked']:['name','tutorial','ranked','connect']})[mode]??[]
export const steps=state=>orderFor(state).map(id=>({...STEPS[id],id,done:STEPS[id].done(state.me)}))
export const nextStep=list=>list.find(s=>!s.done)??null
