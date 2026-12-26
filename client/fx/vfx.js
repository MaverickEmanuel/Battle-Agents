// Living Pixel Valley ambient engine & combat VFX on the 400x150 integer pixel grid.

const W = 400
const H = 150
const INK = '#1c1732'

const PLATFORMS = [
  { x: 92, y: 120, bodyY: 86 },
  { x: 308, y: 120, bodyY: 86 }
]

// One ramp per element (dark -> highlight)
const PALETTES = {
  caffeinated: ['#3b2116', '#5b3018', '#a5672f', '#d59762', '#f3dfb0', '#fbf7ec'],
  focus:       ['#39246f', '#5b39a9', '#8a3ffc', '#ba89ff', '#e3c8ff', '#ffffff'],
  debug:       ['#10504a', '#12b5a2', '#1df2bd', '#7df7dc', '#c9fff0', '#ffffff'],
  ship:        ['#802845', '#cf3835', '#f96526', '#ff9d33', '#ffe466', '#fff5cd'],
  research:    ['#23438b', '#1868bd', '#21a7e2', '#6ecbff', '#a9e4ff', '#ffffff'],
  refactor:    ['#195351', '#218664', '#58ba52', '#9fdf50', '#e7f984', '#fffbc8']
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
  const key = String(type || 'ship').toLowerCase()
  return PALETTES[key] || PALETTES.ship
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
      impact() {},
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

  function queueImpactPopups(targetX, targetY, { dmg = 0, blocked, smash }) {
    if (blocked) spawnPopup('BLOCKED!', targetX, targetY - 26, '#ade9ff', dmg > 0 ? 1 : 2, 0)
    if (smash) spawnPopup('SMASH!', targetX, targetY - 26, '#ffda53', 1, 0, '#ffffff')
    if (dmg > 0) spawnPopup(`-${dmg}`, targetX, targetY - 16, smash ? '#ffe466' : '#fffef4', 2, 0)
  }

  // --- Public API ---
  function setMatchup(leftType, rightType) {
    matchupTypes[0] = normType(leftType)
    matchupTypes[1] = normType(rightType)
    seedAuraSide(0)
    seedAuraSide(1)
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

  // --- Main Update & Render Loop ---
  // The waterfall, the river and the petals belong to the valley, not to the other stages.
  let atHome = true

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
    if (atHome) renderValley(time)
    renderAuras(time)
    if (atHome) renderMotes(time)
  }

  function renderValley(time) {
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
  }

  function renderAuras(time) {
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
  }

  function renderMotes(time) {
    // 5. Drifting ambient petals, sunlit pollen & meadow fireflies
    for (const m of ambientMotes) {
      const glow = reducedMotion ? 0.55 : 0.45 + 0.45 * Math.sin(time * 2.6 + m.phase)
      if (m.kind === 1) {
        const flip = reducedMotion ? 0 : Math.floor(time * 3 + m.phase) % 2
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

  function updateAndRenderEffects(dt) {
    for (let i = effects.length - 1; i >= 0; i--) {
      const ef = effects[i]
      if (ef.delay && ef.delay > 0) {
        ef.delay -= dt
        continue
      }
      ef.age += dt
      const t = clamp(ef.age / ef.duration, 0, 1)

      if (ef.kind === 'ring') {
        const r = lerp(ef.r0, ef.r1, 1 - (1 - t) ** 2)
        const a = 1 - t
        ring(ef.x, ef.y, r, r * ef.ryRatio, ef.color, a)
        if (r > 3) ring(ef.x, ef.y, r - 1, (r - 1) * ef.ryRatio, ef.coreColor, a * 0.85)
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
      const t = p.age / p.life
      const a = t > 0.65 ? (1 - t) / 0.35 : 1

      if (p.shape === 'star') {
        star4(p.x, p.y, p.size, p.color, a)
      } else if (p.shape === 'petal') {
        const flip = Math.floor(time * 10 + i) % 2
        rect(p.x, p.y, flip ? 2 : 1, flip ? 1 : 2, p.color, a)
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
    updateAndRenderEffects(dt)
    updateAndRenderParticles(dt, elapsed)
    updateAndRenderPopups(dt)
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
    valley.remove()
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas)
    particles.length = 0
    effects.length = 0
    popups.length = 0
  }

  return {
    setMatchup,
    inValley(yes) {
      atHome = yes
    },
    // side did it, so the other side gets the numbers.
    impact(side,ev){
      const target=PLATFORMS[1-side]
      queueImpactPopups(target.x,target.bodyY,ev)
    },
    playVictory,
    playUnlock,
    destroy
  }
}
