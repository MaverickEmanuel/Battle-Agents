// Small pieces of HTML that more than one page uses.
import {agent,FAMILIES} from '../shared/agents.js'
import {achievements} from '../shared/achievements.js'
import {HARNESSES} from '../shared/harnesses.js'
import {leagueAt} from '../shared/league.js'
import {needs,unlockFor} from '../shared/unlocks.js'
const icons={
board:'M3 2h18v8h-3v3h-4v4h4v4H6v-4h4v-4H6v-3H3zM5 4v4h2V4zm12 0v4h2V4z',
solo:'M2 2h5l10 11 3-3 2 2-4 4 4 4-2 2-4-4-4 4-2-2 3-3L2 7z',
create:'M10 2h4v8h8v4h-8v8h-4v-8H2v-4h8z',
join:'M13 2h9v20h-9v-3h6V5h-6zM8 5l8 7-8 7v-5H1v-4h7z',
sound:'M1 9h5l7-6v18l-7-6H1zm15-2h3v10h-3zm5-3h2v16h-2z',
ranked:'M5 1h8v2h2v2h2v8h-2v1h2v2h2v2h2v2h2v3h-4v-2h-2v-2h-2v-2h-2v-2h-1v1H5v-2H3v-2H1V5h2V3h2zm1 4v1H5v6h1v1h6v-1h1V6h-1V5z'}
export const icon=k=>icons[k]?'<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="'+icons[k]+'"/></svg>':''
export const btn=(act,label,cls='')=>'<button class="'+cls+'" data-do="'+act+'">'+icon(act)+label+'</button>'
export const tag=id=>{const f=agent(id).family;return '<span class="family '+f+'">'+FAMILIES[f].name+'</span>'}
export const amount=(n,unit)=>unit!=='tokens'?String(n):n>=1e9?+(n/1e9).toFixed(2)+'B':n>=1e6?+(n/1e6).toFixed(1)+'M':n>=1e3?Math.round(n/1e3)+'K':String(n)
export const titleOf=t=>{const a=achievements.find(x=>x.id===t);return a?' <i class="earned-title">'+a.name+'</i>':''}
export function progress(me,a){
 const done=!!me.earned[a.id],value=done?a.goal:Math.min(a.goal,a.value(me))
 return {done,part:value/a.goal,text:amount(value,a.unit)+' / '+amount(a.goal,a.unit)}
}
// The same for an agent that is still locked. Its two needs share one bar, so the one further behind decides.
export function unlocking(me,id){
 const {harness,tokens,league}=unlockFor(id),n=needs(me,id),part=x=>Math.min(1,x.have/x.goal)
 return {rule:'Use '+amount(tokens,'tokens')+' new tokens in '+HARNESSES[harness].name+' and reach '+leagueAt(league).name,
  part:Math.min(part(n.tokens),n.trophies.goal?part(n.trophies):1),text:amount(n.tokens.have,'tokens')+' / '+amount(tokens,'tokens')+' · '+n.trophies.have+' / '+n.trophies.goal+' trophies'}
}
export const bar=(part,label)=>'<span class="bar" role="img" aria-label="'+label+'"><i style="width:'+Math.floor(part*100)+'%"></i></span>'
