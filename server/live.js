// Event streams. They tell a page that something changed, and the page then asks /api. So match data keeps its one way out.
// Only an emote travels in the stream itself. It says nothing about the match, and one that gets lost does no harm.
const MOST=4
// Each call of beat() takes a tenth of the streams: writing to all of them at once would hold up the fights.
const TURNS=10
export function createLive(){
 const players=new Map()
 let closed=false,opened=0,turn=0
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
  open(id,tab,res,session){
   // Dropping the connection makes the page try again. An answer, even an error, would make it stop.
   if(closed)return res.destroy()
   const streams=players.get(id)??new Set(),stream={res,tab,session,turn:opened++%TURNS}
   if(streams.size>=MOST){res.statusCode=204;return res.end()}
   players.set(id,streams.add(stream))
   res.on('close',()=>forget(id,stream))
   // The last two keep proxies from holding lines back, and shutdown from waiting for this connection.
   for(const [k,v] of [['Content-Type','text/event-stream'],['Cache-Control','no-store, no-transform'],['X-Accel-Buffering','no'],['Connection','close']])res.setHeader(k,v)
   res.write('retry: 2000\n\n')
  },
  has:id=>players.has(id),
  nudge(ids,by){
   for(const id of ids??players.keys())for(const {res,tab} of players.get(id)??[])if(id!==by?.id||tab!==by.tab)res.write('data: changed\n\n')
  },
  // Someone sends this player an emote. A page that doesn't know the event ignores it.
  emote(id,what){
   for(const {res} of players.get(id)??[])res.write('event: emote\ndata: '+JSON.stringify(what)+'\n\n')
  },
  end(id,which){
   for(const stream of [...players.get(id)??[]])if(which(stream.session))hangUp(id,stream)
  },
  // A page that hears nothing opens a new stream, and proxies close a connection that stays quiet for a minute.
  beat(){
   turn=(turn+1)%TURNS
   for(const [,stream] of all())if(stream.turn===turn)stream.res.write('event: beat\ndata: .\n\n')
  },
  close(){
   closed=true
   for(const [id,stream] of all())hangUp(id,stream)
  }
 }
}
