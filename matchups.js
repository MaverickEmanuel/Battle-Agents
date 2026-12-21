// Shared browser + Node elemental matchup chart for Battle Agents.
// Strictly antisymmetric 8-type web: every type has 2 super-effective targets (1.2x) and 2 weaknesses (0.85x).
export const TYPE_CHART = Object.freeze({
  Fire: Object.freeze(['Leaf', 'Ice']),
  Water: Object.freeze(['Fire', 'Earth']),
  Leaf: Object.freeze(['Water', 'Spirit']),
  Volt: Object.freeze(['Water', 'Rose']),
  Earth: Object.freeze(['Fire', 'Volt']),
  Ice: Object.freeze(['Leaf', 'Rose']),
  Spirit: Object.freeze(['Ice', 'Volt']),
  Rose: Object.freeze(['Earth', 'Spirit'])
})

export function typeMatchup(atkType, defType) {
  if (TYPE_CHART[atkType]?.includes(defType)) return { mult: 1.2, label: 'super' }
  if (TYPE_CHART[defType]?.includes(atkType)) return { mult: 0.85, label: 'resist' }
  return { mult: 1, label: 'normal' }
}

export function getMatchupHints(type) {
  const strong = TYPE_CHART[type] ? [...TYPE_CHART[type]] : []
  const weak = Object.keys(TYPE_CHART).filter(t => TYPE_CHART[t].includes(type))
  return { strong, weak }
}
