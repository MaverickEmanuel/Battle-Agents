# Builds a self-contained local page for reviewing attacks: art-candidates/<family>-moves-<round>.html (gitignored).
# Run after moves_build.py: python3 tools/art/moves_page.py <family> <round> [type.slot ...]   (name moves to show only those)
import base64, json, os, sys
import draw
fam, rnd, only = sys.argv[1], sys.argv[2], sys.argv[3:]
A = os.path.join(draw.ROOT, 'art-candidates'); src = os.path.join(A, 'moves', fam)
uri = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
M = json.load(open(os.path.join(src, 'moves.json'))); LABEL = dict(hardhat='Hard-hat', nightshift='Night-shift'); NOTES = os.path.join(A, f'{fam}-notes-{rnd}.json'); NOTES = json.load(open(NOTES)) if os.path.exists(NOTES) else {}   # what changed, by move id
FAM = dict(clawd='Clawd', codex='Codex', spark='Spark')[fam]
I = [dict(m, id=f'{t}.{s}', type=f'{LABEL.get(t, t.title())} {FAM}', slot=s, changed=NOTES.get(f'{t}.{s}', ''), img={k: uri(f'{src}/{t}.{s}{x}.png') for k, x in (('body', ''), ('fx', '.fx'), ('fx2', '.fx2'), ('ret', '.ret'), ('trail', '.trail'), ('impact', '.impact'), ('impact2', '.impact2')) if k == 'body' or k in m})
     for t, ms in M.items() for s, m in ms.items() if not only or f'{t}.{s}' in only]
