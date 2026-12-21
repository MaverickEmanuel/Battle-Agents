// Living Pixel Valley ambient engine & combat VFX on the 400x150 integer pixel grid.

const W = 400
const H = 150
const INK = '#1c1732'

const PLATFORMS = [
  { x: 92, y: 120, bodyY: 86 },
  { x: 308, y: 120, bodyY: 86 }
]

// Exact elemental ramps matched to sprites.js (dark -> highlight)
const PALETTES = {
  fire:   ['#802845', '#cf3835', '#f96526', '#ff9d33', '#ffe466', '#fff5cd'],
  water:  ['#23438b', '#1868bd', '#21a7e2', '#57d9ee', '#aff8ff', '#fffacd'],
  leaf:   ['#195351', '#218664', '#58ba52', '#9fdf50', '#e7f984', '#fffbc8'],
  volt:   ['#763555', '#bf5f25', '#f3a526', '#ffdb32', '#fff58c', '#fffbd9'],
  spirit: ['#39246f', '#5b39a9', '#9060df', '#ba89ff', '#efb1ff', '#52ffdf'],
  earth:  ['#452f45', '#725160', '#a77155', '#d59762', '#f1bb75', '#ffe2a3'],
  ice:    ['#314377', '#4a79b7', '#76bde9', '#ade9ff', '#e5faff', '#ffffff'],
  rose:   ['#802457', '#b63663', '#ed5079', '#ff8c98', '#ffd3a2', '#fff3c5']
}

const CELEBRATION_COLORS = [
  '#ffda53', '#fff58c', '#ff6473', '#57d9ee', '#9fdf50', '#efb1ff', '#ff9d33', '#ffffff'
]

// Crisp 5px-tall integer pixel bitmap font for combat popups.
const FONT = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '011', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '010', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  'A': ['010', '101', '111', '101', '101'],
  'B': ['110', '101', '110', '101', '110'],
  'C': ['011', '100', '100', '100', '011'],
  'D': ['110', '101', '101', '101', '110'],
  'E': ['111', '100', '110', '100', '111'],
  'F': ['111', '100', '110', '100', '100'],
  'G': ['011', '100', '101', '101', '011'],
  'H': ['101', '101', '111', '101', '101'],
  'I': ['111', '010', '010', '010', '111'],
  'J': ['001', '001', '001', '101', '010'],
  'K': ['101', '101', '110', '101', '101'],
  'L': ['100', '100', '100', '100', '111'],
  'M': ['10001', '11011', '10101', '10001', '10001'],
  'N': ['1001', '1101', '1011', '1001', '1001'],
  'O': ['010', '101', '101', '101', '010'],
  'P': ['110', '101', '110', '100', '100'],
  'Q': ['010', '101', '101', '111', '011'],
  'R': ['110', '101', '110', '101', '101'],
  'S': ['011', '100', '010', '001', '110'],
  'T': ['111', '010', '010', '010', '010'],
  'U': ['101', '101', '101', '101', '111'],
  'V': ['101', '101', '101', '101', '010'],
  'W': ['10001', '10001', '10101', '11011', '10001'],
  'X': ['101', '101', '010', '101', '101'],
  'Y': ['101', '101', '010', '010', '010'],
  'Z': ['111', '001', '010', '100', '111'],
  '-': ['000', '000', '111', '000', '000'],
  '+': ['000', '010', '111', '010', '000'],
  '!': ['1', '1', '1', '0', '1'],
  '.': ['0', '0', '0', '0', '1'],
  ' ': ['00', '00', '00', '00', '00']
}

function getPalette(type) {
  const key = String(type || 'fire').toLowerCase()
  return PALETTES[key] || PALETTES.fire
}

