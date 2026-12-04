import test from 'node:test'
import assert from 'node:assert/strict'
import { printState, TOTAL_LAYERS, TOTAL_MM } from '../src/lib/printModel.js'

test('começa só com o wireframe', () => {
  const state = printState(0)
  assert.equal(state.status, 'wire')
  assert.equal(state.layer, 0)
  assert.equal(state.heightMm, 0)
})

test('termina com o objeto completo', () => {
  const state = printState(1)
  assert.equal(state.status, 'done')
  assert.equal(state.layer, TOTAL_LAYERS)
  assert.equal(state.heightMm, TOTAL_MM)
})

test('a altura nunca diminui conforme o scroll avança', () => {
  let previous = -1
  for (let step = 0; step <= 100; step += 1) {
    const { heightMm } = printState(step / 100)
    assert.ok(heightMm >= previous)
    previous = heightMm
  }
})

test('valores inválidos ou fora do intervalo ficam limitados', () => {
  assert.equal(printState(-3).progress, 0)
  assert.equal(printState(9).progress, 1)
  assert.equal(printState(Number.NaN).progress, 0)
})
