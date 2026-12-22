// A small offline synth. Every sound is drawn into a stereo buffer once, then played back.
export const SR=24000
const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11}
export const hz=n=>{const m=/^([A-G])([#b]?)(\d)$/.exec(n);return 440*2**((SEMI[m[1]]+(m[2]==='#')-(m[2]==='b')+12*(+m[3]+1)-69)/12)}
const F=x=>typeof x==='string'?hz(x):x
export function mixer(seconds,{loop=false}={}){
 const n=Math.round(seconds*SR),L=new Float32Array(n),R=new Float32Array(n)
 let seed=90210
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1
 // Runs fn for each sample of a note and writes it with panning. Looped music wraps its tails round.
 function put(t,d,pan,fn){
  const s=Math.round(t*SR),len=Math.round(d*SR),l=Math.sqrt((1-pan)/2)*1.414,r=Math.sqrt((1+pan)/2)*1.414
  for(let j=0;j<len;j++){
   let i=s+j
   if(i>=n){if(!loop)break;i%=n}
   const v=fn(j/len,j/SR,j)
   if(i>=0){L[i]+=v*l;R[i]+=v*r}
  }
 }
 const env=(u,t,d,a,hold)=>Math.min(1,t/a)*(u<hold?1:((1-u)/(1-hold))**2)*Math.min(1,(1-u)*d/.004)
 const blep=(p,d)=>p<d?(p/=d,p+p-p*p-1):p>1-d?(p=(p-1)/d,p*p+p+p+1):0
 const m={
  L,R,rnd,
  // An oscillator that can slide (to), wobble (vib) and pulse in volume (trem).
  osc(t,d,f,{to=f,w='pulse',duty=.5,v=.3,a=.003,hold=0,vib=0,rate=6,late=0,trem=0,pan=0,curve=1}={}){
   const f0=F(f),f1=F(to);let ph=0
   put(t,d,pan,(u,s)=>{
    const h=f0*(f1/f0)**(u**curve)*(1+(s>=late?vib*Math.sin(6.283*rate*s):0)),q=h/SR
    ph=(ph+q)%1
    const x=w==='sine'?Math.sin(6.283*ph):w==='tri'?1-4*Math.abs(ph-.5)
     :w==='saw'?2*ph-1-blep(ph,q):(ph<duty?1:-1)+blep(ph,q)-blep((ph+1-duty)%1,q)-(2*duty-1)
    return x*v*env(u,s,d,a,hold)*(1-trem*(.5+.5*Math.sin(6.283*rate*s)))
   })
  },
  // Filtered air. type: lp, bp or hp.
  air(t,d,f,{to=f,v=.3,q=1,type='bp',a=.002,hold=0,pan=0,curve=1}={}){
   let lo=0,bp=0
   put(t,d,pan,(u,s)=>{
    const g=Math.tan(Math.PI*Math.min(.45,f*(to/f)**(u**curve)/SR)),k=1/q
    const x=rnd(),h=(x-(g+k)*bp-lo)/(1+g*(g+k)),b=g*h+bp,l=g*b+lo
    bp=g*h+b;lo=g*b+l
    return (type==='lp'?l:type==='hp'?h:b*k)*v*env(u,s,d,a,hold)
   })
  },
  // Handheld-console noise: random steps at a set clock speed.
  chip(t,d,f,{to=f,v=.25,a=.001,hold=0,pan=0,steps=0}={}){
   let ph=1,x=0
   put(t,d,pan,(u,s)=>{
    const c=f*(to/f)**(steps?Math.floor(u*steps)/steps:u)
    if((ph+=c/SR)>=1){ph%=1;x=rnd()>0?1:-1}
    return x*v*env(u,s,d,a,hold)
   })
  },
  // A struck object. ratio near a whole number rings like a bell, otherwise like metal.
  bell(t,d,f,{ratio=2,idx=2,v=.3,pan=0,a=.001}={}){
   const h=F(f)
   put(t,d,pan,(u,s)=>Math.sin(6.283*h*s+idx*Math.exp(-s*9/d)*Math.sin(6.283*h*ratio*s))*v*Math.exp(-s*5/d)*Math.min(1,s/a)*Math.min(1,(1-u)*20))
  },
  // A drum: a sine that drops fast in pitch.
  thump(t,d,f,{to=45,v=.6,drop=18,pan=0}={}){
   let ph=0
   put(t,d,pan,(u,s)=>{ph+=(to+(f-to)*Math.exp(-s*drop))/SR;return Math.sin(6.283*ph)*v*Math.min(1,s/.0015)*(1-u)**1.7})
  },
  run(t,notes,step,fn){notes.forEach((x,i)=>x&&fn(t+i*step,x,i))},
  // Repeats everything so far, quieter and on alternating sides.
  echo(time,gain,times=2){
   const l=L.slice(),r=R.slice()
   for(let k=1;k<=times;k++){
    const d=Math.round(k*time*SR),g=gain**k
    for(let i=d;i<n;i++){L[i]+=(k%2?r:l)[i-d]*g;R[i]+=(k%2?l:r)[i-d]*g}
   }
  },
  // Loudness is the loudest 60 ms, so short and long sounds compare fairly.
  done(level){
   let top=0
   const w=Math.round(SR*.06)
   for(let i=0;i<n;i+=w){let e=0;for(let j=i;j<i+w&&j<n;j++)e+=(L[j]**2+R[j]**2)/2;top=Math.max(top,Math.sqrt(e/w))}
   const g=level/(top||1),fade=loop?0:Math.round(SR*.012)
   for(const c of [L,R])for(let i=0;i<n;i++){const x=c[i]*g;c[i]=.5*Math.tanh(x*2)*(fade?Math.min(1,(n-1-i)/fade):1)}
   return [L,R]
  }
 }
 return m
}
