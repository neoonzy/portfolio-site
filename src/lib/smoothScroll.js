import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsapSetup.js'
import { prefersReducedMotion } from './motion.js'

let lenis = null

const headerOffset = () => document.querySelector('.header')?.offsetHeight ?? 76

/**
 * Liga o scroll suave (Lenis) ao ScrollTrigger. Com prefers-reduced-motion
 * nada é iniciado e o site continua com o scroll nativo.
 */
export function initSmoothScroll() {
  if (typeof window === 'undefined' || prefersReducedMotion()) return () => {}

  lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    // Diálogos, leitor de projeto e áreas marcadas rolam sozinhos.
    prevent: node => Boolean(node.closest?.('dialog[open], .reader-overlay, [data-lenis-prevent]')),
  })
  lenis.on('scroll', ScrollTrigger.update)

  const tick = time => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  // Links internos (#secao) passam pelo Lenis; o hash é mantido no histórico.
  const onClick = event => {
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null
    if (!link || link.classList.contains('skip-link')) return
    const hash = link.getAttribute('href')
    if (!hash || hash.length < 2) return
    const target = document.getElementById(decodeURIComponent(hash.slice(1)))
    if (!target) return
    event.preventDefault()
    scrollToTarget(target)
    window.history.pushState(null, '', hash)
  }
  document.addEventListener('click', onClick)

  const refresh = () => ScrollTrigger.refresh()
  window.addEventListener('load', refresh)

  return () => {
    document.removeEventListener('click', onClick)
    window.removeEventListener('load', refresh)
    gsap.ticker.remove(tick)
    gsap.ticker.lagSmoothing(500, 33)
    lenis?.destroy()
    lenis = null
  }
}

/** Rola até um id ou elemento, com Lenis quando ativo e scrollIntoView como reserva. */
export function scrollToTarget(target) {
  const element = typeof target === 'string' ? document.getElementById(target) : target
  if (!element) return
  const isTop = element.id === 'top'
  if (lenis) {
    lenis.scrollTo(isTop ? 0 : element, {
      offset: isTop ? 0 : -headerOffset(),
      duration: 1.15,
      easing: t => 1 - Math.pow(1 - t, 4),
    })
    return
  }
  element.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth' })
}
