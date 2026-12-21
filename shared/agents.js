import {RARITIES} from './catch.js'
export const agents=[
 ['Kindle','Fire','Spark Bite','Ember Rush','Flame Coil'],
 ['Torrent','Water','Jet Shot','Tidal Slam','Shell Guard'],
 ['Sprig','Leaf','Vine Snap','Briar Burst','Root Wrap'],
 ['Voltik','Volt','Arc Fang','Thunder Dive','Static Veil'],
 ['Wisp','Spirit','Hex Touch','Night Rift','Fade'],
 ['Crag','Earth','Stone Fist','Fault Line','Granite Wall'],
 ['Frostwing','Ice','Cold Claw','Blizzard','Ice Mirror'],
 ['Bloom','Rose','Thorn Lash','Petal Storm','Rose Ward']
].map(([name,type,a,b,c],i)=>{
 const hit=[21,17,18,24,22,19,23,25][i]
 const power=[36,39,34,32,40,45,43,44][i]
 const shield=[8,12,11,5,11,14,13,14][i]
 const {tier:rarity,rate,color:rarityColor,slug:raritySlug}=RARITIES[i]
 return {name,type,rarity,rate,rarityColor,raritySlug,moves:[{name:a,d:hit},{name:b,d:power},{name:c,d:shield}]}
})
export function resolve(game){
 const damage=game.p.map((p,i)=>Math.max(0,agents[p.a].moves[p.move].d-(game.p[1-i].move===2?26:0)))
 game.round++
 game.p.forEach((p,i)=>{
 p.hp=Math.max(0,p.hp-damage[1-i])
 p.last=p.move
 p.cd=[0,1,2].map(j=>j&&j===p.move?2:Math.max(0,p.cd[j]-1))
 p.move=null
 })
 const [a,b]=game.p
 if(!a.hp||!b.hp||game.round>=20)game.winner=a.hp===b.hp?2:+(b.hp>a.hp)
}
