// A fixed seed keeps every player's view of the valley the same.
export function draw(canvas) {
  canvas.width = 400
  canvas.height = 150
  canvas.style.imageRendering = 'pixelated'
  const g = canvas.getContext('2d')
  let seed = 3417
  function rand(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor(seed / 4294967296 * n)
  }
  function box(x,y,w,h,c) {
    g.fillStyle = '#' + c
    g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
  }
  function oval(x,y,a,b,c) {
    for(let j=-b;j<=b;j++) {
      const r = Math.round(a*Math.sqrt(1-(j/(b+.3))**2))
      box(x-r,y+j,2*r+1,1,c)
    }
  }
  // Scanline polygons keep every edge on the pixel grid.
  function poly(c,...points) {
    for(let y=0;y<150;y++) {
      const cuts=[]
      for(let i=0,j=points.length-2;i<points.length;j=i,i+=2) {
        const a=points[i+1], b=points[j+1]
        if((a>y)!=(b>y)) cuts.push(Math.round(points[i]+(points[j]-points[i])*(y-a)/(b-a)))
      }
      cuts.sort((a,b)=>a-b)
      for(let i=0;i<cuts.length;i+=2) box(cuts[i],y,cuts[i+1]-cuts[i],1,c)
    }
  }

  box(0,0,400,150,'52b9f1')
  box(0,15,400,65,'6bcefa')
  box(0,30,400,50,'93e3fb')
  box(0,48,400,40,'c3f4fa')
  function cloud(x,y,s) {
    const puffs = [[-30,-3,9],[-21,-7,11],[-12,-8,8],[1,-11,15],[14,-8,10],[24,-4,7],[33,-2,4]]
    for (const [off,col] of [[3,'aae5fa'],[0,'fffde6']]) {
      for(const [dx,dy,r] of puffs) {
        const a=Math.round(r*s)
        oval(x+dx*s,y+dy*s+off,a+2,a,col)
      }
      box(x-39*s,y+off,76*s,2,col)
    }
    box(x-46*s,y+1,22*s,1,'fffde6')
    box(x+19*s,y+5,14*s,1,'e7fdff')
  }
  cloud(41,30,1.45)
  cloud(110,20,.55)
  cloud(254,16,.47)
  cloud(328,36,1.48)
  cloud(383,26,.85)
  cloud(211,43,.67)
  for(let i=0;i<18;i++) box(rand(400),18+rand(28),4+rand(16),1,'d3f6ff')

  // Snow and sharply lit ridges.
  function peak(x,y,w,shade,light) {
    const X=t=>Math.round(x+t*w), Y=t=>Math.round(y+t*w*.86)
    poly(shade,X(-1),Y(1),X(-.5),Y(.48),X(-.36),Y(.43),x,y,X(.09),Y(.03),X(.25),Y(.29),X(.41),Y(.36),X(1),Y(1))
    poly(light,X(-1),Y(1),X(-.5),Y(.48),X(-.36),Y(.43),x,y,X(-.1),Y(.3),X(.04),Y(.22),X(-.21),Y(.61),X(-.18),Y(.48),X(-.37),Y(.62),X(-.28),Y(.45))
    poly('c4f0fc',X(-.3),Y(.36),x,y,X(.09),Y(.03),X(.25),Y(.29),X(.34),Y(.34),X(.13),Y(.23),X(.12),Y(.32),X(-.01),Y(.18),X(-.14),Y(.33),X(-.13),Y(.24))
    poly('fffde7',X(-.3),Y(.36),x,y,X(.06),Y(.02),X(-.06),Y(.19),X(-.04),Y(.11))
  }
  peak(206,34,57,'78b4dc','98d4ef')
  peak(161,13,79,'619ed7','86c9ec')
  peak(245,22,70,'5697cf','7ebfe9')
  peak(90,29,69,'4a8ace','6eb4e0')
  peak(314,24,73,'4788be','6db0df')

  for(let x=0;x<400;x++) {
    const top=Math.round(47+7*Math.sin(x*.051)+4*Math.cos(x*.13)+rand(3))
    box(x,top,1,90-top,'468ac1')
    box(x,top+6+rand(4),1,82-top,'4186a7')
  }
  function pine(x,y,h,lit,dark) {
    for(let j=0;j<h;j++) {
      const r=Math.floor(j*.19+(j%5)*.45)
      box(x-r,y-h+j,r+1,1,lit)
      box(x+1,y-h+j,r,1,dark)
    }
  }
  for(let x=0;x<400;x+=2) pine(x,67,7+rand(10)+Math.round(Math.sin(x*.067)*5),'509ead','347ca0')

  // Twin cataracts on the distant cliff.
  box(168,60,68,32,'416fa0')
  for(let x=168;x<236;x+=3) {
    box(x,61,3,20+rand(9),['4885a7','518fa9','37668d'][rand(3)])
    box(x,58+rand(3),4,4,'59bba3')
  }
  for(const [x,w] of [[190,15],[208,4]]) {
    box(x,59,w,26,'91e7fb')
    box(x,59,w,2,'f2fff5')
    for(let i=0;i<w;i++) {
      box(x+i,61,1,rand(18),'c7fbff')
      box(x+i,67+rand(10),1,rand(8),'65c6ef')
    }
  }
  for(let x=0;x<400;x+=3) {
    const d=Math.abs(x-200)
    if(d<15) continue
    pine(x,88,Math.floor(5+rand(10)+d*.19),'327e88','276383')
    pine(x,90,Math.floor(4+rand(8)+d*.11),'56b382','308785')
  }
  box(0,86,400,64,'83ce58')
  box(0,96,400,54,'ace45d')
  box(0,113,400,37,'bde765')
  for(let y=84;y<=112;y++) {
    const t=y-84
    const x=199+Math.sin(t*.29)*10
    const w=19+t*.52
    box(x-w-3,y,2*w+6,1,'58af70')
    box(x-w,y,2*w,1,'4dbbe4')
    box(x-w+rand(w),y,rand(w),1,'91ecf7')
    box(x+rand(w-5),y,5,1,'d8ffff')
  }
  for(let i=0;i<20;i++) oval(185+rand(29),83+rand(3),3+rand(3),1+rand(3),'d8ffff')
  oval(188,114,62,6,'bde765')
  oval(160,109,29,5,'ace45d')
  for(let i=0;i<420;i++) {
    const x=rand(400), y=90+rand(60)
    if (y<115 && Math.abs(x-200)<38) continue
    box(x,y,2+rand(9),1,['89cc53','d9f57a','9fd852'][rand(3)])
  }

  function crown(x,y,r) {
    oval(x,y,r,r,'175565')
    oval(x-1,y-2,r-1,r-1,'237967')
    for(let j=0;j<14;j++) {
      const dx=rand(r*2)-r
      const dy=Math.floor(Math.sqrt(r*r-dx*dx)*.73)
      oval(x+dx,y-dy,3+rand(4),3+rand(4),'379453')
      oval(x+dx,y-dy-3,3+rand(3),2+rand(3),'66b947')
      if(rand(3)) box(x+dx-1,y-dy-6,4,2,'a3da52')
    }
  }
  for(const side of [-1,1]) {
    const X=x=>side===1?x:399-x
    for(let x=7;x<174;x+=9) {
      const r= Math.floor(6+(175-x)/16)
      crown(X(x),89+rand(4),r)
    }
    for(let x=0;x<86;x+=15) {
      box(X(x)-5,53,10,44,'553f50')
      box(X(x),62,3,33,'966048')
      crown(X(x),38+Math.floor(x*.43)+rand(8),19)
    }
    for(let x=0;x<58;x+=10) crown(X(x),99+rand(4),12)
  }

  function flower(x,y,c) {
    box(x,y,1,5,'439e51')
    box(x-2,y+2,2,1,'439e51')
    box(x-1,y-2,3,5,c)
    box(x-2,y-1,5,3,c)
    box(x,y,1,1,'ffb12c')
  }
  for(let i=0;i<150;i++) {
    const x=rand(400), y=95+rand(55)
    if(y<117 && Math.abs(x-200)<42) continue
    box(x-1,y,4,1,'70b84b')
    box(x,y-1,1,1,'70b84b')
    box(x+2,y-2,1,2,'70b84b')
    if(i%4===0) flower(x,y-3,['fffced','ff8270','fff673'][rand(3)])
  }
  function platform(x) {
    oval(x,130,64,13,'7dc44f')
    oval(x,128,61,12,'446047')
    oval(x,127,60,11,'935d42')
    for(let i=-54;i<55;i+=6) {
      const y=Math.floor(127+10*Math.sqrt(1-(i/57)**2))
      box(x+i-2,y-6,5,5,'c48349')
      box(x+i-2,y-3,3,2,'e6a957')
    }
    oval(x,123,61,13,'417934')
    oval(x,122,60,12,'75b334')
    for(let i=-53;i<=53;i+=3) {
      const y=120+Math.floor(12*Math.sqrt(1-(i/55)**2))
      box(x+i,y-1,3,2+rand(4),'75b334')
    }
    oval(x,120,60,12,'ecf783')
    oval(x,119,57,11,'bfdc4a')
    oval(x,120,51,9,'f2d773')
    oval(x,121,49,8,'ffe595')
    for(let i=0;i<34;i++) box(x+rand(77)-40,117+rand(9),1+rand(4),1,i%2?'edcb71':'fff2aa')
    oval(x,121,24,4,'d8b965')
  }
  platform(92)
  platform(308)
  for(let x=0;x<400;x+=7) {
    const d=Math.min(x,400-x)
    if (d>52 && d<168) continue
    crown(x,Math.min(161,134+Math.floor(d*.54))+rand(5),11)
    if(rand(2)) flower(x,Math.min(148,120+Math.floor(d*.54))+rand(3),'fff9d2')
  }
}
