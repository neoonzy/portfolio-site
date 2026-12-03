import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { ARCHIVE_TYPES, archiveItems } from '../src/data/archive.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const app = readFileSync(join(root, 'src', 'App.jsx'), 'utf8')
const section = readFileSync(join(root, 'src', 'components', 'ArchiveSection.jsx'), 'utf8')
const chapters = readFileSync(join(root, 'src', 'data', 'chapters.js'), 'utf8')
const main = readFileSync(join(root, 'src', 'main.jsx'), 'utf8')
const dataSource = readFileSync(join(root, 'src', 'data', 'archive.js'), 'utf8')

test('tipos do arquivo cobrem fotografia, ciclismo, jornais, som e registro, em PT/EN', () => {
  assert.deepEqual(ARCHIVE_TYPES.map((t) => t.id), ['fotografia', 'ciclismo', 'jornais', 'som', 'registro'])
  for (const type of ARCHIVE_TYPES) {
    assert.ok(type.pt && type.en, `tipo ${type.id} precisa de rótulo em PT e EN`)
  }
})

test('todo item do arquivo é um registro real e verificável', () => {
  assert.ok(Array.isArray(archiveItems), 'archiveItems deve ser uma lista')
  const currentYear = new Date().getFullYear()
  for (const item of archiveItems) {
    assert.ok(item.id && typeof item.id === 'string', 'item precisa de id')
    assert.ok(ARCHIVE_TYPES.some((t) => t.id === item.type), `tipo desconhecido: ${item.type}`)
    assert.ok(Number.isInteger(item.year) && item.year >= 2000 && item.year <= currentYear, `ano inválido: ${item.year}`)
    assert.ok(item.title?.pt && item.title?.en, 'item precisa de título em PT e EN')
    assert.ok(item.description?.pt && item.description?.en, 'item precisa de descrição em PT e EN')
    if (item.src) {
      if (item.src.startsWith('/')) assert.ok(existsSync(join(root, 'public', item.src)), `arquivo local ausente: ${item.src}`)
      else assert.ok(item.src.startsWith('https://'), `src externo deve ser https: ${item.src}`)
    }
  }
})

test('nenhuma imagem genérica de banco de imagem no arquivo', () => {
  for (const source of [dataSource, section]) {
    for (const domain of ['unsplash', 'pexels', 'picsum', 'loremflickr', 'placeholder']) {
      assert.ok(!source.toLowerCase().includes(domain), `fonte genérica encontrada: ${domain}`)
    }
  }
})

test('seção Arquivo está ligada à navegação, ao índice e ao App', () => {
  assert.ok(app.includes("import ArchiveSection from './components/ArchiveSection.jsx'"), 'App.jsx deve importar ArchiveSection')
  assert.ok(app.includes('<ArchiveSection lang={lang} />'), 'App.jsx deve renderizar ArchiveSection')
  assert.ok(app.includes("'archive'"), 'ids de navegação devem incluir archive')
  assert.ok(app.includes("archive: 'Arquivo'") && app.includes("archive: 'Archive'"), 'navegação PT/EN deve ter Arquivo')
  assert.ok(chapters.includes("id: 'archive'"), 'chapters.js deve incluir archive')
  assert.ok(chapters.indexOf("id: 'gallery'") < chapters.indexOf("id: 'archive'"), 'arquivo vem depois da galeria no índice')
  assert.ok(chapters.indexOf("id: 'archive'") < chapters.indexOf("id: 'skills'"), 'arquivo vem antes de ferramentas no índice')
  assert.ok(main.includes("import './styles/archive.css'"), 'main.jsx deve importar archive.css')
})

test('filtros usam aria-pressed e a contagem é anunciada', () => {
  assert.ok(section.includes('aria-pressed'), 'filtros devem usar aria-pressed')
  assert.ok(section.includes('role="status"'), 'contagem deve ser região de status')
  assert.ok(section.includes('aria-live="polite"'), 'contagem deve ser anunciada com aria-live')
  assert.ok(section.includes('zumbido.cc'), 'estado vazio deve apontar para o Zumbido, o arquivo vivo')
})
