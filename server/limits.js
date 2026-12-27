// Whose address this is. A home gets a whole block of IPv6 addresses, so everyone in one block counts as one visitor.
export function networkOf(address=''){
 if(!address.includes(':')||address.startsWith('::ffff:'))return address
 const [left,right]=address.split('::').map(part=>part?part.split(':'):[])
 return [...left,...Array(right?8-left.length-right.length:0).fill('0'),...right??[]].slice(0,4).join(':')
}
// Some customers get many of those blocks, all inside one larger one.
export const largerBlock=network=>network.includes(':')&&!network.startsWith('::ffff:')?network.split(':').slice(0,3).join(':')+'::/48':null
// A larger block has `more` times the limit of one network. It has to have room first, and it is kept apart from its networks,
// so that they can't push it out, nor anyone else.
export function createLimiter({burst,rate,more=16,most=20000}){
 const whole=new Map(),parts=new Map()
 function left(buckets,key){
  const old=buckets.get(key)
  return old?Math.min(burst,old.left+Math.max(0,Date.now()-old.at)*rate/1000):burst
 }
 function take(buckets,key,cost){
  const has=left(buckets,key),ok=has>=cost
  // Put back at the end, so the first one is always the one used longest ago.
  buckets.delete(key)
  buckets.set(key,{left:ok?has-cost:has,at:Date.now()})
  if(buckets.size>most)buckets.delete(buckets.keys().next().value)
  return ok
 }
 return function(key,cost=1){
  const block=largerBlock(key)
  return block?left(whole,block)>=cost/more&&take(parts,key,cost)&&take(whole,block,cost/more):take(whole,key,cost)
 }
}
// How many places a network can hold at the same time, and a larger block. take() returns a function that gives the place
// back, once however often it is called, or null when there is none left.
export function createPlaces(most,mostOfBlock){
 const taken=new Map(),of=key=>taken.get(key)??0
 return function take(network){
  const block=largerBlock(network),keys=block?[network,block]:[network]
  if(of(network)>=most||of(block)>=mostOfBlock)return null
  for(const key of keys)taken.set(key,of(key)+1)
  return ()=>{for(const key of keys.splice(0))if(of(key)>1)taken.set(key,of(key)-1);else taken.delete(key)}
 }
}
