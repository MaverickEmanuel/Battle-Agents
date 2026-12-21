// Entry point for the Art Review page (built by tools/build-art-review.js).
import {agents} from '../../shared/agents.js'
import {sprite} from '../art/sprites.js'
import {draw} from '../art/field.js'

const $ = id => document.getElementById(id)
const pair = [0, 1]
let side = 0

function paint() {
  $('stage').innerHTML = pair.map((i, k) => '<div class="fighter ' + (k ? 'right' : '') + '">' + sprite(i) + '</div>').join('')
  Array.from($('controls').children).forEach((b, i) => {
    b.className = i === side ? 'gold' : ''
    b.textContent = (i ? 'Right / ' : 'Left / ') + agents[pair[i]].name
  })
  $('cards').innerHTML = agents.map((a, i) =>
    '<button class="card ' + (pair[side] === i ? 'selected' : '') + '" data-pick="' + i + '">' + sprite(i) +
    '<b>0' + (i + 1) + ' ' + a.name + '</b><small>' + a.type + '</small></button>').join('')
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-side],[data-pick]')
  if (!b) return
  if (b.dataset.side) side = Number(b.dataset.side)
  else pair[side] = Number(b.dataset.pick)
  paint()
})

draw(document.querySelector('canvas'))
paint()