foe = uri(os.path.join(draw.OUT, 'codex' if fam != 'codex' else 'clawd', ('courier' if fam != 'codex' else 'hardhat') + '.1x.png'))
page = '''<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>__FAM__ attacks, round __RND__</title><style>
:root{--ink:#20263f;--bg:#f6f4e6;--p:#fffef4}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif;padding:24px max(3vw,16px) 140px}
h1,h2,h3{font-family:ui-monospace,Menlo,monospace;line-height:1.15}h2{margin:36px 0 12px;font-size:24px}h3{margin:0;font-size:19px}p{margin:4px 0 10px;max-width:70ch}
.c{background:var(--p);border:3px solid var(--ink);border-radius:6px;padding:14px;margin:0 0 18px;width:min(100%,804px)}.c.keep{border-color:#2f9e5a}.c.redo{border-color:#d9432b}
canvas{image-rendering:pixelated;display:block;max-width:100%;background:#cfe6b8;border-radius:3px}.dark canvas{background:#20263f}.big{width:768px}.small{width:384px}
.ph{display:flex;gap:8px;margin-top:10px;font:600 14px system-ui;flex-wrap:wrap}.ph span{border:2px solid #8a90a5;border-radius:4px;padding:3px 10px;color:#545c74;background:#fff}.ph span.on{background:var(--ink);border-color:var(--ink);color:#fff}.new{font-weight:600}.row{display:flex;gap:14px;margin-top:12px;flex-wrap:wrap}.row>div{flex:1 1 260px}.b{display:flex;gap:8px;margin-bottom:8px}button{font:600 15px system-ui;padding:7px 14px;border:2px solid var(--ink);border-radius:4px;background:#fff;color:var(--ink);cursor:pointer}
button[aria-pressed=true]{background:#2f9e5a;color:#fff}button[data-k=redo][aria-pressed=true]{background:#c93a24}textarea{width:100%;font:15px system-ui;padding:6px;border:1px solid #8a90a5;border-radius:4px;min-height:74px;background:#fff;color:var(--ink)}
.bar{position:fixed;inset:auto 0 0;background:var(--p);border-top:3px solid var(--ink);padding:12px max(3vw,16px);display:flex;gap:10px;align-items:center;flex-wrap:wrap}</style>
<h1>__FAM__ attacks, round __RND__</h1><p>Large view on top. Game size below it, attacking from the other side. <b>Every shield does two things: it blocks the incoming shot, then hits back for a small amount of damage.</b> The labels under each shield light up as each part happens. The opponent and the grey shot it fires are stand-ins. Mark each move, then copy your picks and paste them into Claude Code.</p><main></main>
<div class=bar><button id=cp>Copy my picks</button><button id=pl>Pause</button><button id=sl aria-pressed=false>Half speed</button><button id=bg>Toggle dark background</button><button id=sw>Swap sides</button><span id=st role=status></span></div>
<script>const I=__DATA__,FOE='__FOE__',K='ba-__FAM__-moves-__RND__',B={keep:'Keep',redo:'Redo'},W=192,H=70,L=20,T=24,GAP=111,REST=650;
let S={},run=true,speed=1,clock=0,last=0,swap=false;try{S=JSON.parse(localStorage.getItem(K))||{}}catch{}
const $=q=>document.querySelector(q),M=$('main'),st=$('#st'),im=s=>{const i=new Image;i.src=s;return i},foe=im(FOE),frozen=new URLSearchParams(location.search).get('t');
for(const i of I)S[i.id]??={v:'',n:''};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch{}st.textContent=I.filter(i=>S[i.id].v).length+' of '+I.length+' marked'};
let head='';for(const i of I){if(i.type!==head){head=i.type;const h=document.createElement('h2');h.textContent=head;M.append(h)}
const s=S[i.id],c=document.createElement('article');M.append(c);
c.innerHTML=`<h3>${i.name} <small>(${i.slot}, ${i.type})</small></h3><p>${i.line}</p>${i.changed?`<p class=new>${i.changed}</p>`:''}<canvas class=big width=${W} height=${H} role=img aria-label="${i.type} ${i.name}, animated"></canvas>${i.block?'<div class=ph><span>1. Shield up</span><span>2. BLOCKS the shot</span><span>3. HITS BACK (deals damage)</span></div>':''}<div class=row><canvas class=small width=${W} height=${H} aria-hidden=true></canvas><div><div class=b>${Object.keys(B).map(k=>`<button data-k=${k}>${B[k]}</button>`).join('')}</div><textarea aria-label="Notes on ${i.name}" placeholder="Notes (optional)"></textarea></div></div>`;
i.ph=[...c.querySelectorAll('.ph span')];i.g=[...c.querySelectorAll('canvas')].map(x=>x.getContext('2d'));i.total=i.ms.reduce((a,b)=>a+b);i.pic=Object.fromEntries(Object.entries(i.img).map(([k,v])=>[k,im(v)]));
const t=c.querySelector('textarea'),p=()=>{c.className='c '+s.v;c.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===s.v))};t.value=s.n;p();
c.querySelectorAll('button').forEach(b=>b.onclick=()=>{s.v=s.v===b.dataset.k?'':b.dataset.k;p();save()});t.oninput=()=>{s.n=t.value;save()}}save();
const TX=120,TY=24;
// Everything below is drawn in the attacker's 40x40 coordinates, as if attacking from the left.
function scene(g,i,t,flip){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);const shots=i.shots||i.volley||[i],V=i.volley||[];let shake=0;for(const s of shots)if(s.shake&&t>=s.hit&&t<s.hit+60*s.shake+60)shake=s.shake*(Math.floor(t/40)%2?1:-1);g.translate(0,shake);if(flip)g.setTransform(-1,0,0,1,W,shake);g.translate(L,T);
const strip=(k,f,x,y)=>{const[w,h,n]=i[k];g.drawImage(i.pic[k],(f%n)*w,0,w,h,Math.round(x-w/2),Math.round(y-h/2),w,h)};
let kick=0;for(const s of shots){const u=t-s.hit,p=s.push||5;if(u>=0&&u<p*50)kick=Math.max(kick,Math.round(p*(1-u/(p*50))))}g.save();g.translate(GAP+kick+40,0);g.scale(-1,1);g.drawImage(foe,0,0);g.restore();
let f=0,u=t;if(t>=i.total)f=i.ms.length-1;else while(u>=i.ms[f])u-=i.ms[f++];
const [sx,sy]=i.start||[0,0],q=(t-i.launch)/(i.hit-i.launch),k=Math.floor(Math.max(0,t-i.launch)/70);
if(i.path==='swing'){const a0=-85,a1=14,back=(t-i.hit)/480;if(q>=0&&back<1){const a=(q<1?a0+(a1-a0)*q**1.5:a1+(a0-a1)*back**1.5)*Math.PI/180,x=95+70*Math.sin(a),y=-44+70*Math.cos(a);
for(let r=2;r<=68;r+=4){const cx=Math.round(95+r*Math.sin(a)),cy=Math.round(-44+r*Math.cos(a));g.fillStyle='#0b0d1c';g.fillRect(cx-2,cy-2,4,4);g.fillStyle='#8d93a3';g.fillRect(cx-1,cy-1,2,2)}strip('fx',0,x,y)}}
// volley: any number of shots, each with its own strips, times and hit. through: drives on past the target. stay: ms it rests there.
const volley=behind=>{for(const s of V){if(!s.fx||!!s.behind!==behind||t<s.launch)continue;const p=(t-s.launch)/(s.hit-s.launch);if(p>=1&&!s.through&&t>=s.hit+(s.stay||0))continue;
const r=s.through?p:Math.min(1,p),e=s.ease?r**s.ease:r,[a,b]=s.start,[c,d]=s.end,x=a+(c-a)*e;if(x<250)strip(s.fx,Math.floor((t-s.launch)/(s.step||70)),x,b+(d-b)*e-(s.arc||0)*Math.abs(Math.sin(Math.PI*(s.hops||1)*r)))}};
volley(true);g.drawImage(i.pic.body,f*120,0,120,64,-40,-24,120,64);volley(false);
// punch: a glove on a spring. The spring is tiled from the box to the glove, so it is always joined at both ends.
if(i.path==='punch'&&t>=i.launch&&t<i.back){const h=i.hit+i.hold,r=t<i.hit?1-(1-q)**2:t<h?1:1-(t-h)/(i.back-h),[w,hh]=i.trail,x=Math.round(sx+(TX-8-sx)*r);for(let e=x;e>sx;e-=w){const c=Math.min(w,e-sx);g.drawImage(i.pic.trail,w-c,0,c,hh,e-c,Math.round(sy-hh/2),c,hh)}strip('fx',0,x,sy)}
if(i.path==='beam'&&q>=0&&t<i.stop){const end=sx+(TX-sx)*Math.min(1,q),[w,h,n]=i.fx;for(let x=sx;x<end;x+=w){const c=Math.min(w,Math.round(end-x));if(c>0)g.drawImage(i.pic.fx,(k%n)*w,0,c,h,Math.round(x),Math.round(sy-h/2),c,h)}}
if(i.shots)for(const s of i.shots){const at=T0=>{if(T0<s.launch||T0>=s.back)return null;const[a,b]=s.start,[c,d]=s.home;if(T0<s.hit){const p=((T0-s.launch)/(s.hit-s.launch))**1.4;return[a+(TX-14-a)*p,b+(s.end-b)*p,0]}const p=(T0-s.hit)/(s.back-s.hit);return[TX-14+(c-TX+14)*p,s.end+(d-s.end)*p-s.loop*Math.sin(Math.PI*p),1]};
for(let e=Math.floor(t/35)*35,n=0;n<9;n++,e-=35){const p=at(e);if(p&&e<s.hit)strip('trail',Math.min(4,Math.floor((t-e)/70)),p[0]-22,p[1]+(n%2?1:-1))}
const p=at(t);if(p)strip(p[2]?'ret':'fx',Math.floor(t/60),p[0],p[1])}
if(i.path==='fly'&&q>=0&&q<1)strip('fx',k,sx+(TX-sx)*q,sy+(TY-sy)*q-(i.arc||0)*Math.sin(Math.PI*q));
if(i.path==='ground'&&q>=0&&q<1)strip('fx',k,sx+(TX-sx)*q,39-i.fx[1]/2);
if(i.back&&!i.shots&&i.path!=='punch'&&t>=i.hit&&t<i.back){const r=(t-i.hit)/(i.back-i.hit),[hx,hy]=i.home||i.start;strip(i.ret?'ret':'fx',k,TX+(hx-TX)*r,TY+(hy-TY)*r-(i.loop||0)*Math.sin(Math.PI*r))}
if(i.block&&t<i.block&&t>=i.block-220){const r=(t-i.block+220)/220,x=Math.round(TX-4+(i.guard-TX+8)*r);g.fillStyle='#0b0d1c';g.fillRect(x-4,20,9,9);g.fillStyle='#8d93a3';g.fillRect(x-3,21,7,7);g.fillStyle='#fbf7ec';g.fillRect(x-2,22,2,2)}
if(i.block&&!i.absorb&&t>=i.block&&t<i.block+210){const r=Math.floor((t-i.block)/35);for(const[a,b]of[[1,-2],[2,-1],[2,1],[1,2]]){const x=i.guard+4+a*r*1.5,y=24+b*r*1.5+r*r*.3;g.fillStyle='#0b0d1c';g.fillRect(Math.round(x)-1,Math.round(y)-1,4,4);g.fillStyle='#8d93a3';g.fillRect(Math.round(x),Math.round(y),2,2)}}
const b=t-i.hit,n=i.impact[2],loops=i.path==='beam'&&t<i.stop;if(!i.volley&&b>=0&&(loops||b<n*60))strip('impact',loops?Math.floor(b/60)%3:Math.floor(b/60),TX+3,TY);
for(const s of V)if(s.imp){const b=t-s.hit,z=s.pace||60;if(b>=0&&b<i[s.imp][2]*z)strip(s.imp,Math.floor(b/z),...(s.at||[TX+3,TY]))}
if(i.impact2&&i.shots){const b=t-i.shots[1].hit;if(b>=0&&b<i.impact2[2]*65)strip('impact2',Math.floor(b/65),TX+3,24)}
i.ph.forEach((e,n)=>e.classList.toggle('on',n===(t>=i.launch&&t<i.hit+350?2:t>=i.block&&t<i.launch?1:t<i.block&&t>0?0:-1)))}
requestAnimationFrame(function tick(n){if(run&&last)clock+=(n-last)*speed;last=n;for(const i of I){const t=frozen!==null?+frozen:clock%(i.total+REST);scene(i.g[0],i,t,swap);scene(i.g[1],i,t,!swap)}requestAnimationFrame(tick)});
$('#pl').onclick=e=>{run=!run;e.target.textContent=run?'Pause':'Play'};$('#sl').onclick=e=>{speed=speed===1?.5:1;e.target.setAttribute('aria-pressed',speed!==1)};$('#bg').onclick=()=>document.body.classList.toggle('dark');$('#sw').onclick=()=>swap=!swap;
if(new URLSearchParams(location.search).has('dark'))document.body.classList.add('dark');
$('#cp').onclick=async()=>{const t='__FAM__ attack picks, round __RND__\\n'+I.map(i=>`- ${i.id} (${i.name}): ${(S[i.id].v||'unmarked').toUpperCase()}${S[i.id].n?' | '+S[i.id].n:''}`).join('\\n');try{await navigator.clipboard.writeText(t);st.textContent='Copied'}catch{prompt('Copy this text',t)}}</script></html>'''
out = os.path.join(A, f'{fam}-moves-{rnd}.html')
for k, v in (('__DATA__', json.dumps(I)), ('__FOE__', foe), ('__FAM__', FAM), ('__RND__', rnd)): page = page.replace(k, v)
open(out, 'w').write(page); print(out, len(page) // 1024, 'KB')
