import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const app = readFileSync(join(root, 'src', 'App.jsx'), 'utf8')
const main = readFileSync(join(root, 'src', 'main.jsx'), 'utf8')
const reader = readFileSync(join(root, 'src', 'components', 'ProjectReader.jsx'), 'utf8')
const hero = readFileSync(join(root, 'src', 'components', 'ResponsiveHero.jsx'), 'utf8')
const cursorJs = readFileSync(join(root, 'src', 'lib', 'cursor.js'), 'utf8')
const cursorCss = readFileSync(join(root, 'src', 'styles', 'cursor.css'), 'utf8')
const transitionsJs = readFileSync(join(root, 'src', 'lib', 'transitions.js'), 'utf8')
const transitionsCss = readFileSync(join(root, 'src', 'styles', 'transitions.css'), 'utf8')

test('cursor contextual: só com mouse, com limpeza e sem tocar em campos de texto', () => {
  assert.ok(existsSync(join(root, 'src', 'lib', 'cursor.js')), 'cursor.js existe')
  assert.ok(existsSync(join(root, 'src', 'styles', 'cursor.css')), 'cursor.css existe')
  assert.ok(cursorJs.includes('shouldInitCursor'), 'a decisão de iniciar é exportada e testável')
  assert.ok(cursorJs.includes('hasFinePointer'), 'só inicia com (hover: hover) e (pointer: fine)')
  assert.ok(cursorJs.includes('prefersReducedMotion'), 'com reduced-motion o anel segue sem atraso')
  assert.ok(cursorJs.includes("aria-hidden"), 'o elemento do cursor é aria-hidden')
  assert.ok(cursorJs.includes('data-cursor'), 'o rótulo vem do atributo data-cursor')
  assert.ok(cursorJs.includes('return () => {'), 'initCursor devolve a limpeza para o useEffect')
  assert.ok(cursorJs.includes('cancelAnimationFrame'), 'a limpeza cancela o loop')
  assert.ok(cursorJs.includes("el.remove()"), 'a limpeza remove o elemento')
  assert.ok(cursorCss.includes('(hover: hover) and (pointer: fine)'), 'o CSS só esconde o cursor nativo com mouse')
  assert.ok(cursorCss.includes('cursor: none'), 'o cursor nativo some com mouse')
  assert.ok(cursorCss.includes('html.has-cursor input'), 'campos de texto mantêm o cursor nativo')
  assert.ok(cursorCss.includes('pointer-events: none'), 'o cursor não bloqueia cliques')
  assert.ok(cursorCss.includes('.cursor.has-label'), 'o estado com rótulo existe')
  assert.ok(cursorCss.includes('.cursor__label'), 'o rótulo existe')
})

test('transições: View Transitions API com fallback e reduced-motion desligado', () => {
  assert.ok(existsSync(join(root, 'src', 'lib', 'transitions.js')), 'transitions.js existe')
  assert.ok(existsSync(join(root, 'src', 'styles', 'transitions.css')), 'transitions.css existe')
  assert.ok(transitionsJs.includes('shouldUseViewTransition'), 'a decisão de animar é exportada')
  assert.ok(transitionsJs.includes('startViewTransition'), 'usa a View Transitions API')
  assert.ok(transitionsJs.includes('prefersReducedMotion'), 'com reduced-motion não anima')
  assert.ok(transitionsJs.includes('flushSync'), 'a troca do React é aplicada antes da foto do estado novo')
  assert.ok(transitionsJs.includes("viewTransitionName = 'project-hero'"), 'o elemento compartilhado recebe o nome só na hora do clique')
  assert.ok(transitionsJs.includes("style.viewTransitionName = ''"), 'o nome é limpo no fim da transição')
  assert.ok(transitionsCss.includes('@view-transition'), 'o CSS ativa a navegação por view transition')
  assert.ok(transitionsCss.includes('::view-transition-group(project-hero)'), 'o hero compartilhado tem grupo próprio')
  assert.ok(transitionsCss.includes('@media (prefers-reduced-motion: reduce)'), 'reduced-motion desliga as transições no CSS')
  assert.ok(transitionsCss.includes('animation: none !important'), 'reduced-motion desliga a animação de fato')
})

test('App liga o cursor e o leitor abre/fecha/navega com transição', () => {
  assert.ok(app.includes("import { initCursor } from './lib/cursor.js'"), 'App importa o cursor')
  assert.ok(app.includes("import { withTransition } from './lib/transitions.js'"), 'App importa as transições')
  assert.ok(app.includes('useEffect(() => initCursor(), [])'), 'o cursor inicia uma vez no App')
  assert.ok(app.includes('const openReader = (slug, event, sharedEl)'), 'abrir o leitor aceita o elemento compartilhado')
  assert.ok(app.includes('withTransition(() => {'), 'abrir/fechar/navegar passam pela transição')
  assert.ok(app.includes("window.history.pushState(null, '', readerHash(slug))"), 'o hash #projeto/<slug> continua sendo escrito')
  assert.ok(app.includes("window.history.pushState(null, '', '#projects')"), 'fechar volta para #projects')
  assert.ok(app.includes('if (opener && document.contains(opener)) opener.focus()'), 'o foco volta ao botão que abriu')
  assert.ok(app.includes('parseProjectHash'), 'o hash continua sendo lido ao voltar no navegador')
  assert.ok(reader.includes("viewTransitionName: 'project-hero'"), 'o visual do leitor é o hero compartilhado')
  assert.ok(main.includes("import './styles/cursor.css'"), 'main.jsx importa o CSS do cursor')
  assert.ok(main.includes("import './styles/transitions.css'"), 'main.jsx importa o CSS das transições')
})

test('data-cursor usa só os textos do site, em PT/EN', () => {
  assert.ok(app.includes('data-cursor={c.reader.read}'), 'botões de leitura usam LER PROJETO / READ PROJECT')
  assert.ok(app.includes('data-cursor={c.projectVisit}'), 'links de projeto usam ABRIR PROJETO / VIEW PROJECT')
  assert.ok(app.includes('data-cursor={c.galleryFallback}'), 'links do Behance usam o texto da galeria')
  assert.ok(hero.includes("data-cursor={pt ? 'VISITAR O PROJETO' : 'OPEN PROJECT'}"), 'o hero usa o texto do próprio link')
  assert.ok(!/data-cursor="(Ver projeto|View project|Arrastar|Girar 3D)"/.test(app + hero), 'nenhum rótulo inventado fora do padrão do site')
  assert.ok(app.includes("event.currentTarget.querySelector('img')"), 'o card do Mapeia compartilha a imagem com o leitor')
})
