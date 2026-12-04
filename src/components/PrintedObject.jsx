import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsapSetup.js'
import { canUseWebGL, hasFinePointer, prefersReducedMotion, saveDataEnabled } from '../lib/motion.js'
import { printState, TOTAL_LAYERS } from '../lib/printModel.js'

const STATUS = {
  wire: { pt: 'WIREFRAME', en: 'WIREFRAME' },
  printing: { pt: 'IMPRIMINDO', en: 'PRINTING' },
  done: { pt: 'CONCLUÍDO', en: 'DONE' },
}

const COPY = {
  pt: {
    label: '/ FABRICAÇÃO / OBJETO 001',
    title: ['CAMADA POR', 'CAMADA.'],
    text: 'Um objeto impresso em 3D nasce de centenas de camadas finas, empilhadas com paciência. Meu trabalho com interfaces segue a mesma lógica: estrutura primeiro, detalhe depois, até a ideia ficar sólida.',
    hint: 'ROLE PARA IMPRIMIR ↓',
    alt: 'Vaso sendo impresso em 3D, camada por camada, enquanto você rola a página.',
    layer: 'CAMADA', height: 'ALTURA', state: 'ESTADO',
    stage: 'OBJETO 001 / VASO', material: 'PLA / 0,4 MM',
  },
  en: {
    label: '/ FABRICATION / OBJECT 001',
    title: ['LAYER BY', 'LAYER.'],
    text: 'A 3D-printed object is made of hundreds of thin layers stacked with patience. My interface work follows the same logic: structure first, detail after, until the idea becomes solid.',
    hint: 'SCROLL TO PRINT ↓',
    alt: 'A vase being 3D printed layer by layer as you scroll the page.',
    layer: 'LAYER', height: 'HEIGHT', state: 'STATE',
    stage: 'OBJECT 001 / VASE', material: 'PLA / 0.4 MM',
  },
}

const shouldUseStatic = () => prefersReducedMotion() || saveDataEnabled() || !canUseWebGL()
const headerHeight = () => document.querySelector('.header')?.offsetHeight ?? 76

// Escreve o HUD direto no DOM (sem estado do React) só quando o valor muda.
function paintHud(stage, hud, progress, lang) {
  if (!stage) return
  const state = printState(progress)
  const next = {
    layer: String(state.layer).padStart(3, '0') + ' / ' + TOTAL_LAYERS,
    height: state.heightMm.toFixed(1) + ' MM',
    state: (STATUS[state.status][lang] ?? STATUS[state.status].pt),
  }
  for (const key of Object.keys(next)) {
    if (hud[key] && hud.cache[key] !== next[key]) {
      hud[key].textContent = next[key]
      hud.cache[key] = next[key]
    }
  }
  if (hud.bar) hud.bar.style.transform = 'scaleX(' + state.fraction.toFixed(3) + ')'
  stage.style.setProperty('--print-progress', state.fraction.toFixed(3))
}

/**
 * Seção "camada por camada": o scroll fixa a seção (ScrollTrigger) e "imprime"
 * um vaso em 3D de baixo para cima, de wireframe a sólido. O three.js só é
 * baixado quando a seção está perto da tela; sem WebGL, com economia de dados
 * ou com movimento reduzido, entra a imagem estática.
 */
