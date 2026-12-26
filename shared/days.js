// Days as text, such as 2026-12-24.
export const DAY=864e5
export const dayOf=ms=>new Date(ms).toISOString().slice(0,10) // in UTC
export const nextDay=ms=>(Math.floor(ms/DAY)+1)*DAY // when the next one begins, in UTC
// Reading it back catches 31 February, which JavaScript takes for a day in March.
export function isDay(d){
 const at=typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)?Date.parse(d+'T00:00Z'):NaN
 return !Number.isNaN(at)&&dayOf(at)===d
}
export const dayNumber=d=>Date.parse(d+'T00:00Z')/DAY
// The days in a row that reach today. Until today is over, yesterday will do. A tool on another computer can already be in
// tomorrow.
export function streakAt(days,today){
 const used=new Set(days.map(dayNumber)),end=Math.max(...used)
 let n=0
 if(end<dayNumber(today)-1)return 0
 while(used.has(end-n))n++
 return n
}
export function longestStreak(days){
 let best=0,run=0,last=null
 for(const n of days.map(dayNumber)){run=last!=null&&n-last===1?run+1:1;last=n;best=Math.max(best,run)}
 return best
}
