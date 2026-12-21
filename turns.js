import {agents} from './agents.js'
import {typeMatchup} from './matchups.js'

// Speed determines the opener. The other player always acts next.
export const speeds=[84,54,71,98,90,38,69,78]
export const recharge=[[0,2,2],[0,3,1],[0,2,1],[0,1,3],[0,2,2],[0,3,1],[0,2,2],[0,2,1]]
export function startTurns(g){
 if(g.p.length===2&&g.turn==null){
  g.turn=+(speeds[g.p[1].a]>speeds[g.p[0].a])
  g.log=[]
 }
}
export function damage(a,b,m){
 const matchup=m===2?{mult:1,label:'normal'}:typeMatchup(agents[a.a].type,agents[b.a].type)
 const raw=Math.round(agents[a.a].moves[m].d*matchup.mult)
 const blocked=Math.min(raw,b.guard||0)
 return {dmg:raw-blocked,blocked,eff:matchup.label}
}
export function strike(g,side,m){
 if(g.winner!=null||g.turn!==side||!Number.isInteger(m)||(m===3?g.p[side]?.fork==null:g.p[side]?.cd[m]!==0))throw Error('Move unavailable')
 const a=g.p[side],b=g.p[1-side],source=m===3?a.fork:a.a,agent=agents[source],move=m===3?1:m
 const event={round:++g.round,side,source,move,type:agent.type,moveName:(m===3?"Fork / ":"")+agent.moves[move].name,...damage({a:source},b,move)}
 b.hp=Math.max(0,b.hp-event.dmg)
 delete a.fork
 if(m===1&&event.blocked&&b.hp)b.fork=a.a
 b.guard=0
 a.guard=m===2?26:0
 a.cd=a.cd.map((n,j)=>j===m?recharge[a.a][m]:Math.max(0,n-1))
 a.last=m
 g.turn=1-side
 g.log.push(event)
 if(!b.hp)g.winner=side
 else if(g.round>=40)g.winner=g.p[0].hp===g.p[1].hp?2:+(g.p[1].hp>g.p[0].hp)
 return event
}

export function switchAgent(g,side,id){
 const p=g?.p[side]
 if(!p||g.winner!=null||side!==g.turn||p.switched||id===p.a||!Number.isInteger(id)||!agents[id])throw Error('Switch unavailable')
 p.a=id
 p.switched=true
}
