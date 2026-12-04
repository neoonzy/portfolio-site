import test from 'node:test'
import assert from 'node:assert/strict'
import { splitWords, stackTop, STACK_BASE, STACK_STEP } from '../src/lib/scrollMath.js'

test('splitWords separa por espaços e ignora repetidos', () => {
  assert.deepEqual(splitWords('  Designer,   estudante  de SI. '), ['Designer,', 'estudante', 'de', 'SI.'])
})

test('splitWords devolve lista vazia para texto vazio ou inválido', () => {
  assert.deepEqual(splitWords(''), [])
  assert.deepEqual(splitWords(undefined), [])
})

test('splitWords mantém a pontuação colada na palavra', () => {
  assert.equal(splitWords('olá, mundo!').join(' '), 'olá, mundo!')
})

test('stackTop começa na base e cresce um degrau por carta', () => {
  assert.equal(stackTop(0), STACK_BASE)
  assert.equal(stackTop(3), STACK_BASE + 3 * STACK_STEP)
})

test('stackTop ignora índices inválidos ou negativos', () => {
  assert.equal(stackTop(-2), STACK_BASE)
  assert.equal(stackTop(Number.NaN), STACK_BASE)
})
