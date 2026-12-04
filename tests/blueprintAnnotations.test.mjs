import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const css = readFileSync(join(root, 'src', 'styles', 'blueprint-annotations.css'), 'utf8')
const component = readFileSync(join(root, 'src', 'components', 'BlueprintAnnotations.jsx'), 'utf8')
const preview = readFileSync(join(root, 'src', 'components', 'FloatingProjectPreview.jsx'), 'utf8')
const reader = readFileSync(join(root, 'src', 'components', 'ProjectReader.jsx'), 'utf8')
const app = readFileSync(join(root, 'src', 'App.jsx'), 'utf8')
const main = readFileSync(join(root, 'src', 'main.jsx'), 'utf8')

test('as imagens mantêm as cores: nenhum filtro preto e branco', () => {
  assert.ok(!/grayscale/.test(css), 'sem grayscale no CSS das anotações')
  assert.ok(!/sepia/.test(css), 'sem sepia')
  assert.ok(!/saturate\(\s*0/.test(css), 'sem dessaturação')
  assert.ok(css.includes('filter: none'), 'guarda explícita de filter: none nas imagens')
  assert.ok(!/grayscale/.test(preview), 'sem grayscale no preview')
  assert.ok(!/grayscale/.test(reader), 'sem grayscale no leitor')
})

test('no leitor as anotações aparecem no hover e com foco, nunca só no hover', () => {
  assert.ok(css.includes('.reader-visual .blueprint-annotations'), 'regra do visual do leitor')
  assert.ok(css.includes('opacity: 0'), 'escondidas por padrão no leitor')
  assert.ok(css.includes('.reader-visual:hover .blueprint-annotations'), 'aparecem no hover')
  assert.ok(css.includes('.reader-visual:focus-within .blueprint-annotations'), 'aparecem com foco dentro')
  assert.ok(css.includes('@media (hover: none)'), 'regra para toque')
  assert.ok(css.includes('prefers-reduced-motion: reduce'), 'respeita movimento reduzido')
  assert.ok(css.includes('transition: none'), 'movimento reduzido desliga a animação')
})

test('as anotações usam só dados reais de projects.js, nada inventado', () => {
  assert.ok(component.includes('project.category[lang]'), 'categoria real, em PT/EN')
  assert.ok(component.includes('project.tags'), 'tags reais do projeto')
  assert.ok(component.includes('padStart(2, \'0\')'), 'posição real no índice')
  assert.ok(component.includes('aria-hidden="true"'), 'decorativas para tecnologia assistiva')
  assert.ok(!/12 colunas|grid 12|escala 1:|1:50|fluxo de checkout/i.test(component), 'sem medidas ou fluxos inventados')
  assert.ok(!/20\d\d/.test(component), 'sem ano inventado')
})

test('o preview da seção 03 e o leitor renderizam as anotações', () => {
  assert.ok(preview.includes("import BlueprintAnnotations from './BlueprintAnnotations.jsx'"), 'preview importa o componente')
  assert.ok(preview.includes('<BlueprintAnnotations project={project} lang={lang}'), 'preview renderiza as anotações')
  assert.ok(reader.includes("import BlueprintAnnotations from './BlueprintAnnotations.jsx'"), 'leitor importa o componente')
  assert.ok(reader.includes('<BlueprintAnnotations project={project} lang={lang} index={index}'), 'leitor renderiza as anotações')
  assert.ok(app.includes('<FloatingProjectPreview preview={preview} lang={lang} projects={projects}'), 'App passa os projetos ao preview')
  assert.ok(main.includes("import './styles/blueprint-annotations.css'"), 'main importa o CSS')
})
