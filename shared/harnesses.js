// The coding tools that count, and what a report about one looks like. One without a family still counts for coins,
// streaks and badges. Each also needs its log reader, in plugin/lib/harnesses/.
import {isDay} from './days.js'

export const HARNESSES=Object.freeze({
 claude:{name:'Claude Code',family:'claude'},
 codex:{name:'Codex',family:'codex'},
 antigravity:{name:'Antigravity',family:'antigravity'}
})
export const TOOLS=Object.freeze(Object.keys(HARNESSES))
// {tool, day, night, prompts, tokens, log}. log is a hash of the tool's session id. Never any prompt text.
export function validReport(r){
 const count=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 return !!r&&TOOLS.includes(r.tool)&&isDay(r.day)&&count(r.prompts,1e4)&&count(r.tokens,1e10)&&(r.log===undefined||/^[a-f0-9]{16}$/.test(r.log))
}
