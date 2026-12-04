import { gsap, ScrollTrigger } from './gsapSetup.js'
import { stackTop } from './scrollMath.js'

const MOTION = '(prefers-reduced-motion: no-preference)'
const WIDE = MOTION + ' and (min-width: 901px)'
const NARROW = MOTION + ' and (max-width: 900px)'

/**
 * Entrada do hero: blocos de texto sobem em sequência. O nome (KineticWordmark)
 * e os elementos "obstáculo" da física das letras não são tocados.
 */
export function initHeroIntro() {
  const mm = gsap.matchMedia()
  mm.add(MOTION, () => {
    const groups = [
      ['.print-running-header > span', '.print-running-header'],
      ['.print-identity-caption > *', '.print-identity-caption'],
      ['.print-cover-years > :not([data-physics-obstacle])', '.print-cover-years'],
      ['.print-cover-statement > :not([data-physics-obstacle])', '.print-cover-statement'],
      ['.print-index-header > span', '.print-index-header'],
    ]
    groups.forEach(([items, trigger], index) => {
      const targets = gsap.utils.toArray(items)
      const triggerElement = document.querySelector(trigger)
      if (!targets.length || !triggerElement) return
      gsap.from(targets, {
        y: 26,
        opacity: 0,
        duration: 0.9,
        delay: index === 0 ? 0.05 : 0,
        ease: 'power3.out',
        stagger: 0.07,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: triggerElement, start: 'top 92%', once: true },
      })
    })
  })
  return () => mm.revert()
}

/**
 * Efeitos ligados ao scroll: texto que acende no "Sobre", tags em sequência e
 * cartas empilhadas na Trajetória. Refeito quando o idioma muda.
 */
export function initScrollEffects() {
  const mm = gsap.matchMedia()

  mm.add(MOTION, () => {
    // Texto do "Sobre": as palavras acendem conforme a rolagem.
    const lead = document.querySelector('.about-highlight p')
    const words = gsap.utils.toArray('.about-highlight .scroll-word')
    if (lead && words.length) {
      gsap.fromTo(words, { opacity: 0.16 }, {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: lead, start: 'top 85%', end: 'bottom 48%', scrub: 0.4 },
      })
    }

    // Tags: entram uma a uma, uma única vez.
    gsap.utils.toArray('.tags, .skill-tags').forEach(group => {
      const items = Array.from(group.children)
      if (!items.length) return
      gsap.from(items, {
        y: 12,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.out',
        stagger: 0.045,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: group, start: 'top 94%', once: true },
      })
    })
  })

  // Desktop: as cartas da Trajetória se empilham (position: sticky no CSS).
  mm.add(WIDE, () => {
    const grid = document.querySelector('.experience-grid')
    const cards = grid ? gsap.utils.toArray('.experience-card', grid) : []
    if (cards.length < 2) return undefined
    grid.classList.add('is-stacked')
    cards.forEach((card, index) => card.style.setProperty('--stack-top', stackTop(index) + 'px'))
    cards.slice(0, -1).forEach((card, index) => {
      gsap.to(card, {
        scale: 0.94,
        transformOrigin: 'center top',
        ease: 'none',
        scrollTrigger: {
          trigger: cards[index + 1],
          start: 'top bottom',
          end: () => 'top ' + stackTop(index + 1) + 'px',
          scrub: true,
          invalidateOnRefresh: true,
        },
      })
    })
    return () => {
      grid.classList.remove('is-stacked')
      cards.forEach(card => card.style.removeProperty('--stack-top'))
    }
  })

  // Celular: sem empilhar, cada carta apenas aparece ao entrar na tela.
  mm.add(NARROW, () => {
    gsap.utils.toArray('.experience-card').forEach(card => {
      gsap.from(card, {
        y: 32,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: card, start: 'top 90%', once: true },
      })
    })
  })

  window.requestAnimationFrame(() => ScrollTrigger.refresh())
  return () => mm.revert()
}
