// Short bursts of air, splitting stone, ringing shards and moving leaves.
// A two-pole resonator models each material's response to irregular impacts.
export function elementsB(id, power, rate = 24000) {
  const n = Math.round(rate * (power ? .97 : .73))
  const left = new Float32Array(n), right = new Float32Array(n)
  let seed = id * 371 + (power ? 973 : 23)
  function random() {
    seed = Math.imul(seed, 1664525) + 1013904223 | 0
    return (seed >>> 0) / 4294967296
  }
  function grain(at, attack, decay, hz, end, width, gain, pan = 0) {
    const start = Math.floor(at * rate)
    const stop = Math.min(n-start, Math.ceil((attack + decay*6)*rate))
    const r = Math.exp(-Math.PI*width/rate)
    const level = gain*Math.sqrt(6*(1-r*r))
    const dl = Math.round(rate*.00048*Math.max(0,pan))
    const dr = Math.round(rate*.00048*Math.max(0,-pan))
    let last = 0, prev = 0
    for (let i=0;i<stop-Math.max(dl,dr);i++) {
      const t=i/rate, a=Math.PI*2/rate*(end+(hz-end)*Math.exp(-t/(attack+.58*decay)))
      const env=t<attack ? (t/attack)**2 : Math.exp((attack-t)/decay)
      const v=2*r*Math.cos(a)*last-r*r*prev+level*(random()-.5)*Math.sin(a)*env
      prev=last
      last=v
      left[start+i+dl]+=v*Math.sqrt(1-pan)
      right[start+i+dr]+=v*Math.sqrt(1+pan)
    }
  }
  const scatter = () => random()*1.6-.8
  if (id===4) {
    // An inhalation into a hollow space, then a breathy, cavernous reply.
    const hit=power?.19:.105
    for(const side of [-1,1]) {
      grain(0,hit,.064,235,870,190,.73,side*.52)
      grain(.02,hit,.14,580,154,70,.47,side*.62)
      grain(hit,.012,.154,power?162:242,85,43,.74,side*.26)
      grain(hit,.056,.14,1190,390,370,.29,side*.77)
      if(power) grain(.293,.09,.15,450,103,23,.57,side*.65)
    }
    grain(hit,.003,.066,375,95,131,1.8)
    grain(hit,.001,.029,1350,680,720,.83)
  } else if (id===5) {
    // Boulders colliding, with delayed gravel falling around the impact.
    const hits = power ? [.012,.093,.229] : [.018,.105]
    for(const [i,t] of hits.entries()) {
      const w=(i===hits.length-1 ? 1 : .62)
      grain(t,.003,.078,146,62,65,2.2*w)
      grain(t,.001,.031,411,143,178,1.36*w,scatter()*.4)
      grain(t,.002,.019,1441,623,935,.67*w)
    }
    for(let i=0;i<(power?81:52);i++) {
      const t=random()**1.5
      const f=260+random()**2*1750
      grain(.05+t*(power?.67:.49),.001,.004+random()*.027,f,f*.72,126+random()*300,.41*(1-.8*t),scatter())
    }
  } else if (id===6) {
    // A fissure spreads through the sheet before splinters shower out.
    const split=power?.147:.068
    grain(0,split,.07,1950,452,490,.7,-.36)
    grain(split,.002,.066,477,129,157,1.58)
    grain(split,.003,.09,186,92,45,.9)
    for(let i=0;i<(power?19:10);i++) {
      const x=random()
      grain(split*x,.0007,.008,880+random()*1730,540,700,.56,x-.5)
    }
    for(let i=0;i<(power?47:25);i++) {
      const x=random()**1.5, at=split+x*(power?.51:.36)
      const f=492+random()*1210, p=scatter()
      grain(at,.001,.014,f*1.8,f,812,.41*(1-x*.6),p)
      grain(at,.001,.057,f,f,6+random()*20,.34*(1-x*.7),p)
      grain(at,.001,.036,f*1.62,f*1.62,12,.12,p)
    }
  } else {
    // Thorn lashes crossing the stereo field, dry snaps and papery flutter.
    for(const [i,t] of (power?[0,.133,.299]:[0,.142]).entries()) {
      const side=i%2?1:-1
      grain(t,.079,.054,392,1600,622,.7,side*.55)
      grain(t+.055,.03,.062,963,171,228,1.05,-side*.5)
      grain(t+.083,.002,.04,393,157,75,1.25)
      grain(t+.084,.001,.013,2380,710,1370,.91,-side*.4)
      for(let j=0;j<31;j++) {
        const x=random()
        const f=440+random()*2180
        grain(t+.05+x*.297,.003,.006+random()*.013,f,f*.65,510,.26*(1-.77*x),scatter())
      }
    }
  }
  // Filtered early reflections and a tapered tail.
  let l=0,r=0,peak=0
  const a=Math.round(rate*.037), b=Math.round(rate*.061)
  for(let i=0;i<n;i++) {
    l+=.31*((right[i-a]||0)-l)
    r+=.29*((left[i-b]||0)-r)
    const taper=Math.min(1,(n-1-i)/(.084*rate))
    left[i]=(left[i]+l*.31)*taper
    right[i]=(right[i]+r*.34)*taper
    peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]))
  }
  for(const channel of [left,right]) {
    for(let i=0;i<n;i++) channel[i]=.299*Math.tanh(1.67*channel[i]/peak)/Math.tanh(1.67)
  }
  return [left,right]
}
