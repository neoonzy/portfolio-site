import test from 'node:test'
import assert from 'node:assert/strict'
import { scrambleFrame } from '../src/lib/decodeText.js'

test('devolve o texto original quando tudo já foi revelado', () => {
  assert.equal(scrambleFrame('VER PROJETOS ↗', 14), 'VER PROJETOS ↗')
})

test('preserva espaços e símbolos enquanto embaralha as letras', () => {
  assert.equal(scrambleFrame('VER PROJETOS ↗', 0, () => 0, 'X'), 'XXX XXXXXXXX ↗')
})

test('revela da esquerda para a direita', () => {
  assert.equal(scrambleFrame('ABCDE', 2, () => 0, 'X'), 'ABXXX')
})

test('nunca altera o comprimento do texto', () => {
  for (let revealed = 0; revealed <= 9; revealed += 1) {
    assert.equal(scrambleFrame('PORTFÓLIO', revealed).length, 9)
  }
})
