// Random per-prompt catching & rarity drop table for Battle Agents.
// Shared cleanly between Node (server/tests) and browser (app/practice).

export const STARTERS = Object.freeze([0, 1])

// Rarer agents have stronger battle stats and progressively lower per-prompt catch odds.
// Cumulative wild catch chance starts at 15.0% per prompt and narrows as you collect them.
export const RARITIES = Object.freeze([
  Object.freeze({ tier: 'Starter',  rate: 0,     color: '#7c87a6', slug: 'starter'  }), // 0 Kindle
  Object.freeze({ tier: 'Starter',  rate: 0,     color: '#7c87a6', slug: 'starter'  }), // 1 Torrent
  Object.freeze({ tier: 'Common',   rate: 0.06,  color: '#46b85a', slug: 'common'   }), // 2 Sprig (6.0%)
  Object.freeze({ tier: 'Uncommon', rate: 0.04,  color: '#2c9cff', slug: 'uncommon' }), // 3 Voltik (4.0%)
  Object.freeze({ tier: 'Rare',     rate: 0.022, color: '#9c5cff', slug: 'rare'     }), // 4 Wisp (2.2%)
  Object.freeze({ tier: 'Rare',     rate: 0.016, color: '#9c5cff', slug: 'rare'     }), // 5 Crag (1.6%)
  Object.freeze({ tier: 'Epic',     rate: 0.008, color: '#f052b8', slug: 'epic'     }), // 6 Frostwing (0.8%)
  Object.freeze({ tier: 'Mythic',   rate: 0.004, color: '#ffae1a', slug: 'mythic'   })  // 7 Bloom (0.4%)
])

export function formatRate(rate) {
  if (!rate) return 'Starter'
  const pct = rate * 100
  return (pct >= 1 && Number.isInteger(Number(pct.toFixed(1))) ? pct.toFixed(0) : Number(pct.toFixed(2))) + '%'
}

export function ensureUnlocked(user) {
  const set = new Set(STARTERS)
  if (Array.isArray(user?.unlocked)) {
    for (const idx of user.unlocked) {
      if (Number.isInteger(idx) && idx >= 0 && idx < RARITIES.length) set.add(idx)
    }
  }
  const list = [...set].sort((a, b) => a - b)
  if (user) {
    user.unlocked = list
    if (!Array.isArray(user.recentCatches)) user.recentCatches = []
  }
  return list
}

export function hasAgent(user, idx) {
  return Number.isInteger(idx) && ensureUnlocked(user).includes(idx)
}

export function wildPool(unlocked = STARTERS) {
  const owned = new Set(unlocked)
  const entries = []
  let totalRate = 0
  for (let i = 0; i < RARITIES.length; i++) {
    const meta = RARITIES[i]
    if (meta.rate > 0 && !owned.has(i)) {
      entries.push({ idx: i, ...meta })
      totalRate += meta.rate
    }
  }
  return { entries, totalRate: Number(totalRate.toFixed(6)) }
}

export function rollPromptCatch(unlocked, rng = Math.random) {
  const { entries } = wildPool(unlocked)
  if (!entries.length) return null
  const roll = rng()
  let cursor = 0
  for (const entry of entries) {
    cursor = Math.round((cursor + entry.rate) * 1e6) / 1e6
    if (roll < cursor) return entry.idx
  }
  return null
}

export function recordPrompts(user, n, { rng = Math.random, now = Date.now } = {}) {
  ensureUnlocked(user)
  const count = Math.max(0, Math.floor(n))
  const caught = []
  for (let i = 0; i < count; i++) {
    user.count = (user.count || 0) + 1
    const hit = rollPromptCatch(user.unlocked, rng)
    if (hit !== null) {
      user.unlocked.push(hit)
      user.unlocked.sort((a, b) => a - b)
      const entry = {
        agent: hit,
        rarity: RARITIES[hit].tier,
        prompt: user.count,
        at: now()
      }
      user.recentCatches.unshift(entry)
      if (user.recentCatches.length > 12) user.recentCatches.length = 12
      caught.push(entry)
    }
  }
  return caught
}
