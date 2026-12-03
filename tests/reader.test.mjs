import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import {
  neighbourIndex,
  parseProjectHash,
  projectIndex,
  readerHash,
} from '../src/lib/projectReader.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const app = readFileSync(join(root, 'src', 'App.jsx'), 'utf8')
const reader = readFileSync(join(root, 'src', 'components', 'ProjectReader.jsx'), 'utf8')
const main = readFileSync(join(root, 'src', 'main.jsx'), 'utf8')
const css = readFileSync(join(root, 'src', 'styles', 'project-reader.css'), 'utf8')

const slugs = ['typeee', 'zumbido', 'mapeia', 'monan']
const projects = slugs.map((slug) => ({ slug }))

test('parseProjectHash aceita só o hash do modo leitura', () => {
  assert.equal(parseProjectHash('#projeto/typeee'), 'typeee')
  assert.equal(parseProjectHash('#projeto/monan'), 'monan')
  assert.equal(parseProjectHash('#projects'), null)
  assert.equal(parseProjectHash('#projeto/'), null)
  assert.equal(parseProjectHash('#projeto/Typeee'), null)
  assert.equal(parseProjectHash(''), null)
  assert.equal(parseProjectHash(null), null)
})

test('readerHash é o inverso de parseProjectHash', () => {
  for (const slug of slugs) {
    assert.equal(readerHash(slug), `#projeto/${slug}`)
    assert.equal(parseProjectHash(readerHash(slug)), slug)
  }
})

test('projectIndex encontra cada projeto e devolve -1 para slug desconhecido', () => {
  assert.equal(projectIndex(projects, 'typeee'), 0)
  assert.equal(projectIndex(projects, 'monan'), 3)
  assert.equal(projectIndex(projects, 'inexistente'), -1)
  assert.equal(projectIndex(null, 'typeee'), -1)
})

test('neighbourIndex circula do primeiro ao último projeto e vice-versa', () => {
  assert.equal(neighbourIndex(0, 4, -1), 3)
  assert.equal(neighbourIndex(3, 4, 1), 0)
  assert.equal(neighbourIndex(1, 4, 1), 2)
  assert.equal(neighbourIndex(2, 4, -1), 1)
  assert.equal(neighbourIndex(0, 0, 1), -1)
  assert.equal(neighbourIndex(9, 4, 1), -1)
})

test('App.jsx integra o leitor sem mudar o link externo do título', () => {
  assert.ok(app.includes("import ProjectReader from './components/ProjectReader.jsx'"), 'App importa o leitor')
  assert.ok(app.includes('parseProjectHash'), 'App lê o hash #projeto/<slug>')
  assert.ok(app.includes('readerHash'), 'App escreve o hash ao abrir e navegar')
  assert.ok(app.includes('data-reader-open'), 'o botão LER PROJETO marca o projeto aberto')
  assert.ok(app.includes("className=\"project-preview-link\""), 'o título continua sendo o link externo')
  assert.ok(app.includes("overflow = 'hidden'"), 'a rolagem do fundo é travada com o leitor aberto')
})

test('o leitor é um diálogo acessível e não inventa conteúdo', () => {
  assert.ok(reader.includes('role="dialog"'), 'leitor tem papel de diálogo')
  assert.ok(reader.includes('aria-modal="true"'), 'leitor é modal')
  assert.ok(reader.includes("event.key === 'Escape'"), 'Escape fecha o leitor')
  assert.ok(reader.includes('project.details'), 'o texto vem de projects.js')
  assert.ok(!/unsplash|pexels|picsum|lorem/i.test(reader), 'sem imagem genérica ou texto inventado')
  assert.ok(existsSync(join(root, 'src', 'styles', 'project-reader.css')), 'o CSS do leitor existe')
  assert.ok(main.includes("import './styles/project-reader.css'"), 'main.jsx importa o CSS do leitor')
  assert.ok(css.includes('.reader-overlay'), 'o CSS define a tela cheia')
  assert.ok(css.includes('position: fixed'), 'o leitor cobre a página')
})
