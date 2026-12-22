# Builds art-candidates/idle.html (gitignored): a local page for reviewing all 18 sprites and their idle loops.
# Run after draw.py: python3 tools/art/review_page.py
import base64, json, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(ROOT, 'assets', 'sprites')
os.chdir(OUT)
uri = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
ROLES = ['Caffeinated', 'Focus', 'Debug', 'Refactor', 'Ship', 'Research']
TYPES = dict(clawd=['barista', 'headphones', 'detective', 'hardhat', 'rocket', 'scholar'], codex=['nightshift', 'gamer', 'tracer', 'janitor', 'courier', 'scientist'],
             spark=['matcha', 'boombox', 'probe', 'gardener', 'pilot', 'astronomer'])
LABEL = dict(hardhat='Hard-hat', nightshift='Night-shift')
D = {f: json.load(open(f'{f}/idle.json')) for f in TYPES}
I = [dict(id=k, name=f'{LABEL.get(k, k.title())} {f.title()}', sub=r, ms=D[f][k], src=uri(f'{f}/{k}.idle.png')) for f, ks in TYPES.items() for k, r in zip(ks, ROLES)]
page = '''<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Battle Agents sprites</title><style>
:root{--ink:#20263f;--bg:#f6f4e6;--p:#fffef4}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif;padding:24px max(4vw,16px) 140px}
h1,h2{font-family:ui-monospace,Menlo,monospace;line-height:1.1}h2{margin:0;font-size:20px}small{color:#545c74;font-size:14px}
.c{background:var(--p);border:3px solid var(--ink);border-radius:6px;padding:14px;margin:0 0 18px;}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:14px;margin:10px 0}
figure{margin:0;border:3px solid transparent;border-radius:6px}figure.on{border-color:#2f9e5a}figcaption{font-weight:600;padding:4px 6px}
.s{display:flex;align-items:flex-end;justify-content:center;background:#cfe6b8;border-radius:3px;padding:10px;gap:8px;height:290px}.dark .s{background:#20263f}canvas{image-rendering:pixelated;flex:none}
.r{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}button{font:600 15px system-ui;padding:7px 14px;border:2px solid var(--ink);border-radius:4px;background:#fff;color:var(--ink);cursor:pointer}button[aria-pressed=true]{background:#2f9e5a;color:#fff}
textarea{width:100%;font:15px system-ui;padding:6px;border:1px solid #8a90a5;border-radius:4px;min-height:38px;background:#fff;color:var(--ink)}
.bar{position:fixed;inset:auto 0 0;background:var(--p);border-top:3px solid var(--ink);padding:12px max(4vw,16px);display:flex;gap:12px;align-items:center;flex-wrap:wrap}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:18px}.c.keep{border-color:#2f9e5a}.c.redo{border-color:#d9432b}</style>
<h1>Battle Agents sprites</h1><p>Large view on the left, in-game size on the right. Mark each one, then copy your picks and paste them into Claude Code.</p><main></main>
<div class=bar><button id=cp>Copy my picks</button><button id=pl>Pause</button><button id=bg>Toggle dark background</button><span id=st role=status></span></div>
<script>const I=__DATA__,K='ba-sprites-v1',B={keep:'Keep',redo:'Redo'};let S={},run=true,clock=0,last=0;try{S=JSON.parse(localStorage.getItem(K))||{}}catch{}
const M=document.querySelector('main'),st=document.getElementById('st'),save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch{}st.textContent=I.filter(i=>S[i.id].v).length+' of '+I.length+' marked'};
for(const i of I)S[i.id]??={v:'',n:''};
for(const i of I){const s=S[i.id],c=document.createElement('article');M.append(c);
c.innerHTML=`<h2>${i.name}</h2><small>${i.sub}</small><div class=s style="margin-top:10px"><canvas width=40 height=40 style="width:240px;height:240px" role=img aria-label="${i.name}, animated"></canvas><canvas width=40 height=40 style="width:80px;height:80px" aria-hidden=true></canvas></div><div class=r>${Object.keys(B).map(k=>`<button data-k=${k}>${B[k]}</button>`).join('')}</div><textarea aria-label="Notes on ${i.name}" placeholder="Notes (optional)"></textarea>`;
i.cv=[...c.querySelectorAll('canvas')].map(x=>x.getContext('2d'));i.total=i.ms.reduce((a,b)=>a+b);i.f=-1;i.im=new Image;i.im.src=i.src;
const t=c.querySelector('textarea'),p=()=>{c.className='c '+s.v;c.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===s.v))};t.value=s.n;p();
c.querySelectorAll('button').forEach(b=>b.onclick=()=>{s.v=s.v===b.dataset.k?'':b.dataset.k;p();save()});t.oninput=()=>{s.n=t.value;save()}}save();
const draw=()=>{for(const i of I){let t=clock%i.total,f=0;while(t>=i.ms[f])t-=i.ms[f++];if(f!==i.f&&i.im.complete&&i.im.naturalWidth){i.f=f;for(const g of i.cv){g.clearRect(0,0,40,40);g.drawImage(i.im,f*40,0,40,40,0,0,40,40)}}}};
requestAnimationFrame(function tick(n){if(run&&last)clock+=n-last;last=n;draw();requestAnimationFrame(tick)});
document.getElementById('pl').onclick=e=>{run=!run;e.target.textContent=run?'Pause':'Play'};
document.getElementById('bg').onclick=()=>document.body.classList.toggle('dark');
document.getElementById('cp').onclick=async()=>{const t='Sprite picks\\n'+I.map(i=>`- ${i.id}: ${(S[i.id].v||'unmarked').toUpperCase()}${S[i.id].n?' | '+S[i.id].n:''}`).join('\\n');try{await navigator.clipboard.writeText(t);st.textContent='Copied'}catch{prompt('Copy this text',t)}}</script></html>'''
os.makedirs(os.path.join(ROOT, 'art-candidates'), exist_ok=True)
open(os.path.join(ROOT, 'art-candidates', 'idle.html'), 'w').write(page.replace('__DATA__', json.dumps(I)))
