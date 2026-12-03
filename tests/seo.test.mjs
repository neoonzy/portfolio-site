import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const html = readFileSync(join(root, 'index.html'), 'utf8')
const app = readFileSync(join(root, 'src', 'App.jsx'), 'utf8')

const jsonLd = (() => {
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
  assert.ok(match, 'index.html deve conter um bloco JSON-LD')
  return JSON.parse(match[1])
})()

test('JSON-LD descreve a pessoa, o site e a página, ligados por @id', () => {
  const graph = jsonLd['@graph']
  assert.equal(jsonLd['@context'], 'https://schema.org')
  assert.ok(Array.isArray(graph), '@graph deve ser uma lista')
  const byType = Object.fromEntries(graph.map((node) => [node['@type'], node]))
  assert.equal(byType.Person.name, 'Luis Eduardo Lustosa Brito')
  assert.equal(byType.WebSite.publisher['@id'], '#person')
  assert.equal(byType.ProfilePage.about['@id'], '#person')
  assert.equal(byType.ProfilePage.isPartOf['@id'], '#website')
})

test('sameAs usa apenas perfis públicos já presentes no site', () => {
  const person = jsonLd['@graph'].find((node) => node['@type'] === 'Person')
  assert.deepEqual(person.sameAs, [
    'https://github.com/neoonzy',
    'https://www.behance.net/lustosabr',
    'https://www.instagram.com/neoonzy/',
    'http://lattes.cnpq.br/2980803847545519',
  ])
  for (const url of person.sameAs) assert.ok(app.includes(url), `App.jsx deve conter ${url}`)
})

test('nenhuma URL canônica de produção foi inventada', () => {
  // O repo não registra domínio de produção; og:url, og:image e url
  // absoluto no JSON-LD só entram quando esse domínio for conhecido.
  assert.ok(!html.includes('property="og:url"'), 'sem og:url sem domínio conhecido')
  assert.ok(!html.includes('property="og:image"'), 'sem og:image sem URL absoluta conhecida')
  assert.ok(!JSON.stringify(jsonLd).includes('"url"'), 'JSON-LD sem url inventada')
})

test('metadados básicos de descoberta estão presentes', () => {
  for (const tag of [
    'name="author"',
    'name="robots" content="index, follow"',
    'property="og:site_name"',
    'name="twitter:card" content="summary"',
  ]) assert.ok(html.includes(tag), `index.html deve conter ${tag}`)
  assert.ok(existsSync(join(root, 'public', 'robots.txt')), 'public/robots.txt deve existir')
})

test('a troca de idioma atualiza a meta description, como já faz com o título', () => {
  assert.ok(app.includes("setMeta('meta[name=\"description\"]'"), 'description deve ser atualizada por idioma')
  assert.ok(app.includes("setMeta('meta[property=\"og:description\"]'"), 'og:description deve ser atualizada por idioma')
})
