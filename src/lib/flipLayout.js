import { flushSync } from 'react-dom'
import Flip from 'gsap/Flip'
import { gsap, ScrollTrigger } from './gsapSetup.js'
import { prefersReducedMotion } from './motion.js'

gsap.registerPlugin(Flip)

/**
 * Troca GRADE <-> ÍNDICE com os cartões deslizando até o novo lugar (Flip).
 * `change` é a atualização de estado do React; ela roda de forma síncrona
 * entre a foto "antes" e o cálculo "depois".
 */
export function flipProjectView(change, selector = '.project-grid') {
  const grid = document.querySelector(selector)
  const cards = grid ? Array.from(grid.querySelectorAll('.project-card')) : []
  if (!grid || !cards.length || prefersReducedMotion()) {
    change()
    return
  }
  const state = Flip.getState([grid, ...cards])
  flushSync(change)
  grid.classList.add('is-flipping')
  Flip.from(state, {
    duration: 0.65,
    ease: 'power3.inOut',
    stagger: 0.04,
    onComplete: () => {
      grid.classList.remove('is-flipping')
      ScrollTrigger.refresh()
    },
  })
}
