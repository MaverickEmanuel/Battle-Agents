import {agent,isAgent} from './agents.js'
import {typeMatchup} from './matchups.js'

export const MAX_ROUNDS=40
// What each element does on top of its damage bonus. guard: how much a raised shield blocks.
export const PASSIVES=Object.freeze({
 Caffeinated:{guard:26,text:'Quick attacks recharge other moves twice as fast.'},
 Focus:{guard:26,next:1.3,text:'The next attack after raising a shield does 30% more.'},
 Debug:{guard:26,reflect:.3,text:'Hits back with an extra 30% of the damage it blocked.'},
 Ship:{guard:15,text:'Biggest power move in the family, but the shield blocks only 15.'},
 Research:{guard:26,step:2,max:10,text:'Gains 2 damage every turn, up to 10.'},
 Refactor:{guard:30,heal:6,text:'The shield blocks 30 and heals 6 when hit.'}
})
export const guardOf=id=>PASSIVES[agent(id).type].guard
export const newPlayer=(key,a)=>({key,a,hp:100,cd:[0,0,0],guard:0,study:0})

// Speed determines the opener. The other player always acts next.
export function startTurns(g){
 if(g.p.length===2&&g.turn==null){
  g.turn=+(agent(g.p[1].a).speed>agent(g.p[0].a).speed)
  g.log=[]
 }
}
// Raising a shield does no damage. Fork (m=3) is the copied fighter's own power move, without either passive.
export function damage(a,b,m){
 if(m===2)return {dmg:0,blocked:0,eff:'normal'}
 const source=agent(m===3?a.fork:a.a),rule=PASSIVES[source.type]
 const matchup=typeMatchup(source.type,agent(b.a).type)
 let base=source.moves[m===3?1:m].d
 if(m!==3){
  if(rule.step)base+=Math.min(rule.max,(a.study||0)*rule.step)
  if(a.focus)base*=PASSIVES.Focus.next
 }
 const raw=Math.round(base*matchup.mult)
 const blocked=Math.min(raw,b.guard||0)
 return {dmg:raw-blocked,blocked,eff:matchup.label}
}
export const canUse=(p,m)=>m===3?p.fork!=null:[0,1,2].includes(m)&&p.cd[m]===0&&!(m===2&&p.guard)

// Applies one move to the two players and says what happened. The CPU looks ahead with this too.
export function apply(a,b,m){
 const fork=m===3,source=fork?a.fork:a.a,me=agent(a.a),hit=damage(a,b,m)
 const out={source,move:fork?1:m,...hit}
 if(fork)out.fork=true
 delete a.fork
 if(m===2){
  out.guard=a.guard=guardOf(a.a)
  if(PASSIVES[me.type].next)a.focus=true
 }else{
  if(!fork)delete a.focus
  b.hp=Math.max(0,b.hp-hit.dmg)
  if(b.guard){
   // The shield takes one hit. Its owner answers, unless that hit knocked them out.
   b.guard=0
   out.shield=b.a
   if(b.hp){
    const foe=agent(b.a),rule=PASSIVES[foe.type]
    const heal=Math.min(rule.heal||0,100-b.hp)
    out.counter={dmg:foe.moves[2].d+Math.round(hit.blocked*(rule.reflect||0)),heal,name:foe.moves[2].name}
    a.hp=Math.max(0,a.hp-out.counter.dmg)
    b.hp+=heal
    if(m===1&&a.hp)b.fork=a.a
   }
  }
 }
 const tick=me.type==='Caffeinated'&&m===0?2:1
 a.cd=a.cd.map((n,j)=>j===m?me.moves[j].cd:Math.max(0,n-tick))
 a.study=(a.study||0)+1
 return out
}
export function strike(g,side,m){
 if(g.winner!=null||g.turn!==side||!Number.isInteger(m)||!canUse(g.p[side],m))throw Error('Move unavailable')
 const a=g.p[side],b=g.p[1-side],hit=apply(a,b,m),used=agent(hit.source)
 const event={round:++g.round,side,type:used.type,moveName:(hit.fork?'Fork / ':'')+used.moves[hit.move].name,...hit}
 g.turn=1-side
 g.log.push(event)
 if(!b.hp)g.winner=side
 else if(!a.hp)g.winner=1-side
 else if(g.round>=MAX_ROUNDS)g.winner=g.p[0].hp===g.p[1].hp?2:+(g.p[1].hp>g.p[0].hp)
 return event
}

// Keeps HP, recharge and a raised shield. Bonuses built up by the old fighter are lost.
export function switchAgent(g,side,id){
 const p=g?.p[side]
 if(!p||g.winner!=null||side!==g.turn||p.switched||id===p.a||!isAgent(id))throw Error('Switch unavailable')
 p.a=id
 p.study=0
 delete p.focus
 p.switched=true
}
