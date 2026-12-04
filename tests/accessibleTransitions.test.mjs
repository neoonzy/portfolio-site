import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import {
  shouldUseViewTransition,
  withAccessibleTransition,
} from '../src/lib/accessibleTransitions.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const app = readFileSync(join(root, 'src', 'App.jsx'), 'utf8')
const reader = readFileSync(join(root, 'src', 'components', 'ProjectReader.jsx'), 'utf8')
const main = readFileSync(join(root, 'src', 'main.jsx'), 'utf8')
const css = readFileSync(join(root, 'src', 'styles', 'accessible-transitions.css'), 'utf8')
const lib = readFileSync(join(root, 'src', 'lib', 'accessibleTransitions.js'), 'utf8')

// Ambiente falso mínimo, sem navegador.
const fakeMatchMedia = (matches) => () => ({ matches })
const fakeDocument = (matches) => ({
  startViewTransition: (update) => {
    const transition = { finished: Promise.resolve() }
    // A API chama o callback para aplicar a troca de estado.
    update()
    return transition
  },
})

test('só há transição com a API e sem pedido de movimento reduzido', () => {
  assert.equal(shouldUseViewTransition({}), false, 'sem document não há transição')
  assert.equal(
    shouldUseViewTransition({ document: {}, matchMedia: fakeMatchMedia(true) }),
    false,
    'sem startViewTransition não há transição',
  )
  assert.equal(
    shouldUseViewTransition({ document: fakeDocument(true), matchMedia: fakeMatchMedia(false) }),
    false,
    'com prefers-reduced-motion: reduce não há transição',
  )
  assert.equal(
    shouldUseViewTransition({ document: fakeDocument(true), matchMedia: fakeMatchMedia(true) }),
    true,
    'com API e no-preference há transição',
  )
})

test('sem transição, a troca é instantânea e devolve null', () => {
  let ran = false
  const transition = withAccessibleTransition(() => { ran = true }, {})
  assert.equal(ran, true, 'a atualização roda direto')
  assert.equal(transition, null, 'sem transição para aguardar')
})

test('com transição, a troca passa pela API e devolve a transição', () => {
  let ran = false
  const transition = withAccessibleTransition(
    () => { ran = true },
    { document: fakeDocument(true), matchMedia: fakeMatchMedia(true) },
  )
  assert.equal(ran, true, 'a atualização roda dentro da transição')
  assert.ok(transition && typeof transition.finished.then === 'function', 'devolve a transição')
})

test('o CSS é só fade curto, sem cortina, morph ou cursor escondido', () => {
  assert.ok(css.includes('accessible-fade-out'), 'fade de saída')
  assert.ok(css.includes('accessible-fade-in'), 'fade de entrada')
  assert.ok(css.includes('200ms'), 'duração curta, no máximo 200 ms')
  assert.ok(!css.includes('clip-path'), 'sem cortina')
  assert.ok(!css.includes('view-transition-name'), 'sem morph de elemento compartilhado')
  assert.ok(!/translate|scale\(/.test(css), 'nada desliza nem muda de tamanho')
  assert.ok(!/cursor\s*:\s*none/.test(css), 'o cursor nativo nunca é escondido')
  assert.ok(css.includes('prefers-reduced-motion: reduce'), 'respeita movimento reduzido')
  assert.ok(css.includes('animation: none'), 'movimento reduzido desliga a animação')
  assert.ok(css.includes(':focus-visible'), 'foco visível nos controles do leitor')
})

test('o App usa a transição acessível e não tem cursor customizado', () => {
  assert.ok(app.includes("import { withAccessibleTransition } from './lib/accessibleTransitions.js'"), 'App importa o helper')
  assert.ok(app.includes('withAccessibleTransition'), 'abrir, fechar e navegar passam pelo helper')
  assert.ok(app.includes('flushSync'), 'a troca de estado é aplicada dentro da transição')
  assert.ok(app.includes('opener.focus()'), 'o foco volta ao botão que abriu o leitor')
  assert.ok(!app.includes('data-cursor'), 'nenhum rótulo vive só no cursor')
  assert.ok(!app.includes('initCursor'), 'nenhum cursor customizado é iniciado')
  assert.ok(!/cursor\s*:\s*none/.test(app), 'o cursor nativo nunca é escondido')
  assert.ok(main.includes("import './styles/accessible-transitions.css'"), 'main.jsx importa o CSS')
  assert.ok(!lib.includes('viewTransitionName'), 'o helper nunca nomeia elemento compartilhado')
})

test('o leitor prende o foco, fecha com Escape e continua sendo um diálogo', () => {
  assert.ok(reader.includes('role="dialog"'), 'leitor tem papel de diálogo')
  assert.ok(reader.includes('aria-modal="true"'), 'leitor é modal')
  assert.ok(reader.includes("event.key === 'Escape'"), 'Escape fecha o leitor')
  assert.ok(reader.includes("'Tab'"), 'Tab é tratada para prender o foco')
  assert.ok(reader.includes('shiftKey'), 'Shift+Tab volta ao último controle')
  assert.ok(reader.includes('querySelectorAll'), 'o foco circula entre os controles do leitor')
  assert.ok(reader.includes('headingRef.current?.focus()'), 'o foco vai para o título ao abrir')
  assert.ok(!reader.includes('viewTransitionName'), 'sem morph no leitor')
})
