// Transições entre "páginas" com a View Transitions API, sem biblioteca.
// O site é uma SPA com hash, então não há navegação de documento: o
// withTransition envolve a troca de estado que abre/fecha/navega o modo
// leitura. Sem suporte, ou com prefers-reduced-motion, a troca acontece
// normal, sem animação. O flushSync garante que o React aplique a troca
// antes de o navegador fotografar o estado novo.
import { flushSync } from 'react-dom'
import { prefersReducedMotion } from './motion.js'

export function supportsViewTransitions() {
  return typeof document !== 'undefined' && typeof document.startViewTransition === 'function'
}

export function shouldUseViewTransition() {
  return supportsViewTransitions() && !prefersReducedMotion()
}

// update: a troca de estado (ex.: abrir o leitor). sharedEl, quando dado,
// é o elemento da página que vira o hero do leitor — ele recebe o nome
// 'project-hero' só durante a transição e o nome é limpo no fim.
export function withTransition(update, sharedEl) {
  if (!shouldUseViewTransition()) {
    update()
    return undefined
  }
  if (sharedEl) sharedEl.style.viewTransitionName = 'project-hero'
  const transition = document.startViewTransition(() => {
    flushSync(() => { update() })
  })
  transition.finished.finally(() => {
    if (sharedEl) sharedEl.style.viewTransitionName = ''
  })
  return transition
}
