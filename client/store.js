// Browser storage that never throws. Where it is blocked, values last until the page closes.
function safe(open){
 const memory=new Map()
 return {
  get(key){try{return open().getItem(key)??memory.get(key)??null}catch{return memory.get(key)??null}},
  set(key,value){memory.set(key,String(value));try{open().setItem(key,value);memory.delete(key)}catch{/* blocked or full: kept in memory */}},
  remove(key){memory.delete(key);try{open().removeItem(key)}catch{/* blocked: nothing was saved */}}
 }
}
export const store=safe(()=>localStorage)
// Several players can use one browser. created tells them apart, because a name can change.
export const keyFor=(name,me)=>name+':'+(me.created??'')
// Only for this tab, until it closes.
export const tabStore=safe(()=>sessionStorage)
