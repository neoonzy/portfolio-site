import { scrambleFrame } from './decodeText.js'
import { hasFinePointer, prefersReducedMotion } from './motion.js'

const MAGNETIC = '.button, .project-read-button, .print-physics-reset, .lang-button, .grid-toggle, .quick-nav-trigger'
const DECODE = '.navigation a, .project-links a, .project-read-button, .button, .print-cover-years a, .print-cover-statement-links a, .print-hero-footer a, .footer-inner a'
const WIRE_HOST = '.project-visual, .gallery-preview'
const SVG_NS = 'http://www.w3.org/2000/svg'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const closestMatch = (target, selector) => (target instanceof Element ? target.closest(selector) : null)

/* Botões que se inclinam na direção do cursor (usa a propriedade `translate`,
   então não conflita com nenhum `transform` já existente). */
function setupMagnetic() {
  const STRENGTH = 0.3
  const LIMIT = 12
  let active = null

  const release = element => {
    element.style.setProperty('--mx', '0px')
    element.style.setProperty('--my', '0px')
  }
  const onMove = event => {
    if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return
    const element = closestMatch(event.target, MAGNETIC)
    if (!element) return
    if (active !== element) {
      if (active) release(active)
      active = element
      element.classList.add('is-magnetic')
    }
    const rect = element.getBoundingClientRect()
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    element.style.setProperty('--mx', clamp(dx * STRENGTH, -LIMIT, LIMIT).toFixed(1) + 'px')
    element.style.setProperty('--my', clamp(dy * STRENGTH, -LIMIT, LIMIT).toFixed(1) + 'px')
  }
  const onOut = event => {
    if (!active) return
    if (event.relatedTarget instanceof Node && active.contains(event.relatedTarget)) return
    release(active)
    active = null
  }

  document.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerout', onOut, { passive: true })
  return () => {
    document.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerout', onOut)
    document.querySelectorAll('.is-magnetic').forEach(element => {
      element.classList.remove('is-magnetic')
      element.style.removeProperty('--mx')
      element.style.removeProperty('--my')
    })
  }
}

/* Texto que "decodifica" ao passar o mouse ou receber foco pelo teclado.
   Mexe só no primeiro nó de texto do elemento e desiste se o React alterar o
   texto no meio da animação. */
function setupDecode() {
  const running = new Map()
  const textNodeOf = element =>
    Array.from(element.childNodes).find(node => node.nodeType === Node.TEXT_NODE && node.nodeValue.trim().length > 0)

  const stop = element => {
    const job = running.get(element)
    if (!job) return
    cancelAnimationFrame(job.raf)
    if (job.node.nodeValue === job.written) job.node.nodeValue = job.finalText
    running.delete(element)
  }
  const start = element => {
    const node = textNodeOf(element)
    if (!node) return
    const previous = running.get(element)
    const finalText = previous ? previous.finalText : node.nodeValue
    stop(element)
    const job = { node, finalText, written: finalText, raf: 0 }
    running.set(element, job)
    const began = performance.now()
    const duration = clamp(160 + finalText.length * 24, 220, 560)
    const step = now => {
      if (!node.isConnected || node.nodeValue !== job.written) {
        running.delete(element)
        return
      }
      const progress = Math.min(1, (now - began) / duration)
      const next = progress >= 1 ? finalText : scrambleFrame(finalText, Math.floor(progress * finalText.length))
      job.written = next
      node.nodeValue = next
      if (progress < 1) job.raf = requestAnimationFrame(step)
      else running.delete(element)
    }
    job.raf = requestAnimationFrame(step)
  }

  const onOver = event => {
    const element = closestMatch(event.target, DECODE)
    if (!element) return
    if (event.relatedTarget instanceof Node && element.contains(event.relatedTarget)) return
    start(element)
  }
  const onFocus = event => {
    const element = closestMatch(event.target, DECODE)
    if (element && element.matches(':focus-visible')) start(element)
  }

  document.addEventListener('pointerover', onOver, { passive: true })
  document.addEventListener('focusin', onFocus)
  return () => {
    document.removeEventListener('pointerover', onOver)
    document.removeEventListener('focusin', onFocus)
    Array.from(running.keys()).forEach(stop)
  }
}

/* Sob o cursor, a imagem vira um "wireframe": um filtro SVG detecta as bordas
   de uma cópia da imagem, que aparece dentro de um círculo que segue o mouse. */
function setupWire() {
  const filters = document.createElementNS(SVG_NS, 'svg')
  filters.setAttribute('aria-hidden', 'true')
  filters.setAttribute('width', '0')
  filters.setAttribute('height', '0')
  filters.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'
  filters.innerHTML = `
    <filter id="wire-edges" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 1 0"/>
      <feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" divisor="0.3" bias="0.5" edgeMode="duplicate" preserveAlpha="true"/>
      <feComponentTransfer>
        <feFuncR type="table" tableValues="0 1 0"/>
        <feFuncG type="table" tableValues="0 1 0"/>
        <feFuncB type="table" tableValues="0 1 0"/>
      </feComponentTransfer>
    </filter>`
  document.body.prepend(filters)

  const overlays = new WeakMap()
  let current = null

  const ensureOverlay = host => {
    const image = host.querySelector(':scope > img')
    if (!image) return null
    let overlay = overlays.get(host)
    if (!overlay) {
      overlay = document.createElement('div')
      overlay.className = 'wire-reveal'
      overlay.setAttribute('aria-hidden', 'true')
      const copy = document.createElement('img')
      copy.alt = ''
      copy.decoding = 'async'
      overlay.appendChild(copy)
      host.appendChild(overlay)
      overlays.set(host, overlay)
    }
    const copy = overlay.firstElementChild
    const source = image.currentSrc || image.src
    if (copy.getAttribute('src') !== source) copy.setAttribute('src', source)
    Object.assign(overlay.style, {
      left: image.offsetLeft + 'px',
      top: image.offsetTop + 'px',
      width: image.offsetWidth + 'px',
      height: image.offsetHeight + 'px',
    })
    return overlay
  }
  const deactivate = host => overlays.get(host)?.classList.remove('is-active')

  const onMove = event => {
    const host = closestMatch(event.target, WIRE_HOST)
    if (!host) return
    if (host !== current) {
      if (current) deactivate(current)
      const overlay = ensureOverlay(host)
      if (!overlay) return
      current = host
      overlay.classList.add('is-active')
    }
    const overlay = overlays.get(host)
    const rect = overlay.getBoundingClientRect()
    overlay.style.setProperty('--wx', event.clientX - rect.left + 'px')
    overlay.style.setProperty('--wy', event.clientY - rect.top + 'px')
  }
  const onOut = event => {
    if (!current) return
    if (event.relatedTarget instanceof Node && current.contains(event.relatedTarget)) return
    deactivate(current)
    current = null
  }

  document.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerout', onOut, { passive: true })
  return () => {
    document.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerout', onOut)
    document.querySelectorAll('.wire-reveal').forEach(node => node.remove())
    filters.remove()
  }
}

/** Liga as microinterações. Só roda com mouse; movimento respeita prefers-reduced-motion. */
export function initMicroInteractions() {
  if (typeof window === 'undefined' || !hasFinePointer()) return () => {}
  const cleanups = [setupWire()]
  if (!prefersReducedMotion()) cleanups.push(setupMagnetic(), setupDecode())
  return () => cleanups.forEach(cleanup => cleanup())
}
