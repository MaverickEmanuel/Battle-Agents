// Small pieces of text and HTML that more than one page uses.
import {agent,FAMILIES} from '../shared/agents.js'
import {achievements} from '../shared/achievements.js'
import {COUNTRIES} from '../shared/countries.js'
import {DAY} from '../shared/days.js'
import {icon} from './icons.js'

export const esc=text=>String(text).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';')
// A fighter, drawn by art/minis.js.
export const mini=(id,{asleep=false}={})=>'<canvas class="mini" width="40" height="40" data-agent="'+id+'"'+(asleep?' data-still':'')+' aria-hidden="true"></canvas>'
export const btn=(act,label,cls='')=>'<button class="'+cls+'" data-do="'+act+'">'+icon(act)+label+'</button>'
export const tag=id=>{const f=agent(id).family;return '<span class="family '+f+'">'+FAMILIES[f].name+'</span>'}
export const bar=(part,label,cls='')=>'<span class="bar '+cls+'" role="img" aria-label="'+label+'"><i style="width:'+Math.floor(Math.min(1,part)*100)+'%"></i></span>'
export const whose=name=>name+(name.endsWith('s')?'’':'’s')
export const count=n=>n.toLocaleString('en')
export const plural=(n,one,many=one+'s')=>count(n)+' '+(n===1?one:many)
export const amount=(n,unit='tokens')=>unit!=='tokens'?count(n):n>=1e9?+(n/1e9).toFixed(2)+'B':n>=999500?+(n/1e6).toFixed(1)+'M':n>=1e3?Math.round(n/1e3)+'K':String(n)
// For the header, where only so much fits.
export const short=n=>n<1e5?count(n):amount(n)
export const write=(el,html)=>{if(el.shown!==html){el.innerHTML=html;el.shown=html}}
export const names=ids=>ids.map(id=>agent(id).name).join(', ').replace(/, ([^,]*)$/,' and $1')
export const titleOf=t=>{const a=achievements.find(x=>x.id===t);return a?' <i class="earned-title">'+a.name+'</i>':''}

const regions=new Intl.DisplayNames('en',{type:'region'})
export const countryName=code=>COUNTRIES.includes(code)?regions.of(code):''
export const countries=()=>COUNTRIES.map(code=>[code,countryName(code)]).sort((a,b)=>a[1].localeCompare(b[1],'en'))

const HOUR=DAY/24
export function ago(at,now){
 const past=now-at,days=Math.floor(past/DAY),hours=Math.floor(past/HOUR),minutes=Math.floor(past/6e4)
 return minutes<1?'just now':hours<1?plural(minutes,'minute')+' ago':days<1?plural(hours,'hour')+' ago':days<30?plural(days,'day')+' ago':'on '+dateOf(at)
}
export const dateOf=at=>new Date(at).toLocaleDateString('en',{day:'numeric',month:'long',timeZone:'UTC'})
// A player's own day, which is how their work is counted: 2026-12-24.
export function localDay(at){
 const d=new Date(at)
 return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
}
export function nextLocalDay(at){
 const d=new Date(at)
 return new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime()
}
// The two kinds of day end at different times, so a page says how long is left. Rounded up: it is never too early.
export function timeTo(at,now){
 const minutes=Math.ceil((at-now)/6e4)
 return minutes<60?plural(minutes,'minute'):plural(Math.ceil(minutes/60),'hour')
}
