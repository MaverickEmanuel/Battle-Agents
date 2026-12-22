// Small pieces of HTML that more than one page uses.
import {agent,FAMILIES} from '../shared/agents.js'
export const tag=id=>{const f=agent(id).family;return '<span class="family '+f+'">'+FAMILIES[f].name+'</span>'}
export const amount=(n,unit)=>unit!=='tokens'?String(n):n>=1e9?+(n/1e9).toFixed(2)+'B':n>=1e6?+(n/1e6).toFixed(1)+'M':n>=1e3?Math.round(n/1e3)+'K':String(n)
export function progress(me,a){
 const done=!!me.earned[a.id],value=done?a.goal:Math.min(a.goal,a.value(me.progress))
 return {done,part:value/a.goal,text:amount(value,a.unit)+' / '+amount(a.goal,a.unit)}
}
export const bar=(part,label)=>'<span class="bar" role="img" aria-label="'+label+'"><i style="width:'+Math.floor(part*100)+'%"></i></span>'