function normType(type) {
  if (!type) return null
  const key = String(type).toLowerCase()
  return PALETTES[key] ? key : null
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

function randRange(a, b) {
  return a + Math.random() * (b - a)
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function riverCenterX(y) {
  return 199 + Math.sin((y - 84) * 0.29) * 10
}

function buildJaggedBolt(x0, y0, x1, y1, segments, jitter) {
  const pts = [{ x: Math.round(x0), y: Math.round(y0) }]
  const dx = x1 - x0
  const dy = y1 - y0
  const len = Math.hypot(dx, dy) || 1
  const nx = -dy / len
  const ny = dx / len
  for (let i = 1; i < segments; i++) {
    const t = i / segments
    const taper = Math.sin(t * Math.PI)
    const offset = (Math.random() * 2 - 1) * jitter * (0.35 + 0.65 * taper)
    pts.push({
      x: Math.round(x0 + dx * t + nx * offset),
      y: Math.round(y0 + dy * t + ny * offset)
    })
  }
  pts.push({ x: Math.round(x1), y: Math.round(y1) })
  return pts
}

function measureTextWidth(text, scale) {
  let w = 0
  for (let i = 0; i < text.length; i++) {
    const glyph = FONT[text[i]] || FONT[' ']
    w += glyph[0].length * scale
    if (i < text.length - 1) w += scale
  }
  return w
}

export function createVfx(sceneEl) {
  if (!sceneEl) {
    return {
      setMatchup() {},
      playAttack() {},
      playVictory() {},
      playUnlock() {},
      destroy() {}
    }
  }

  const canvas = document.createElement('canvas')
  canvas.className = 'vfx'
  canvas.width = W
  canvas.height = H
  canvas.style.cssText =
    'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated;z-index:3'
  // Composite the valley behind the sprites. Projectiles stay above them.
  const valley = document.createElement('canvas')
  valley.width = W
  valley.height = H
  valley.className = 'valley-motion'
  valley.setAttribute('aria-hidden', 'true')
  sceneEl.insertBefore(valley, sceneEl.querySelector('#stage'))
  const scenery = valley.getContext('2d')
  scenery.globalCompositeOperation = 'copy'
  sceneEl.appendChild(canvas)

  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false

  // Respect prefers-reduced-motion dynamically
  const motionQuery =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null
  let reducedMotion = !!(motionQuery && motionQuery.matches)
  const onMotionChange = (e) => {
    reducedMotion = !!e.matches
    if (reducedMotion) {
      shake.time = 0
      sceneEl.style.transform = ''
    }
  }
  if (motionQuery) {
    if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionChange)
    else if (motionQuery.addListener) motionQuery.addListener(onMotionChange)
  }

  // --- Integer Pixel Drawing Primitives ---
  function setAlpha(a) {
    ctx.globalAlpha = a >= 1 ? 1 : a <= 0 ? 0 : a
  }

  function rect(x, y, w, h, color, a = 1) {
    if (a <= 0.01) return
    setAlpha(a)
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }

  function px(x, y, color, a = 1) {
    if (a <= 0.01) return
    setAlpha(a)
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1)
  }

  function oval(cx, cy, rx, ry, color, a = 1) {
    if (a <= 0.01 || rx < 0 || ry < 0) return
    setAlpha(a)
    ctx.fillStyle = color
    const ix = Math.round(cx)
    const iy = Math.round(cy)
    const irx = Math.round(rx)
    const iry = Math.round(ry)
    for (let j = -iry; j <= iry; j++) {
      const r = Math.round(irx * Math.sqrt(Math.max(0, 1 - (j / (iry + 0.35)) ** 2)))
      ctx.fillRect(ix - r, iy + j, r * 2 + 1, 1)
    }
  }

  function ring(cx, cy, rx, ry, color, a = 1) {
    if (a <= 0.01 || rx <= 0 || ry <= 0) return
    setAlpha(a)
    ctx.fillStyle = color
    const ix = Math.round(cx)
    const iy = Math.round(cy)
    const steps = Math.max(16, Math.round(Math.max(rx, ry) * 6))
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * Math.PI * 2
      const x = ix + Math.round(Math.cos(ang) * rx)
      const y = iy + Math.round(Math.sin(ang) * ry)
      ctx.fillRect(x, y, 1, 1)
    }
  }

  function line(x0, y0, x1, y1, color, thickness = 1, a = 1) {
    if (a <= 0.01) return
    setAlpha(a)
    ctx.fillStyle = color
    let ix0 = Math.round(x0)
    let iy0 = Math.round(y0)
    const ix1 = Math.round(x1)
    const iy1 = Math.round(y1)
    const dx = Math.abs(ix1 - ix0)
    const dy = Math.abs(iy1 - iy0)
    const sx = ix0 < ix1 ? 1 : -1
    const sy = iy0 < iy1 ? 1 : -1
    let err = dx - dy
    const half = Math.floor(thickness / 2)
    while (true) {
      ctx.fillRect(ix0 - half, iy0 - half, thickness, thickness)
      if (ix0 === ix1 && iy0 === iy1) break
      const e2 = err * 2
      if (e2 > -dy) {
        err -= dy
        ix0 += sx
      }
      if (e2 < dx) {
        err += dx
        iy0 += sy
      }
    }
  }

  function star4(cx, cy, r, color, a = 1, coreColor = '#ffffff') {
    if (a <= 0.01) return
    const ix = Math.round(cx)
    const iy = Math.round(cy)
    const ir = Math.max(1, Math.round(r))
    rect(ix - ir, iy, ir * 2 + 1, 1, color, a)
    rect(ix, iy - ir, 1, ir * 2 + 1, color, a)
    px(ix, iy, coreColor, a)
  }

  function drawPixelText(text, cx, cy, color, scale = 1, a = 1, topHighlight = null) {
    if (a <= 0.02 || !text) return
    const str = String(text).toUpperCase()
    const totalW = measureTextWidth(str, scale)
    const startX = Math.round(clamp(cx - totalW / 2, 4, W - totalW - 4))
    const startY = Math.round(clamp(cy, 8, H - 5 * scale - 4))

    // Pass 1: crisp 1px dark ink outline + subtle bottom shadow
    setAlpha(a)
    ctx.fillStyle = INK
    let cursorX = startX
    for (let i = 0; i < str.length; i++) {
      const glyph = FONT[str[i]] || FONT[' ']
      for (let r = 0; r < glyph.length; r++) {
        const row = glyph[r]
        for (let c = 0; c < row.length; c++) {
          if (row[c] !== '1') continue
          const gx = cursorX + c * scale
          const gy = startY + r * scale
          ctx.fillRect(gx - 1, gy, scale + 2, scale)
          ctx.fillRect(gx, gy - 1, scale, scale + 2)
          ctx.fillRect(gx, gy + scale, scale, 1)
        }
      }
      cursorX += (glyph[0].length + 1) * scale
    }

    // Pass 2: crisp foreground pixels
    cursorX = startX
    for (let i = 0; i < str.length; i++) {
      const glyph = FONT[str[i]] || FONT[' ']
      for (let r = 0; r < glyph.length; r++) {
        const row = glyph[r]
        for (let c = 0; c < row.length; c++) {
          if (row[c] !== '1') continue
          const gx = cursorX + c * scale
          const gy = startY + r * scale
          ctx.fillStyle = topHighlight && r === 0 ? topHighlight : color
          ctx.fillRect(gx, gy, scale, scale)
        }
      }
      cursorX += (glyph[0].length + 1) * scale
    }
  }

  // --- Ambient Living Pixel Valley State ---
  const waterfallStreaks = []
  for (let i = 0; i < 24; i++) {
    const isSecondary = i >= 19
    waterfallStreaks.push({
      x: isSecondary ? 208 + (i % 4) : 190 + Math.floor((i * 15) / 19),
      y: 60 + ((i * 7.3) % 24),
      len: 3 + (i % 5),
      speed: 20 + (i % 6) * 4.5,
      color: i % 3 === 0 ? '#f2fff5' : i % 3 === 1 ? '#d8ffff' : '#65c6ef',
      secondary: isSecondary
    })
  }

  const mistPuffs = []
  for (let i = 0; i < 14; i++) {
    mistPuffs.push({
      x: 186 + (i * 2.15),
      y: 83 + (i % 4),
      phase: (i / 14) * Math.PI * 2,
      speed: 1.5 + (i % 4) * 0.35,
      rx: 1 + (i % 3),
      color: i % 2 === 0 ? '#f2fff5' : '#d8ffff'
    })
  }

  const riverGlints = []
  for (let i = 0; i < 18; i++) {
    const y = 87 + Math.floor((i * 23) / 18)
    const cx = riverCenterX(y)
    const spread = y > 105 ? 12 : 16
    const offset = (((i * 37) % 100) / 100 - 0.5) * 2 * spread
    riverGlints.push({
      x: clamp(cx + offset, 180, 218),
      y,
      w: 2 + (i % 4),
      phase: (i * 1.17) % (Math.PI * 2),
      speed: 1.4 + (i % 5) * 0.32,
      color: i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#d8ffff' : '#91ecf7'
    })
  }

  const ambientMotes = []
  for (let i = 0; i < 20; i++) {
    const kind = i % 3 // 0: warm pollen, 1: blossom petal, 2: sunlit firefly
    ambientMotes.push({
      x: (i * 21.7 + 13) % W,
      y: 26 + ((i * 19.3) % 104),
      vx: kind === 1 ? 6 + (i % 4) * 2 : 2.5 + (i % 3) * 1.5,
      vy: kind === 1 ? 2.5 + (i % 3) : -1.2 + (i % 3) * 0.9,
      phase: i * 0.9,
      kind,
      color:
        kind === 0
          ? i % 2 === 0 ? '#fff9d2' : '#ffe595'
          : kind === 1
            ? i % 2 === 0 ? '#ffd3c5' : '#fffced'
            : '#e7f984'
    })
  }

  const matchupTypes = [null, null]
  const auraSparks = [[], []]

  function seedAuraSide(side) {
    auraSparks[side].length = 0
    const type = matchupTypes[side]
    if (!type) return
    const plat = PLATFORMS[side]
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2
      auraSparks[side].push({
        angle: ang,
        x: plat.x + Math.cos(ang) * randRange(18, 42),
        y: plat.y + Math.sin(ang) * 5 - randRange(0, 18),
        vy: -randRange(7, 15),
        life: randRange(0, 1.4),
        maxLife: randRange(1.1, 1.9),
        size: i % 3 === 0 ? 2 : 1,
        shade: 3 + (i % 3)
      })
    }
  }

  // --- Active VFX Pools ---
  const particles = []
  const effects = []
  const popups = []
  const MAX_PARTICLES = 320

  const shake = { time: 0, duration: 0, mag: 0 }

  function triggerShake(mag, duration) {
    if (reducedMotion) return
    if (mag >= shake.mag || shake.time <= 0) {
      shake.mag = mag
      shake.duration = duration
      shake.time = duration
    }
  }

  function addParticle(p) {
    if (particles.length >= MAX_PARTICLES) particles.shift()
    particles.push(p)
  }

  function spawnPopup(text, x, y, color, scale = 1, delay = 0, topHighlight = null) {
    popups.push({
      text,
      x,
      y,
      color,
      scale,
      topHighlight,
      delay,
      age: 0,
      duration: 1.05
    })
  }

  // --- Impact Burst Generators per Element ---
  function spawnImpactBurst(type, x, y, heavy, dir) {
    const pal = getPalette(type)
    const mult = heavy ? 1.5 : 1

    // Core hit flash ring
    effects.push({
      kind: 'ring',
      x,
      y,
      r0: 3,
      r1: heavy ? 32 : 21,
      ryRatio: 0.85,
      color: pal[4],
      coreColor: pal[5],
      age: 0,
      duration: heavy ? 0.34 : 0.24
    })

    if (type === 'fire') {
      const count = Math.round(22 * mult)
      for (let i = 0; i < count; i++) {
        const ang = randRange(0, Math.PI * 2)
        const spd = randRange(18, heavy ? 85 : 58)
        addParticle({
          x: x + randRange(-5, 5),
          y: y + randRange(-5, 5),
          vx: Math.cos(ang) * spd + dir * 12,
          vy: Math.sin(ang) * spd - randRange(12, 34),
          gravity: -18, // embers float up
          drag: 0.94,
          size: i % 3 === 0 ? 2 : 1,
          color: pal[2 + (i % 4)],
          age: 0,
          life: randRange(0.28, 0.65),
          shape: i % 5 === 0 ? 'star' : 'sq'
        })
      }
      effects.push({
        kind: 'flashBlob',
        x,
        y,
        rx: heavy ? 18 : 12,
        ry: heavy ? 16 : 11,
        c1: pal[2],
        c2: pal[4],
        c3: pal[5],
        age: 0,
        duration: 0.2
      })
    } else if (type === 'water') {
      const count = Math.round(24 * mult)
      for (let i = 0; i < count; i++) {
        const ang = randRange(-Math.PI * 0.95, -Math.PI * 0.05)
        const spd = randRange(28, heavy ? 95 : 68)
        addParticle({
          x: x + randRange(-6, 6),
          y: y + randRange(-4, 6),
          vx: Math.cos(ang) * spd + dir * 16,
          vy: Math.sin(ang) * spd - 12,
          gravity: 195,
          bounceY: 122,
          bounceDamp: 0.45,
          drag: 0.99,
          size: i % 3 === 0 ? 2 : 1,
          color: pal[2 + (i % 4)],
          age: 0,
          life: randRange(0.45, 0.85),
          shape: 'sq'
        })
      }
    } else if (type === 'leaf') {
      effects.push({
        kind: 'slash',
        x,
        y,
        size: heavy ? 24 : 16,
        double: heavy,
        c1: pal[2],
        c2: pal[4],
        c3: pal[5],
        age: 0,
        duration: 0.28
      })
      const count = Math.round(18 * mult)
      for (let i = 0; i < count; i++) {
        const ang = randRange(0, Math.PI * 2)
        const spd = randRange(16, heavy ? 68 : 48)
        addParticle({
          x: x + randRange(-8, 8),
          y: y + randRange(-8, 8),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 16,
          gravity: 34,
          drag: 0.93,
          flutter: randRange(5, 9),
          size: 2,
          color: pal[2 + (i % 3)],
          age: 0,
          life: randRange(0.45, 0.85),
          shape: 'petal'
        })
      }
    } else if (type === 'volt') {
      const count = Math.round(22 * mult)
      for (let i = 0; i < count; i++) {
        const ang = randRange(0, Math.PI * 2)
        const spd = randRange(30, heavy ? 110 : 75)
        addParticle({
          x: x + randRange(-6, 6),
          y: y + randRange(-10, 10),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          gravity: 0,
          drag: 0.88,
          size: i % 4 === 0 ? 2 : 1,
          color: i % 2 === 0 ? pal[3] : pal[5],
          age: 0,
          life: randRange(0.18, 0.42),
          shape: i % 3 === 0 ? 'star' : 'spark'
        })
      }
    } else if (type === 'spirit') {
      effects.push({
        kind: 'ring',
        x,
        y,
        r0: 4,
        r1: heavy ? 38 : 26,
        ryRatio: 0.95,
        color: pal[2],
        coreColor: pal[5],
        age: 0,
        duration: 0.42
      })
      if (heavy) {
        effects.push({
          kind: 'rift',
          x,
          y,
          h: 44,
          c1: pal[0],
          c2: pal[2],
          c3: pal[5],
          age: 0,
          duration: 0.48
        })
      }
      const count = Math.round(20 * mult)
      for (let i = 0; i < count; i++) {
        const ang = randRange(0, Math.PI * 2)
        const spd = randRange(15, 58)
        addParticle({
          x: x + randRange(-6, 6),
          y: y + randRange(-6, 6),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 14,
          gravity: -14,
          drag: 0.94,
          size: i % 3 === 0 ? 2 : 1,
          color: i % 3 === 0 ? pal[5] : pal[2 + (i % 3)],
          age: 0,
          life: randRange(0.35, 0.72),
          shape: i % 4 === 0 ? 'star' : 'sq'
        })
      }
    } else if (type === 'earth') {
      const count = Math.round(24 * mult)
      for (let i = 0; i < count; i++) {
        const ang = randRange(-Math.PI * 0.92, -Math.PI * 0.08)
        const spd = randRange(25, heavy ? 96 : 68)
        const isDust = i % 3 === 0
        addParticle({
          x: x + randRange(-14, 14),
          y: 118 + randRange(-10, 4),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - (isDust ? 5 : 18),
          gravity: isDust ? 18 : 220,
          bounceY: isDust ? null : 123,
          bounceDamp: 0.35,
          drag: isDust ? 0.92 : 0.99,
          size: isDust ? 3 : 2,
          color: isDust ? pal[4] : pal[1 + (i % 3)],
          age: 0,
          life: randRange(0.35, 0.78),
          shape: 'sq'
        })
      }
    } else if (type === 'ice') {
      effects.push({
        kind: 'frostBurst',
        x,
        y,
        r: heavy ? 24 : 16,
        c1: pal[2],
        c2: pal[3],
        c3: pal[5],
        age: 0,
        duration: 0.38
      })
      const count = Math.round(22 * mult)
      for (let i = 0; i < count; i++) {
        const ang = randRange(0, Math.PI * 2)
        const spd = randRange(20, heavy ? 86 : 58)
        addParticle({
          x: x + randRange(-6, 6),
          y: y + randRange(-6, 6),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          gravity: 22,
          drag: 0.93,
          size: i % 3 === 0 ? 2 : 1,
          color: pal[2 + (i % 4)],
          age: 0,
          life: randRange(0.32, 0.7),
          shape: i % 2 === 0 ? 'star' : 'sq'
        })
      }
    } else if (type === 'rose') {
      effects.push({
        kind: 'thornSlash',
        x,
        y,
        size: heavy ? 26 : 18,
        c1: pal[1],
        c2: pal[2],
        c3: pal[5],
        age: 0,
        duration: 0.34
      })
      const count = Math.round(26 * mult)
      for (let i = 0; i < count; i++) {
        const ang = randRange(0, Math.PI * 2)
        const spd = randRange(16, heavy ? 74 : 52)
        addParticle({
          x: x + randRange(-8, 8),
          y: y + randRange(-8, 8),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 14,
          gravity: 24,
          drag: 0.94,
          flutter: randRange(6, 11),
          size: 2,
          color: pal[2 + (i % 4)],
          age: 0,
          life: randRange(0.55, 1.05),
          shape: 'petal'
        })
      }
    }
  }

  function queueImpactPopups(targetX, targetY, { dmg, blocked, eff, crit }) {
    let stackY = targetY - 26
    const hasDmg = typeof dmg === 'number' && dmg > 0

    if (blocked) {
      spawnPopup('GUARDED!', targetX, stackY, '#ade9ff', hasDmg ? 1 : 2, 0)
      stackY -= hasDmg ? 10 : 14
    }
    if (eff === 'super') {
      spawnPopup('SUPER!', targetX, stackY, '#ffda53', 1, 0, '#ffffff')
      stackY -= 9
    } else if (eff === 'resist') {
      spawnPopup('RESIST', targetX, stackY, '#98d4ef', 1, 0)
      stackY -= 9
    }

    if (hasDmg || !blocked) {
      const val = typeof dmg === 'number' ? Math.max(0, Math.round(dmg)) : 0
      if (crit) {
        spawnPopup(`CRIT -${val}!`, targetX, targetY - 16, '#ffda53', 2, 0, '#fffef4')
      } else {
        const col = eff === 'super' ? '#ffe466' : eff === 'resist' ? '#c4f0fc' : '#fffef4'
        spawnPopup(`-${val}`, targetX, targetY - 16, col, 2, 0)
      }
    }
  }

  // --- Public API ---
  function setMatchup(leftType, rightType) {
    matchupTypes[0] = normType(leftType)
    matchupTypes[1] = normType(rightType)
    seedAuraSide(0)
    seedAuraSide(1)
  }

  function playAttack({
    side = 0,
    type = 'Fire',
    moveIndex = 0,
    dmg = 0,
    blocked = false,
    eff = 'normal',
    crit = false
  } = {}) {
    const atkSide = side === 1 ? 1 : 0
    const defSide = 1 - atkSide
    const atk = PLATFORMS[atkSide]
    const def = PLATFORMS[defSide]
    const dir = atkSide === 0 ? 1 : -1
    const elType = normType(type) || 'fire'
    const pal = getPalette(elType)
    const heavy = moveIndex === 1

    // Guard / Counter stance (moveIndex === 2)
    if (moveIndex === 2) {
      effects.push({
        kind: 'shieldDome',
        x: atk.x,
        y: atk.bodyY + 2,
        rx: 28,
        ry: 34,
        pal,
        parry: !!blocked,
        age: 0,
        duration: 0.78
      })

      if (blocked) {
        // Parry flash + rebounding sparks on defender (side)
        effects.push({
          kind: 'ring',
          x: atk.x + dir * 10,
          y: atk.bodyY,
          r0: 4,
          r1: 30,
          ryRatio: 1,
          color: '#ffda53',
          coreColor: '#ffffff',
          age: 0,
          duration: 0.28
        })
        for (let i = 0; i < 16; i++) {
          const ang = randRange(0, Math.PI * 2)
          const spd = randRange(30, 85)
          addParticle({
            x: atk.x + dir * 8,
            y: atk.bodyY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            gravity: 35,
            drag: 0.92,
            size: i % 3 === 0 ? 2 : 1,
            color: i % 2 === 0 ? '#ffda53' : '#ffffff',
            age: 0,
            life: randRange(0.22, 0.45),
            shape: i % 3 === 0 ? 'star' : 'sq'
          })
        }
        spawnPopup('GUARDED!', atk.x, atk.bodyY - 28, '#ffe466', 2, 0, '#ffffff')
      }

      // If move 2 also dealt counter damage, fire a crisp counter-bolt to opponent
      if (typeof dmg === 'number' && dmg > 0) {
        const travel = reducedMotion ? 0.08 : 0.22
        effects.push({
          kind: 'counterPulse',
          type: elType,
          x0: atk.x + dir * 16,
          y0: atk.bodyY,
          x1: def.x,
          y1: def.bodyY,
          dir,
          pal,
          age: 0,
          duration: travel,
          onImpact() {
            spawnImpactBurst(elType, def.x, def.bodyY, false, dir)
            queueImpactPopups(def.x, def.bodyY, { dmg, blocked: false, eff, crit })
            if (crit || eff === 'super') triggerShake(3, 0.18)
          }
        })
      }
      return
    }

    // Offensive attacks (moveIndex 0 = light, 1 = heavy)
    const sx = atk.x + dir * 16
    const sy = atk.bodyY - 2
    const tx = def.x
    const ty = def.bodyY
    const travel = reducedMotion ? 0.08 : heavy ? 0.34 : 0.26

    const onImpact = () => {
      spawnImpactBurst(elType, tx, ty, heavy, dir)
      queueImpactPopups(tx, ty, { dmg, blocked, eff, crit })

      if (blocked) {
        // Brief impact guard shimmer on target when target blocked this incoming strike
        effects.push({
          kind: 'ring',
          x: tx - dir * 10,
          y: ty,
          r0: 4,
          r1: 22,
          ryRatio: 1.15,
          color: '#ade9ff',
          coreColor: '#ffffff',
          age: 0,
          duration: 0.22
        })
      }

      if (heavy || eff === 'super' || crit) {
        const mag = (heavy ? 3 : 2) + (crit ? 1 : 0) + (eff === 'super' ? 1 : 0)
        triggerShake(Math.min(5, mag), heavy ? 0.26 : 0.2)
      }
    }

    if (elType === 'volt') {
      const boltDur = reducedMotion ? 0.12 : heavy ? 0.36 : 0.28
      effects.push({
        kind: 'voltBolt',
        x0: sx,
        y0: sy,
        x1: tx,
        y1: ty,
        heavy,
        pal,
        boltA: buildJaggedBolt(sx, sy, tx, ty, 12, heavy ? 13 : 9),
        boltB: heavy ? buildJaggedBolt(tx + randRange(-8, 8), 2, tx, ty + 10, 10, 9) : null,
        flickerTimer: 0,
        impacted: false,
        impactAt: boltDur * 0.35,
        age: 0,
        duration: boltDur,
        onImpact
      })
    } else if (elType === 'earth') {
      const pillars = heavy ? 5 : 3
      effects.push({
        kind: 'earthPillars',
        x0: atk.x + dir * 32,
        x1: tx,
        yBase: 124,
        pillars,
        heavy,
        pal,
        impacted: false,
        age: 0,
        duration: reducedMotion ? 0.14 : heavy ? 0.44 : 0.34,
        onImpact
      })
    } else {
      effects.push({
        kind: 'projectile',
        type: elType,
        x0: sx,
        y0: sy,
        x1: tx,
        y1: ty,
        dir,
        heavy,
        pal,
        age: 0,
        duration: travel,
        trailTimer: 0,
        onImpact
      })
    }
  }

  function playVictory(winnerSide) {
    const targets =
      winnerSide === 2
        ? [PLATFORMS[0].x, 200, PLATFORMS[1].x]
        : [PLATFORMS[winnerSide === 1 ? 1 : 0].x]

    if (reducedMotion) {
      // Gentle static-friendly celebratory star burst without intense motion
      for (const cx of targets) {
        for (let i = 0; i < 14; i++) {
          const ang = (i / 14) * Math.PI * 2
          const r = randRange(12, 36)
          addParticle({
            x: cx + Math.cos(ang) * r,
            y: 52 + Math.sin(ang) * r * 0.7,
            vx: 0,
            vy: 6,
            gravity: 0,
            drag: 1,
            size: 2,
            color: pick(CELEBRATION_COLORS),
            age: 0,
            life: 1.3,
            shape: 'star'
          })
        }
      }
      return
    }

    const waves = winnerSide === 2 ? 6 : 5
    for (let i = 0; i < waves; i++) {
      const baseX = targets[i % targets.length]
      const launchX = clamp(baseX + randRange(-38, 38), 24, W - 24)
      const peakY = randRange(22, 54)
      effects.push({
        kind: 'fireworkRocket',
        x0: launchX,
        y0: 126,
        x1: launchX + randRange(-14, 14),
        y1: peakY,
        color: CELEBRATION_COLORS[i % CELEBRATION_COLORS.length],
        color2: CELEBRATION_COLORS[(i + 3) % CELEBRATION_COLORS.length],
        delay: i * 0.22,
        age: 0,
        duration: 0.38,
        trailTimer: 0
      })
    }

    // Immediate celebratory confetti shower over winner(s)
    for (const cx of targets) {
      for (let i = 0; i < 24; i++) {
        addParticle({
          x: clamp(cx + randRange(-48, 48), 10, W - 10),
          y: randRange(14, 48),
          vx: randRange(-18, 18),
          vy: randRange(-14, 10),
          gravity: 28,
          drag: 0.96,
          flutter: randRange(5, 10),
          size: 2,
          color: pick(CELEBRATION_COLORS),
          age: 0,
          life: randRange(1.4, 2.4),
          shape: 'petal'
        })
      }
    }
  }

  function playUnlock() {
    effects.push({
      kind: 'unlockStarburst',
      x: 200,
      y: 75,
      age: 0,
      duration: reducedMotion ? 0.85 : 1.15
    })

    const count = reducedMotion ? 20 : 48
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + randRange(-0.1, 0.1)
      const spd = reducedMotion ? randRange(10, 26) : randRange(36, 135)
      addParticle({
        x: 200 + randRange(-6, 6),
        y: 75 + randRange(-6, 6),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd * 0.72,
        gravity: reducedMotion ? 0 : 18,
        drag: 0.94,
        size: i % 3 === 0 ? 2 : 1,
        color: i % 4 === 0 ? '#ffffff' : i % 4 === 1 ? '#fff58c' : i % 4 === 2 ? '#ffda53' : '#57d9ee',
        age: 0,
        life: randRange(0.65, 1.35),
        shape: i % 2 === 0 ? 'star' : 'sq'
      })
    }
  }

  // --- Projectile & Effect Renderers ---
  function drawLeafSprite(cx, cy, frame, pal) {
    const ix = Math.round(cx)
    const iy = Math.round(cy)
    // 4 crisp discrete pixel orientations
    if (frame === 0) {
      rect(ix - 3, iy - 1, 7, 3, INK)
      rect(ix - 2, iy - 2, 5, 5, INK)
      rect(ix - 2, iy - 1, 5, 3, pal[2])
      rect(ix - 1, iy, 3, 1, pal[4])
      px(ix + 2, iy, pal[5])
    } else if (frame === 1) {
      rect(ix - 2, iy - 2, 5, 5, INK)
      rect(ix - 1, iy - 2, 3, 2, pal[2])
      rect(ix - 2, iy, 4, 2, pal[2])
      px(ix - 1, iy - 1, pal[4])
      px(ix, iy, pal[4])
      px(ix + 1, iy + 1, pal[5])
    } else if (frame === 2) {
      rect(ix - 1, iy - 3, 3, 7, INK)
      rect(ix - 2, iy - 2, 5, 5, INK)
      rect(ix - 1, iy - 2, 3, 5, pal[2])
      rect(ix, iy - 1, 1, 3, pal[4])
      px(ix, iy - 2, pal[5])
    } else {
      rect(ix - 2, iy - 2, 5, 5, INK)
      rect(ix - 1, iy, 3, 2, pal[2])
      rect(ix - 1, iy - 2, 3, 2, pal[2])
      px(ix + 1, iy - 1, pal[4])
      px(ix, iy, pal[4])
      px(ix - 1, iy + 1, pal[5])
    }
  }

  function drawIcicleSprite(cx, cy, dir, pal, big) {
    const ix = Math.round(cx)
    const iy = Math.round(cy)
    const len = big ? 11 : 8
    // Ink outline
    for (let i = 0; i < len; i++) {
      const h = i < 2 ? 1 : i < len - 2 ? 3 : 1
      rect(ix - dir * i - 1, iy - Math.floor(h / 2) - 1, 3, h + 2, INK)
    }
    // Ice body + highlight
    for (let i = 0; i < len; i++) {
      const h = i < 2 ? 1 : i < len - 2 ? 3 : 1
      const c = i < 2 ? pal[5] : i < 5 ? pal[3] : pal[2]
      rect(ix - dir * i, iy - Math.floor(h / 2), 1, h, c)
    }
    px(ix - dir * 2, iy - 1, '#ffffff')
    px(ix - dir * 3, iy - 1, pal[4])
  }

  function renderProjectile(ef, t, time) {
    const { type, x0, y0, x1, y1, dir, heavy, pal } = ef
    const x = lerp(x0, x1, t)
    const arc = type === 'fire' ? -Math.sin(t * Math.PI) * (heavy ? 18 : 11) : 0
    const y = lerp(y0, y1, t) + arc

    if (type === 'fire') {
      const r = heavy ? 8 : 6
      // Trailing flame tail
      for (let i = 1; i <= (heavy ? 5 : 3); i++) {
        const tx = x - dir * i * 4
        const ty = y + Math.sin(time * 32 + i) * 2
        const tr = Math.max(1, r - i)
        oval(tx, ty, tr + 1, Math.max(1, tr), INK)
        oval(tx, ty, tr, Math.max(1, tr - 1), i < 3 ? pal[2] : pal[1])
      }
      // Blazing core
      oval(x, y, r + 1, r, INK)
      oval(x, y, r, r - 1, pal[2])
      oval(x + dir, y - 1, r - 2, r - 2, pal[4])
      oval(x + dir * 2, y - 1, Math.max(1, r - 4), Math.max(1, r - 4), pal[5])
      if (heavy) {
        for (const s of [-1, 1]) {
          const ox = x - dir * 6 + Math.cos(time * 18 + s * Math.PI) * 5
          const oy = y + Math.sin(time * 18 + s * Math.PI) * 10
          oval(ox, oy, 3, 3, INK)
          oval(ox, oy, 2, 2, pal[3])
          px(ox, oy, pal[5])
        }
      }
    } else if (type === 'water') {
      const segs = heavy ? 12 : 9
      // Pressurized hydro stream / surging wave
      for (let i = segs; i >= 0; i--) {
        const st = clamp(t - i * 0.045, 0, 1)
        const sx = lerp(x0, x1, st)
        const waveY =
          lerp(y0, y1, st) +
          Math.sin(st * 14 - time * 24) * (heavy ? 5 : 3) +
          (heavy ? 6 * Math.sin(st * Math.PI) : 0)
        const rx = i === 0 ? (heavy ? 8 : 6) : Math.max(2, (heavy ? 7 : 5) - Math.floor(i * 0.45))
        const ry = i === 0 ? (heavy ? 7 : 5) : Math.max(1, rx - 1)
        oval(sx, waveY, rx + 1, ry + 1, INK)
        oval(sx, waveY, rx, ry, i % 2 === 0 ? pal[2] : pal[1])
        rect(sx - 1, waveY - ry + 1, rx, 1, pal[4])
      }
      // Bright foam crest at front
      oval(x + dir * 2, y - 2, heavy ? 4 : 3, heavy ? 3 : 2, pal[4])
      px(x + dir * 4, y - 3, '#ffffff')
      px(x + dir * 3, y - 1, '#ffffff')
    } else if (type === 'leaf') {
      const count = heavy ? 5 : 3
      const frame = Math.floor(time * 24) % 4
      for (let i = 0; i < count; i++) {
        const lt = clamp((t - i * 0.08) / (1 - (count - 1) * 0.06), 0, 1)
        if (lt <= 0) continue
        const lx = lerp(x0, x1, lt)
        const ly = lerp(y0, y1, lt) + Math.sin(lt * Math.PI * 2 + i * 1.4) * (heavy ? 13 : 8)
        drawLeafSprite(lx, ly, (frame + i) % 4, pal)
      }
    } else if (type === 'spirit') {
      const orbs = heavy ? 3 : 2
      for (let i = 0; i < orbs; i++) {
        const phase = i * ((Math.PI * 2) / orbs)
        const ox = x - i * dir * 6
        const oy = y + Math.sin(t * Math.PI * 3 + phase) * (heavy ? 14 : 9)
        // Ghostly trail
        for (let k = 1; k <= 4; k++) {
          const tx = ox - dir * k * 4
          const ty = oy + Math.cos(time * 16 + k + phase) * 2
          oval(tx, ty, Math.max(1, 4 - k), Math.max(1, 3 - k), pal[1], 0.65 - k * 0.12)
        }
        oval(ox, oy, 5, 5, INK)
        oval(ox, oy, 4, 4, pal[2])
        oval(ox, oy, 2, 2, pal[4])
        px(ox + dir, oy, pal[5])
      }
    } else if (type === 'ice') {
      const shards = heavy ? 5 : 3
      for (let i = 0; i < shards; i++) {
        const st = clamp(t * 1.15 - i * 0.07, 0, 1)
        if (st <= 0) continue
        const sx = lerp(x0, x1, st)
        const spreadY = (i - (shards - 1) / 2) * (heavy ? 7 : 6)
        const sy = lerp(y0, y1, st) + spreadY * (1 - st * 0.45)
        drawIcicleSprite(sx, sy, dir, pal, heavy && i === Math.floor(shards / 2))
      }
    } else if (type === 'rose') {
      const petals = heavy ? 14 : 9
      // Swirling rose energy core
      oval(x, y, heavy ? 8 : 5, heavy ? 5 : 3, pal[1], 0.65)
      oval(x, y, heavy ? 5 : 3, heavy ? 3 : 2, pal[3], 0.85)
      for (let i = 0; i < petals; i++) {
        const ang = time * 18 + (i / petals) * Math.PI * 2
        const dist = (heavy ? 13 : 9) * (0.4 + 0.6 * ((i % 3) / 2))
        const pxX = x + Math.cos(ang) * dist - dir * (i % 4) * 3
        const pxY = y + Math.sin(ang) * (dist * 0.72)
        rect(pxX - 1, pxY - 1, 3, 2, INK, 0.8)
        rect(pxX, pxY, 2, 1, pal[2 + (i % 4)])
      }
    }
  }

  function drawRockPillar(cx, yBase, h, w, pal) {
    if (h <= 1) return
    const ix = Math.round(cx)
    const iy = Math.round(yBase)
    const ih = Math.round(h)
    const hw = Math.max(2, Math.round(w / 2))
    for (let j = 0; j < ih; j++) {
      const frac = j / Math.max(1, ih)
      const rowHW = Math.max(1, Math.round(hw * (1 - frac * 0.68)))
      const y = iy - j
      // Dark outline
      rect(ix - rowHW - 1, y, rowHW * 2 + 3, 1, INK)
      // Lit left face + shaded right face
      rect(ix - rowHW, y, rowHW + 1, 1, pal[3])
      rect(ix + 1, y, rowHW, 1, pal[1])
      if (j % 4 === 1 && rowHW >= 2) px(ix - rowHW + 1, y, pal[5])
      if (j % 5 === 2 && rowHW >= 2) px(ix, y, pal[0])
    }
    // Cap ink + highlight
    rect(ix - 1, iy - ih, 3, 1, INK)
    px(ix, iy - ih + 1, pal[5])
  }

  function renderShieldDome(ef, time) {
    const t = ef.age / ef.duration
    const fade = t < 0.15 ? t / 0.15 : t > 0.7 ? (1 - t) / 0.3 : 1
    const { x, y, rx, ry, pal, parry } = ef
    const pulse = Math.sin(time * 22) * 0.12

    // Subtle translucent dome fill
    oval(x, y, rx - 1, ry - 1, pal[2], fade * (0.16 + pulse * 0.4))

    // Hexagonal / faceted pixel barrier outline
    const verts = 8
    const pts = []
    for (let i = 0; i < verts; i++) {
      const ang = (i / verts) * Math.PI * 2 + Math.PI / 8
      pts.push({
        x: Math.round(x + Math.cos(ang) * rx),
        y: Math.round(y + Math.sin(ang) * ry)
      })
    }
    for (let i = 0; i < verts; i++) {
      const a = pts[i]
      const b = pts[(i + 1) % verts]
      line(a.x, a.y, b.x, b.y, INK, 3, fade * 0.55)
      line(a.x, a.y, b.x, b.y, pal[4], 1, fade * 0.95)
    }

    // Inner hex shimmer grid lines
    const scanY = y - ry + Math.round(((time * 95) % (ry * 2)))
    const scanHalf = Math.round(rx * Math.sqrt(Math.max(0, 1 - ((scanY - y) / (ry + 1)) ** 2)))
    if (scanHalf > 3) {
      rect(x - scanHalf + 2, scanY, scanHalf * 2 - 4, 1, pal[5], fade * 0.75)
    }

    // Crisp hex nodes along inner rim
    for (let i = 0; i < verts; i++) {
      const p = pts[i]
      px(p.x, p.y, '#ffffff', fade * 0.9)
    }

    // Brief golden-white parry sheen if this shield blocked incoming damage
    if (parry && t < 0.35) {
      const pt = 1 - t / 0.35
      ring(x, y, rx + 2, ry + 2, '#ffffff', pt * 0.95)
      star4(x, y - ry + 6, Math.round(4 + pt * 5), '#ffda53', pt)
    }
  }

  // --- Main Update & Render Loop ---
  function updateAmbient(dt, time) {
    if (reducedMotion) return

    // Waterfall falling streaks
    for (const s of waterfallStreaks) {
      s.y += s.speed * dt
      if (s.y > 85) {
        s.y = 59 + ((s.y - 85) % 4)
      }
    }

    // Drifting valley motes
    for (const m of ambientMotes) {
      m.x += m.vx * dt
      m.y += (m.vy + Math.sin(time * 1.8 + m.phase) * 3.5) * dt
      if (m.x > W + 4) m.x = -4
      if (m.y > 138) m.y = 26
      if (m.y < 22) m.y = 134
    }

    // Fighter platform aura sparks
    for (let side = 0; side < 2; side++) {
      if (!matchupTypes[side]) continue
      const plat = PLATFORMS[side]
      for (const sp of auraSparks[side]) {
        sp.life += dt
        sp.y += sp.vy * dt
        sp.x += Math.sin(time * 3 + sp.angle) * 4 * dt
        if (sp.life >= sp.maxLife) {
          sp.life = 0
          sp.angle = Math.random() * Math.PI * 2
          sp.x = plat.x + Math.cos(sp.angle) * randRange(16, 44)
          sp.y = plat.y + Math.sin(sp.angle) * 5
        }
      }
    }
  }

  function renderAmbient(time) {
    // 1. Twin waterfall foam streaks (x=190..204, x=208..211, y=59..85)
    for (const s of waterfallStreaks) {
      const yTop = Math.max(59, Math.round(s.y))
      const yBot = Math.min(85, yTop + s.len)
      if (yBot > yTop) {
        rect(s.x, yTop, 1, yBot - yTop, s.color, 0.85)
      }
    }
    // Shimmering crest at top of both falls
    const crestShift = reducedMotion ? 0 : Math.floor(time * 6) % 3
    for (let x = 190 + crestShift; x < 205; x += 3) {
      px(x, 59, '#ffffff', 0.85)
    }
    px(208 + (crestShift % 4), 59, '#ffffff', 0.85)

    // 2. Mist puffs at waterfall base (y=83..86)
    for (const m of mistPuffs) {
      const wave = reducedMotion ? 0.5 : (Math.sin(time * m.speed + m.phase) + 1) * 0.5
      const rise = reducedMotion ? 0 : Math.round(wave * 2)
      oval(m.x, m.y - rise, m.rx, 1, m.color, 0.35 + wave * 0.45)
    }

    // 3. River water glints (x=180..220, y=87..110)
    for (const g of riverGlints) {
      const pulse = reducedMotion ? 0.5 : (Math.sin(time * g.speed + g.phase) + 1) * 0.5
      if (pulse < 0.25) continue
      const drift = reducedMotion ? 0 : Math.sin(time * 0.9 + g.phase) * 1.5
      rect(g.x + drift, g.y, g.w, 1, g.color, (pulse - 0.2) * 0.9)
    }

    // 4. Subtle platform aura glow & rising elemental sparks
    for (let side = 0; side < 2; side++) {
      const type = matchupTypes[side]
      if (!type) continue
      const pal = getPalette(type)
      const plat = PLATFORMS[side]
      const rimPulse = reducedMotion ? 0.25 : 0.2 + 0.14 * Math.sin(time * 3.2 + side * 2)
      ring(plat.x, plat.y, 44, 7, pal[4], rimPulse)

      for (const sp of auraSparks[side]) {
        const progress = sp.life / sp.maxLife
        const a = Math.sin(progress * Math.PI) * 0.72
        rect(sp.x, sp.y, sp.size, sp.size, pal[sp.shade], a)
      }
    }

    // 5. Drifting ambient petals, sunlit pollen & meadow fireflies
    for (const m of ambientMotes) {
      const glow = reducedMotion ? 0.55 : 0.45 + 0.45 * Math.sin(time * 2.6 + m.phase)
      if (m.kind === 1) {
        const flip = Math.floor(time * 3 + m.phase) % 2
        rect(m.x, m.y, flip ? 2 : 1, flip ? 1 : 2, m.color, 0.78)
      } else if (m.kind === 2) {
        px(m.x, m.y, m.color, glow)
        if (glow > 0.72) {
          px(m.x - 1, m.y, m.color, 0.28)
          px(m.x + 1, m.y, m.color, 0.28)
        }
      } else {
        px(m.x, m.y, m.color, glow * 0.75)
      }
    }
  }

  function updateAndRenderEffects(dt, time) {
    for (let i = effects.length - 1; i >= 0; i--) {
      const ef = effects[i]
      if (ef.delay && ef.delay > 0) {
        ef.delay -= dt
        continue
      }
      ef.age += dt
      const t = clamp(ef.age / ef.duration, 0, 1)

      if (ef.kind === 'projectile') {
        renderProjectile(ef, t, time)
        // Spawn continuous pixel trail particles
        ef.trailTimer += dt
        if (!reducedMotion && ef.trailTimer >= 0.022) {
          ef.trailTimer = 0
          const tx = lerp(ef.x0, ef.x1, t)
          const ty = lerp(ef.y0, ef.y1, t) + (ef.type === 'fire' ? -Math.sin(t * Math.PI) * (ef.heavy ? 18 : 11) : 0)
          addParticle({
            x: tx + randRange(-3, 3),
            y: ty + randRange(-3, 3),
            vx: -ef.dir * randRange(8, 22),
            vy: randRange(-12, 12),
            gravity: ef.type === 'water' ? 60 : ef.type === 'fire' ? -15 : 8,
            drag: 0.94,
            size: ef.heavy ? 2 : 1,
            color: ef.pal[2 + Math.floor(Math.random() * 4)],
            age: 0,
            life: randRange(0.16, 0.34),
            shape: ef.type === 'rose' || ef.type === 'leaf' ? 'petal' : 'sq'
          })
        }
        if (ef.age >= ef.duration) {
          if (ef.onImpact) ef.onImpact()
          effects.splice(i, 1)
        }
      } else if (ef.kind === 'counterPulse') {
        const cx = lerp(ef.x0, ef.x1, t)
        const cy = lerp(ef.y0, ef.y1, t)
        oval(cx, cy, 4, 4, INK)
        oval(cx, cy, 3, 3, ef.pal[3])
        px(cx, cy, '#ffffff')
        if (ef.age >= ef.duration) {
          if (ef.onImpact) ef.onImpact()
          effects.splice(i, 1)
        }
      } else if (ef.kind === 'voltBolt') {
        ef.flickerTimer += dt
        if (!reducedMotion && ef.flickerTimer >= 0.048) {
          ef.flickerTimer = 0
          ef.boltA = buildJaggedBolt(ef.x0, ef.y0, ef.x1, ef.y1, 12, ef.heavy ? 13 : 9)
          if (ef.heavy) {
            ef.boltB = buildJaggedBolt(ef.x1 + randRange(-8, 8), 2, ef.x1, ef.y1 + 10, 10, 9)
          }
        }
        const a = t > 0.65 ? (1 - t) / 0.35 : 1
        const drawBolt = (pts) => {
          if (!pts) return
          for (let k = 0; k < pts.length - 1; k++) {
            line(pts[k].x, pts[k].y, pts[k + 1].x, pts[k + 1].y, INK, ef.heavy ? 5 : 3, a * 0.75)
          }
          for (let k = 0; k < pts.length - 1; k++) {
            line(pts[k].x, pts[k].y, pts[k + 1].x, pts[k + 1].y, ef.pal[3], ef.heavy ? 3 : 2, a)
          }
          for (let k = 0; k < pts.length - 1; k++) {
            line(pts[k].x, pts[k].y, pts[k + 1].x, pts[k + 1].y, '#ffffff', 1, a)
          }
        }
        drawBolt(ef.boltA)
        drawBolt(ef.boltB)
        if (!ef.impacted && ef.age >= ef.impactAt) {
          ef.impacted = true
          if (ef.onImpact) ef.onImpact()
        }
        if (ef.age >= ef.duration) {
          if (!ef.impacted && ef.onImpact) ef.onImpact()
          effects.splice(i, 1)
        }
      } else if (ef.kind === 'earthPillars') {
        for (let p = 0; p < ef.pillars; p++) {
          const frac = ef.pillars === 1 ? 1 : p / (ef.pillars - 1)
          const pxCenter = lerp(ef.x0, ef.x1, frac)
          const startT = frac * 0.45
          const localT = clamp((t - startT) / 0.55, 0, 1)
          if (localT <= 0) continue
          const grow = localT < 0.38 ? localT / 0.38 : localT > 0.78 ? (1 - localT) / 0.22 : 1
          const maxH = (p === ef.pillars - 1 ? (ef.heavy ? 44 : 32) : 14 + p * 6)
          const maxW = p === ef.pillars - 1 ? (ef.heavy ? 22 : 16) : 10 + p * 2
          drawRockPillar(pxCenter, ef.yBase, maxH * grow, maxW, ef.pal)
        }
        if (!ef.impacted && t >= 0.62) {
          ef.impacted = true
          if (ef.onImpact) ef.onImpact()
        }
        if (ef.age >= ef.duration) {
          if (!ef.impacted && ef.onImpact) ef.onImpact()
          effects.splice(i, 1)
        }
      } else if (ef.kind === 'shieldDome') {
        renderShieldDome(ef, time)
        if (ef.age >= ef.duration) effects.splice(i, 1)
      } else if (ef.kind === 'ring') {
        const r = lerp(ef.r0, ef.r1, 1 - (1 - t) ** 2)
        const a = 1 - t
        ring(ef.x, ef.y, r, r * ef.ryRatio, ef.color, a)
        if (r > 3) ring(ef.x, ef.y, r - 1, (r - 1) * ef.ryRatio, ef.coreColor, a * 0.85)
        if (ef.age >= ef.duration) effects.splice(i, 1)
      } else if (ef.kind === 'flashBlob') {
        const a = 1 - t
        const s = 1 + t * 0.35
        oval(ef.x, ef.y, ef.rx * s, ef.ry * s, ef.c1, a * 0.6)
        oval(ef.x, ef.y, ef.rx * s * 0.72, ef.ry * s * 0.72, ef.c2, a * 0.85)
        oval(ef.x, ef.y, ef.rx * s * 0.4, ef.ry * s * 0.4, ef.c3, a)
        if (ef.age >= ef.duration) effects.splice(i, 1)
      } else if (ef.kind === 'slash') {
        const a = 1 - t
        const s = ef.size
        line(ef.x - s, ef.y - s * 0.7, ef.x + s, ef.y + s * 0.7, INK, 4, a * 0.8)
        line(ef.x - s, ef.y - s * 0.7, ef.x + s, ef.y + s * 0.7, ef.c1, 2, a)
        line(ef.x - s * 0.8, ef.y - s * 0.55, ef.x + s * 0.8, ef.y + s * 0.55, ef.c3, 1, a)
        if (ef.double) {
          line(ef.x + s, ef.y - s * 0.7, ef.x - s, ef.y + s * 0.7, INK, 4, a * 0.8)
          line(ef.x + s, ef.y - s * 0.7, ef.x - s, ef.y + s * 0.7, ef.c2, 2, a)
          line(ef.x + s * 0.8, ef.y - s * 0.55, ef.x - s * 0.8, ef.y + s * 0.55, '#ffffff', 1, a)
        }
        if (ef.age >= ef.duration) effects.splice(i, 1)
      } else if (ef.kind === 'thornSlash') {
        const a = 1 - t
        const s = ef.size
        line(ef.x - s, ef.y + s * 0.65, ef.x + s, ef.y - s * 0.65, INK, 4, a * 0.75)
        line(ef.x - s, ef.y + s * 0.65, ef.x + s, ef.y - s * 0.65, ef.c2, 2, a)
        line(ef.x - s * 0.75, ef.y + s * 0.5, ef.x + s * 0.75, ef.y - s * 0.5, ef.c3, 1, a)
        // Little pixel thorn barbs
        for (let k = -2; k <= 2; k++) {
          const bx = ef.x + k * 5
          const by = ef.y - k * 3
          px(bx, by - 3, '#58ba52', a)
          px(bx + 2, by + 3, ef.c1, a)
        }
        if (ef.age >= ef.duration) effects.splice(i, 1)
      } else if (ef.kind === 'rift') {
        const a = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8
        const hw = Math.max(1, Math.round(6 * Math.sin(t * Math.PI)))
        const hh = Math.round(ef.h / 2)
        oval(ef.x, ef.y, hw + 2, hh + 2, ef.c2, a * 0.75)
        oval(ef.x, ef.y, hw, hh, ef.c1, a)
        line(ef.x, ef.y - hh, ef.x, ef.y + hh, ef.c3, 1, a)
        if (ef.age >= ef.duration) effects.splice(i, 1)
      } else if (ef.kind === 'frostBurst') {
        const a = 1 - t
        const r = ef.r * (0.45 + 0.65 * t)
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + 0.25
          const ex = ef.x + Math.cos(ang) * r
          const ey = ef.y + Math.sin(ang) * r
          line(ef.x, ef.y, ex, ey, ef.c1, 2, a * 0.85)
          line(ef.x, ef.y, ex, ey, ef.c3, 1, a)
        }
        star4(ef.x, ef.y, Math.round(r * 0.55), ef.c2, a)
        if (ef.age >= ef.duration) effects.splice(i, 1)
      } else if (ef.kind === 'fireworkRocket') {
        const rx = lerp(ef.x0, ef.x1, t)
        const ry = lerp(ef.y0, ef.y1, 1 - (1 - t) ** 2)
        rect(rx - 1, ry - 1, 2, 3, '#ffffff')
        px(rx, ry + 2, ef.color)
        ef.trailTimer += dt
        if (ef.trailTimer >= 0.03) {
          ef.trailTimer = 0
          addParticle({
            x: rx,
            y: ry + 2,
            vx: randRange(-10, 10),
            vy: randRange(8, 22),
            gravity: 35,
            drag: 0.95,
            size: 1,
            color: '#ffda53',
            age: 0,
            life: 0.26,
            shape: 'sq'
          })
        }
        if (ef.age >= ef.duration) {
          // Explode into celebratory firework ring + confetti!
          effects.push({
            kind: 'ring',
            x: ef.x1,
            y: ef.y1,
            r0: 2,
            r1: 24,
            ryRatio: 1,
            color: ef.color,
            coreColor: '#ffffff',
            age: 0,
            duration: 0.34
          })
          const sparks = 22
          for (let s = 0; s < sparks; s++) {
            const ang = (s / sparks) * Math.PI * 2 + randRange(-0.1, 0.1)
            const spd = randRange(24, 66)
            addParticle({
              x: ef.x1,
              y: ef.y1,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              gravity: 48,
              drag: 0.95,
              size: s % 3 === 0 ? 2 : 1,
              color: s % 2 === 0 ? ef.color : ef.color2,
              age: 0,
              life: randRange(0.55, 1.05),
              shape: s % 4 === 0 ? 'star' : 'sq'
            })
          }
          effects.splice(i, 1)
        }
      } else if (ef.kind === 'unlockStarburst') {
        const a = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85
        const rays = 12
        const maxLen = lerp(12, 165, 1 - (1 - t) ** 2)
        const rot = reducedMotion ? 0 : t * 0.9
        for (let k = 0; k < rays; k++) {
          const ang = (k / rays) * Math.PI * 2 + rot
          const len = k % 2 === 0 ? maxLen : maxLen * 0.65
          const ex = ef.x + Math.cos(ang) * len
          const ey = ef.y + Math.sin(ang) * len * 0.65
          line(ef.x, ef.y, ex, ey, '#ffda53', k % 2 === 0 ? 2 : 1, a * 0.65)
          line(ef.x, ef.y, ef.x + Math.cos(ang) * (len * 0.55), ef.y + Math.sin(ang) * (len * 0.35), '#ffffff', 1, a * 0.9)
        }
        const ringR = lerp(6, 95, t)
        ring(ef.x, ef.y, ringR, ringR * 0.62, '#fff58c', a * 0.9)
        ring(ef.x, ef.y, ringR * 0.65, ringR * 0.4, '#ffda53', a * 0.75)
        star4(ef.x, ef.y, Math.round(8 + 10 * (1 - t)), '#ffda53', a)
        if (ef.age >= ef.duration) effects.splice(i, 1)
      }
    }
  }

  function updateAndRenderParticles(dt, time) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]
      p.age += dt
      if (p.age >= p.life) {
        particles.splice(i, 1)
        continue
      }
      if (p.drag && p.drag !== 1) {
        const d = Math.pow(p.drag, dt * 60)
        p.vx *= d
        p.vy *= d
      }
      if (p.gravity) p.vy += p.gravity * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      if (p.flutter) {
        p.x += Math.sin(time * p.flutter + i) * 14 * dt
      }
      if (p.bounceY != null && p.y >= p.bounceY && p.vy > 0) {
        p.y = p.bounceY
        p.vy = -p.vy * (p.bounceDamp || 0.4)
        p.vx *= 0.75
      }

      const t = p.age / p.life
      const a = t > 0.65 ? (1 - t) / 0.35 : 1

      if (p.shape === 'star') {
        star4(p.x, p.y, p.size, p.color, a)
      } else if (p.shape === 'petal') {
        const flip = Math.floor(time * 10 + i) % 2
        rect(p.x, p.y, flip ? 2 : 1, flip ? 1 : 2, p.color, a)
      } else if (p.shape === 'spark') {
        line(p.x, p.y, p.x - p.vx * 0.03, p.y - p.vy * 0.03, p.color, 1, a)
      } else {
        rect(p.x, p.y, p.size, p.size, p.color, a)
      }
    }
  }

  function updateAndRenderPopups(dt) {
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i]
      if (pop.delay > 0) {
        pop.delay -= dt
        continue
      }
      pop.age += dt
      if (pop.age >= pop.duration) {
        popups.splice(i, 1)
        continue
      }
      const t = pop.age / pop.duration
      const rise = reducedMotion
        ? t * 8
        : t < 0.18
          ? (1 - (1 - t / 0.18) ** 2) * 10
          : 10 + (t - 0.18) * 14
      const a = t > 0.7 ? (1 - t) / 0.3 : 1
      drawPixelText(pop.text, pop.x, pop.y - rise, pop.color, pop.scale, a, pop.topHighlight)
    }
  }

  function updateShake(dt) {
    if (shake.time <= 0) return
    shake.time -= dt
    if (shake.time <= 0 || reducedMotion) {
      shake.time = 0
      sceneEl.style.transform = ''
      return
    }
    const ratio = shake.time / shake.duration
    const mag = Math.max(1, Math.round(shake.mag * ratio))
    const dx = Math.round((Math.random() * 2 - 1) * mag)
    const dy = Math.round((Math.random() * 2 - 1) * mag)
    sceneEl.style.transform = `translate(${dx}px, ${dy}px)`
  }

  // --- RAF Loop ---
  let rafId = 0
  let destroyed = false
  let lastNow = typeof performance !== 'undefined' ? performance.now() : Date.now()
  let elapsed = 0

  function frame(now) {
    if (destroyed) return
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000))
    lastNow = now
    elapsed += dt

    ctx.clearRect(0, 0, W, H)
    updateAmbient(dt, elapsed)
    renderAmbient(elapsed)
    scenery.drawImage(canvas, 0, 0)
    ctx.clearRect(0, 0, W, H)
    updateAndRenderEffects(dt, elapsed)
    updateAndRenderParticles(dt, elapsed)
    updateAndRenderPopups(dt)
    updateShake(dt)
    setAlpha(1)

    rafId = requestAnimationFrame(frame)
  }

  if (typeof requestAnimationFrame === 'function') {
    rafId = requestAnimationFrame(frame)
  }

  function destroy() {
    if (destroyed) return
    destroyed = true
    if (rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
    if (motionQuery) {
      if (motionQuery.removeEventListener) motionQuery.removeEventListener('change', onMotionChange)
      else if (motionQuery.removeListener) motionQuery.removeListener(onMotionChange)
    }
    sceneEl.style.transform = ''
    valley.remove()
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas)
    particles.length = 0
    effects.length = 0
    popups.length = 0
  }

  return {
    setMatchup,
    playAttack,
    impact(side,ev){
      const target=PLATFORMS[1-side]
      queueImpactPopups(target.x,target.bodyY,ev)
      if(ev.move===1&&ev.dmg>0)triggerShake(3,.16)
    },
    playVictory,
    playUnlock,
    destroy
  }
}