export default function PrintedObject({ lang }) {
  const copy = COPY[lang] ?? COPY.pt
  const [mode, setMode] = useState(() => (shouldUseStatic() ? 'static' : 'poster'))
  const modeRef = useRef(mode)
  const langRef = useRef(lang)
  const sectionRef = useRef(null)
  const pinRef = useRef(null)
  const stageRef = useRef(null)
  const hostRef = useRef(null)
  const hud = useRef({ layer: null, height: null, state: null, bar: null, cache: {} })
  const sceneRef = useRef(null)
  const targetRef = useRef(modeRef.current === 'static' ? 1 : 0)
  const shownRef = useRef(targetRef.current)
  const pointerRef = useRef({ x: 0, y: 0 })

  // Fixa a seção e converte o scroll em progresso de 0 a 1.
  useEffect(() => {
    if (modeRef.current === 'static') return undefined
    const media = gsap.matchMedia()
    media.add({ wide: '(min-width: 901px)', narrow: '(max-width: 900px)' }, context => {
      const wide = Boolean(context.conditions && context.conditions.wide)
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: () => 'top top+=' + headerHeight(),
        end: () => '+=' + Math.round(window.innerHeight * (wide ? 1.7 : 1.3)),
        pin: pinRef.current,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: self => { targetRef.current = self.progress },
        onRefresh: self => { targetRef.current = self.progress },
      })
    })
    return () => media.revert()
  }, [])

  // Carrega a cena sob demanda e anima só enquanto a seção está perto da tela.
  useEffect(() => {
    if (modeRef.current === 'static') return undefined
    const section = sectionRef.current
    const stage = stageRef.current
    let raf = 0
    let running = false
    let visible = false
    let cancelled = false
    let loading = false

    const frame = time => {
      const target = targetRef.current
      let shown = shownRef.current + (target - shownRef.current) * 0.12
      if (Math.abs(target - shown) < 0.0005) shown = target
      shownRef.current = shown
      paintHud(stage, hud.current, shown, langRef.current)
      sceneRef.current?.render(shown, time, pointerRef.current)
      raf = requestAnimationFrame(frame)
    }
    const play = () => {
      if (running || document.hidden) return
      running = true
      raf = requestAnimationFrame(frame)
    }
    const pause = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    const load = () => {
      if (loading || sceneRef.current) return
      loading = true
      import('../lib/printScene.js')
        .then(({ createPrintScene }) => {
          if (cancelled) return
          const scene = createPrintScene(hostRef.current, {
            onContextLost: () => {
              sceneRef.current?.dispose()
              sceneRef.current = null
              modeRef.current = 'poster'
              setMode('poster')
            },
          })
          sceneRef.current = scene
          modeRef.current = '3d'
          setMode('3d')
        })
        .catch(() => { loading = false }) // sem 3D, a imagem estática segue acompanhando o scroll
    }

    const observer = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting)
      if (visible) { load(); play() } else pause()
    }, { rootMargin: '600px 0px' })
    observer.observe(section)

    const resizeObserver = new ResizeObserver(() => sceneRef.current?.resize())
    resizeObserver.observe(hostRef.current)

    const onVisibility = () => { if (document.hidden) pause(); else if (visible) play() }
    document.addEventListener('visibilitychange', onVisibility)

    const onPointer = event => {
      const rect = stage.getBoundingClientRect()
      pointerRef.current.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2
      pointerRef.current.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2
    }
    const onLeave = () => { pointerRef.current.x = 0; pointerRef.current.y = 0 }
    if (hasFinePointer()) {
      stage.addEventListener('pointermove', onPointer, { passive: true })
      stage.addEventListener('pointerleave', onLeave)
    }

    return () => {
      cancelled = true
      pause()
      observer.disconnect()
      resizeObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      stage.removeEventListener('pointermove', onPointer)
      stage.removeEventListener('pointerleave', onLeave)
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [])

  // Idioma e modo: repinta o HUD (também cobre o modo estático, sem loop).
  useEffect(() => {
    langRef.current = lang
    paintHud(stageRef.current, hud.current, shownRef.current, lang)
  }, [lang, mode])

  return (
    <section className="print-layers" id="layers" ref={sectionRef} data-mode={mode} aria-labelledby="layers-title">
      <div className="print-layers-pin" ref={pinRef}>
        <div className="shell print-layers-grid">
          <div className="print-layers-copy">
            <span className="eyebrow">{copy.label}</span>
            <h2 id="layers-title" className="print-layers-title">
              {copy.title.map(line => <span key={line}>{line}</span>)}
            </h2>
            <p className="print-layers-text">{copy.text}</p>
            <dl className="print-hud" aria-hidden="true">
              <div><dt>{copy.layer}</dt><dd ref={element => { hud.current.layer = element }} /></div>
              <div><dt>{copy.height}</dt><dd ref={element => { hud.current.height = element }} /></div>
              <div><dt>{copy.state}</dt><dd ref={element => { hud.current.state = element }} /></div>
            </dl>
            <div className="print-bar" aria-hidden="true"><i ref={element => { hud.current.bar = element }} /></div>
            <span className="print-hint">{copy.hint}</span>
          </div>
          <figure className="print-stage" ref={stageRef} role="img" aria-label={copy.alt}>
            <div className="print-stage-host" ref={hostRef} />
            <div className="print-fallback" aria-hidden="true">
              <img src="/print-vase.svg" alt="" width="400" height="500" decoding="async" />
            </div>
            <span className="print-corner print-corner-tl">{copy.stage}</span>
            <span className="print-corner print-corner-tr">{copy.material}</span>
          </figure>
        </div>
      </div>
    </section>
  )
}
