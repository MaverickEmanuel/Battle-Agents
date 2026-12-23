// Whose address this is. A home gets a whole block of IPv6 addresses, so everyone in one block counts as one visitor.
export function networkOf(address=''){
 if(!address.includes(':')||address.startsWith('::ffff:'))return address
 const [left,right]=address.split('::').map(part=>part?part.split(':'):[])
 return [...left,...Array(right?8-left.length-right.length:0).fill('0'),...right??[]].slice(0,4).join(':')
}
// Token buckets: a key can do `burst` things at once, and earns `rate` more each second.
export function createLimiter({burst,rate,most=20000}){
 const buckets=new Map()
 return function take(key){
  const now=Date.now(),old=buckets.get(key)
  const left=old?Math.min(burst,old.left+Math.max(0,now-old.at)*rate/1000):burst,ok=left>=1
  // Put back at the end, so the first one is always the one used longest ago.
  buckets.delete(key)
  buckets.set(key,{left:ok?left-1:left,at:now})
  if(buckets.size>most)buckets.delete(buckets.keys().next().value)
  return ok
 }
}
