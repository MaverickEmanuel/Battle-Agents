// Caffeinated's attack: a breaking wave with foam and bubbles.
// Seeded grains keep stereo placement consistent on replay.
import {SR as rate} from './synth.js'
export function coffeeWave(heavy) {
  let seed=94324+(heavy?51:0)
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=(a,b)=>a+rand()*(b-a)
  const duration=heavy?.97:.71
  const size=Math.round(rate*duration)
  const channels=[new Float32Array(size),new Float32Array(size)]
  const tau=2*Math.PI/rate

  // Excite a swept, damped resonator. The narrowest grains model drops.
  function grain(at,length,from,to,gain,pan=0,attack=.06,q=1) {
    const start=Math.round(at*rate), n=Math.round(length*rate)
    const l=gain*Math.sqrt(1-pan),r=gain*Math.sqrt(1+pan)
    let a=0,b=0
    for(let j=0;j<n&&j+start<size;j++){
      const t=j/n
      const f=tau*(to+(from-to)*(1-t)**2)
      const decay=Math.exp(-f/(2*q))
      const c=decay*Math.cos(f),s=decay*Math.sin(f)
      const x=a*c-b*s+(rand()+rand()-1)*Math.sqrt(1-decay*decay)
      b=a*s+b*c
      a=x
      const env=t<attack?t/attack:((1-t)/(1-attack))**2
      channels[0][start+j]+=b*env*l
      channels[1][start+j]+=b*env*r
    }
  }
  // Breaking crest, foam and rising air pockets under the surface.
  for(let k=0;k<(heavy?3:1);k++){
    const start=k*.112
    grain(start,.41,1700,410,.56,k===1?.55:-.25,.17)
    grain(start+.04,.4,470,118,1.13,.21,.1,2)
    grain(start+.09,.39,2900,900,.23,-.45,.06)
  }
  for(let k=0;k<(heavy?128:81);k++){
    const t=rand()**1.7, f=pick(260,1100)*(heavy?.75:1)+400*t
    grain(.026+t*duration*.86,pick(.03,.084),f,f*pick(1.15,1.8),pick(.15,.63)*(1-.74*t),pick(-.92,.92),.09,23)
  }
  // Asymmetric early reflections, high frequency rolloff, fade and soft limiting.
  let energy=0
  channels.forEach((ch,side)=>{
    let smooth=0,dc=0
    const d=Math.round(rate*(side?.031:.027)), e=Math.round(rate*(side?.063:.071))
    for(let i=0;i<size;i++){
      const x=ch[i]+.22*(ch[i-d]||0)-.12*(ch[i-e]||0)
      smooth+=(x-smooth)*(1-Math.exp(-tau*3300))
      dc+=(smooth-dc)*(1-Math.exp(-tau*38))
      ch[i]=(smooth-dc)*Math.min(1,(size-1-i)/(.06*rate))
      energy+=ch[i]**2
    }
  })
  const rms=Math.sqrt(energy/(size*2))
  let peak=0
  for(const ch of channels)for(let i=0;i<size;i++){
    ch[i]=Math.tanh(.154*ch[i]/rms)
    peak=Math.max(peak,Math.abs(ch[i]))
  }
  for(const ch of channels)for(let i=0;i<size;i++)ch[i]*=.299/peak
  return channels
}
