// Tells the player once about agents and badges they got outside a fight, including while the page was closed.
import {achievements} from '../shared/achievements.js'
import {DAY} from '../shared/days.js'
import {keyFor,store} from './store.js'

const keyOf=(kind,id)=>kind==='agent'?'agent:'+id:id
export function createNews(storage=store){
 let waiting=[],place=''
 function switchTo(me){
  const key=keyFor('seen',me)
  if(key!==place){place=key;waiting=[]}
 }
 function known(){
  try{
   const list=JSON.parse(storage.get(place))
   return Array.isArray(list)?list:null
  }catch{return null}
 }
 const mark=keys=>storage.set(place,JSON.stringify([...new Set([...known()??[],...keys])]))
 return {
  // A browser that has never been used for this player only hears about the last day.
  notice(me,now=Date.now()){
   switchTo(me)
   const seen=known(),got=[...Object.entries(me.unlocked).map(([id,at])=>({kind:'agent',id,at})),...Object.entries(me.earned).map(([id,at])=>({kind:'badge',id,at}))]
   for(const x of got){
    const key=keyOf(x.kind,x.id)
    if(!(seen?seen.includes(key):x.at<now-DAY)&&!waiting.some(w=>w.key===key))waiting.push({...x,key})
   }
   if(!seen)mark(got.filter(x=>x.at<now-DAY).map(x=>keyOf(x.kind,x.id)))
  },
  // The panel after a fight has already shown these.
  shown(me,{unlocked,badges}){
   switchTo(me)
   const keys=[...unlocked.map(id=>'agent:'+id),...badges]
   mark(keys)
   waiting=waiting.filter(w=>!keys.includes(w.key))
  },
  // What is new of one kind, once: ids of agents, or badges.
  take(kind){
   const fresh=waiting.filter(w=>w.kind===kind)
   waiting=waiting.filter(w=>w.kind!==kind)
   if(fresh.length)mark(fresh.map(w=>w.key))
   return kind==='agent'?fresh.map(w=>w.id):fresh.map(w=>achievements.find(a=>a.id===w.id)).filter(Boolean)
  }
 }
}
