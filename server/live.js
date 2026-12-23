// Event streams. They carry no game data: they tell a page that something changed, and the page then asks /api.
// So match data keeps its one way out.
const MOST=4
export function createLive(){
 const players=new Map()
 let closed=false
 function forget(id,stream){
  const streams=players.get(id)
  if(streams?.delete(stream)&&!streams.size)players.delete(id)
 }
 // Forgotten first: writing to a stream that is ending, but not closed yet, is an error.
 function hangUp(id,stream){
  forget(id,stream)
  stream.res.end()
 }
 const all=()=>[...players].flatMap(([id,streams])=>[...streams].map(stream=>[id,stream]))
 return {
  // session: which login the page belongs to, so logging out can end it.
  open(id,tab,res,session){
   // Dropping the connection makes the page try again. An answer, even an error, would make it stop.
   if(closed)return res.destroy()
   const streams=players.get(id)??new Set(),stream={res,tab,session}
   // 204 tells the page to do without.
   if(streams.size>=MOST){res.statusCode=204;return res.end()}
   players.set(id,streams.add(stream))
   res.on('close',()=>forget(id,stream))
   // The last two keep proxies from holding lines back, and shutdown from waiting for this connection.
   for(const [k,v] of [['Content-Type','text/event-stream'],['Cache-Control','no-store, no-transform'],['X-Accel-Buffering','no'],['Connection','close']])res.setHeader(k,v)
   res.write('retry: 2000\n\n')
  },
  has:id=>players.has(id),
  // ids: whose screens changed, or null for everyone. by: the page that did it, which already has its answer.
  nudge(ids,by){
   for(const id of ids??players.keys())for(const {res,tab} of players.get(id)??[])if(id!==by?.id||tab!==by.tab)res.write('data: changed\n\n')
  },
  end(id,session){
   for(const stream of [...players.get(id)??[]])if(stream.session===session)hangUp(id,stream)
  },
  // A page that hears nothing opens a new stream, and proxies close a connection that stays quiet for a minute.
  beat(){for(const [,{res}] of all())res.write('event: beat\ndata: .\n\n')},
  close(){
   closed=true
   for(const [id,stream] of all())hangUp(id,stream)
  }
 }
}
