import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const app = readFileSync(join(root, 'src', 'App.jsx'), 'utf8')
const main = readFileSync(join(root, 'src', 'main.jsx'), 'utf8')
const css = readFileSync(join(root, 'src', 'styles', 'content-disposition.css'), 'utf8')

test('seção 03 é um índice compacto: uma linha por projeto, sem cartão', () => {
  assert.ok(app.includes('project-index-list'), 'índice compacto deve existir')
  assert.ok(app.includes('project-index-item'), 'cada projeto é uma linha do índice')
  assert.ok(app.includes('data-reader-open'), 'a linha abre o modo leitura')
  assert.ok(app.includes("className="project-preview-link""), 'o título continua sendo o link externo')
  assert.ok(!app.includes('project-grid'), 'a grade de cartões não é mais renderizada')
  assert.ok(!app.includes('project-card'), 'os cartões de projeto não são mais renderizados')
  assert.ok(!app.includes('project-details'), 'o acordeão de detalhes sai da seção 03 (vive no leitor)')
  assert.ok(!app.includes('changeProjectView'), 'a troca grade/índice sai junto com a grade')
})

test('Portfólio Visual fica intacto e o Mapeia abre o leitor', () => {
  assert.ok(app.includes("id="gallery""), 'a galeria continua com o mesmo id de navegação')
  assert.ok(app.includes('visualProjects'), 'a vitrine continua usando os trabalhos visuais')
  assert.ok(app.includes("readerHash(item.slug)"), 'o cartão do Mapeia abre o leitor pelo hash')
  assert.ok(app.includes('<ArchiveSection lang={lang} />'), 'o Arquivo não foi tocado')
})

test('Trajetória mostra 3 destaques com ver mais, e Sobre fica curto', () => {
  assert.ok(app.includes('showAllExperience'), 'a Trajetória tem estado de expandir')
  assert.ok(app.includes('c.experience.slice(0, 3)'), 'só 3 registros aparecem por padrão')
  assert.ok(app.includes('experienceMore'), 'o botão ver mais existe em PT/EN')
  assert.ok(app.includes('aria-expanded={showAllExperience}'), 'o botão anuncia o estado')
  assert.ok(!app.includes('<p>{c.aboutText2}</p>'), 'o segundo parágrafo do Sobre não é renderizado')
  assert.ok(app.includes('<ScrollWords as="p" text={c.aboutLead} />'), 'o lead do Sobre continua')
})

test('Ferramentas ficam como na main (três painéis) e o preview some no celular', () => {
  assert.ok(app.includes('skills-grid'), 'as ferramentas usam os três painéis da main')
  assert.ok(app.includes('skill-panel'), 'cada grupo é um painel')
  assert.ok(app.includes('skill-title'), 'o painel tem título com índice')
  assert.ok(app.includes('skill-tags'), 'os painéis mantêm a classe animada pelo scroll')
  assert.ok(!app.includes('skills-chips'), 'os chips compactos saem')
  assert.ok(!css.includes('skills-chips'), 'o CSS não tem mais regras de chips')
  assert.ok(css.includes('.floating-project-preview'), 'o CSS trata do preview flutuante')
  assert.ok(css.includes('(hover: none)'), 'sem hover, sem preview flutuante')
  assert.ok(css.includes('@media (max-width: 900px)'), 'há regras específicas de celular')
  assert.ok(css.includes('.gallery-grid'), 'a galeria em pilha no celular está no CSS')
  assert.ok(existsSync(join(root, 'src', 'styles', 'content-disposition.css')), 'o CSS da disposição existe')
  assert.ok(main.includes("import './styles/content-disposition.css'"), 'main.jsx importa o CSS')
})

test('modo leitura, navegação e idioma continuam intactos', () => {
  assert.ok(app.includes("import ProjectReader from './components/ProjectReader.jsx'"), 'o leitor continua importado')
  assert.ok(app.includes('parseProjectHash'), 'o hash #projeto/<slug> continua sendo lido')
  assert.ok(app.includes('readerHash'), 'o hash continua sendo escrito ao abrir e navegar')
  assert.ok(app.includes("overflow = 'hidden'"), 'a rolagem do fundo continua travada com o leitor aberto')
  assert.ok(app.includes("'gallery'"), 'a galeria continua na navegação por seções')
  assert.ok(!/unsplash|pexels|picsum|lorem/i.test(app), 'sem imagem genérica ou texto inventado')
})
