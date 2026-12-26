// Saves the chosen team beside everything else the page asks for, so nobody waits for it and nothing is drawn again.
// One at a time, and the last one counts. One that got lost is sent again as soon as the game answers.
export function createKeeper(send){
 let wanted=null,busy=false
 async function flush(){
  if(busy||!wanted)return
  const team=wanted
  let lost=false
  busy=true
  try{await send(team)}catch(e){lost=!e.refused}
  busy=false
  if(wanted!==team)return flush()
  if(!lost)wanted=null
 }
 return {
  keep(team){wanted=team;return flush()},
  again:flush,
  forget(){wanted=null}
 }
}
