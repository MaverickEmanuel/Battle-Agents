// Whose address this is. A home gets a whole block of IPv6 addresses, so everyone in one block counts as one visitor.
export function networkOf(address=''){
 if(!address.includes(':')||address.startsWith('::ffff:'))return address
 const [left,right]=address.split('::').map(part=>part?part.split(':'):[])
 return [...left,...Array(right?8-left.length-right.length:0).fill('0'),...right??[]].slice(0,4).join(':')
}
// Some customers get many of those blocks, all inside one larger one.
export const largerBlock=network=>network.includes(':')&&!network.startsWith('::ffff:')?network.split(':').slice(0,3).join(':')+'::/48':null
export function createLimiter({burst,rate,most=20000}){
 const buckets=new Map()
 return function take(key,cost=1){
  const now=Date.now(),old=buckets.get(key)
  const left=old?Math.min(burst,old.left+Math.max(0,now-old.at)*rate/1000):burst,ok=left>=cost
  // Put back at the end, so the first one is always the one used longest ago.
  buckets.delete(key)
  buckets.set(key,{left:ok?left-cost:left,at:now})
  if(buckets.size>most)buckets.delete(buckets.keys().next().value)
  return ok
 }
}
// Places that are held for a while. take([[key,most],...]) needs one for each key. It returns a function that gives them
// back, or null when a key has all of its places taken.
export function createPlaces(){
 const taken=new Map(),of=key=>taken.get(key)??0
 return function take(wanted){
  if(wanted.some(([key,most])=>of(key)>=most))return null
  for(const [key] of wanted)taken.set(key,of(key)+1)
  return ()=>{for(const [key] of wanted)if(of(key)>1)taken.set(key,of(key)-1);else taken.delete(key)}
 }
}
