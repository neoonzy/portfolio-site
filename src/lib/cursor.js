// Cursor contextual: um ponto com um anel que segue o mouse e cresce com
// um rótulo nos elementos que têm data-cursor ("LER PROJETO", por exemplo).
// Só existe em dispositivos com mouse/trackpad; em touch não cria nada e,
// com prefers-reduced-motion, o anel segue o cursor sem atraso.
// Devolve a limpeza (remove listeners, elemento e classe) para o useEffect.
import { hasFinePointer, prefersReducedMotion } from './motion.js'

// Decide sem tocar no DOM, para o App só chamar initCursor().
export function shouldInitCursor() {
  return typeof window !== 'undefined' && hasFinePointer()
}

export function initCursor() {
  if (!shouldInitCursor()) return () => {}
  // StrictMode em dev monta o efeito duas vezes: não duplica o cursor.
  if (document.querySelector('.cursor')) return () => {}

  const reduce = prefersReducedMotion()
  document.documentElement.classList.add('has-cursor')

  const el = document.createElement('div')
  el.className = 'cursor'
  el.setAttribute('aria-hidden', 'true')
  el.innerHTML = '<div class="cursor__ring"><span class="cursor__label"></span></div><div class="cursor__dot"></div>'
  document.body.appendChild(el)

  const ring = el.querySelector('.cursor__ring')
  const dot = el.querySelector('.cursor__dot')
  const label = el.querySelector('.cursor__label')

  let x = window.innerWidth / 2
  let y = window.innerHeight / 2 // alvo
  let rx = x
  let ry = y // posição suavizada do anel
  let raf = 0

  const onPointerMove = (event) => {
    x = event.clientX
    y = event.clientY
    el.classList.add('is-visible')
    dot.style.transform = `translate(${x}px, ${y}px)`
  }
  const onMouseLeave = () => el.classList.remove('is-visible')
  const onPointerDown = () => el.classList.add('is-down')
  const onPointerUp = () => el.classList.remove('is-down')

  // Rótulo contextual via atributo: <button data-cursor="LER PROJETO">.
  // Sem data-cursor, o anel volta ao tamanho normal.
  const onPointerOver = (event) => {
    const target = event.target.closest?.('[data-cursor]')
    if (target) {
      label.textContent = target.dataset.cursor
      el.classList.add('has-label')
    } else {
      el.classList.remove('has-label')
    }
  }

  const loop = () => {
    const k = reduce ? 1 : 0.18
    rx += (x - rx) * k
    ry += (y - ry) * k
    ring.style.transform = `translate(${rx}px, ${ry}px)`
    raf = requestAnimationFrame(loop)
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('mouseleave', onMouseLeave)
  window.addEventListener('pointerdown', onPointerDown)
  window.addEventListener('pointerup', onPointerUp)
  document.addEventListener('pointerover', onPointerOver)
  raf = requestAnimationFrame(loop)

  return () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('mouseleave', onMouseLeave)
    window.removeEventListener('pointerdown', onPointerDown)
    window.removeEventListener('pointerup', onPointerUp)
    document.removeEventListener('pointerover', onPointerOver)
    el.remove()
    document.documentElement.classList.remove('has-cursor')
  }
}
