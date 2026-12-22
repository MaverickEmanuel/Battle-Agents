// Entry point for the Art Review page (built by tools/build-art-review.js).
import {agents,agent} from '../../shared/agents.js'
import {createArena} from '../art/arena.js'
import {draw} from '../art/field.js'
import {mini} from '../art/minis.js'

const $ = id => document.getElementById(id)
const pair = ['barista', 'tracer']
let side = 0
draw(document.querySelector('canvas'))
const arena = createArena(document.querySelector('.scene'), document.querySelector('canvas'))

function paint() {
  arena.set(pair, [false, false])
  Array.from($('controls').children).forEach((b, i) => {
    b.className = i === side ? 'gold' : ''
    b.textContent = (i ? 'Right / ' : 'Left / ') + agent(pair[i]).name
  })
  $('cards').innerHTML = agents.map(a =>
    '<button class="card ' + (pair[side] === a.id ? 'selected' : '') + '" data-pick="' + a.id + '">' + mini(a.id) +
    '<b>' + a.name + '</b><small>' + a.type + '</small></button>').join('')
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-side],[data-pick]')
  if (!b) return
  if (b.dataset.side) side = Number(b.dataset.side)
  else pair[side] = b.dataset.pick
  paint()
})
paint()
