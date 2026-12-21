// Render once per move. Seeded grains keep stereo placement consistent on replay.
export function elementsA(id, power, rate=24000) {
  const heavy=!!power
  let seed=94217+id*107+(heavy?51:0)
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=(a,b)=>a+rand()*(b-a)
  const duration=(heavy?[.96,.97,.83,.91]:[.69,.71,.56,.64])[id]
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
  if(id===0){
    // Ignition, turbulent flame front and individual cinders.
    grain(0,.17,2200,390,.64,-.22,.025)
    for(let k=0;k<(heavy?9:5);k++){
      grain(k*.034,duration*.69,pick(200,390),pick(55,105),.86,pick(-.55,.55),pick(.04,.25),1.6)
      grain(k*.039,.33,pick(700,1240),220,.26,pick(-.8,.8),.24)
    }
    for(let k=0;k<68;k++){
      const t=rand()
      grain(.02+t*duration*.88,pick(.009,.048),pick(1400,3000),370,(1-t)*pick(.14,.95),pick(-.93,.93),.04,2)
    }
  }else if(id===1){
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
  }else if(id===2){
    // A whip of foliage, dry woody snaps, leaves scattering to the sides.
    for(const [k,start] of (heavy?[0,.113,.275]:[0]).entries()){
      const side=k%2?-1:1
      grain(start,.22,250,1250,.7,-.53*side,.43,1.8)
      grain(start+.053,.21,1150,210,.72,.52*side,.25,2)
      grain(start+.103,.115,630,207,1.47,.1,.023,5)
      grain(start+.1,.057,2650,790,.77,.32,.022)
      for(let k=0;k<72;k++){
        const t=rand()**1.8
        grain(start+.06+t*.37,pick(.011,.05),pick(980,3600),pick(390,1600),pick(.08,.38)*(1-t*.78),pick(-.95,.95),.25)
      }
    }
  }else{
    // Irregular arc trains and short branching discharges.
    for(const [k,start] of (heavy?[0,.095,.18,.34]:[0,.135]).entries()){
      const pan=k%2?.38:-.38
      grain(start,.14,2700,680,.55,pan,.02)
      grain(start+.008,heavy?.38:.24,330,heavy?61:114,.96,-pan,.042,2.3)
      for(let t=0;t<.15;t+=pick(.005,.011)*(1+6*t)){
        grain(start+t,.03,1480/(1+t*7),480,pick(.56,1.13)*(1-4*t),pan,.06,4)
        grain(start+t+pick(0,.006),.017,2850,860,.43,pick(-.9,.9),.04)
      }
    }
    for(let k=0;k<24;k++){
      const t=rand()
      grain(.17+t*(duration-.23),.036,pick(1600,3100),520,.38*(1-t),pick(-.95,.95))
    }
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
