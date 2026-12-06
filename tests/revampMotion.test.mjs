import test from 'node:test'
import assert from 'node:assert/strict'
import {
  REVEAL_DURATION,
  REVEAL_EASE,
  REVEAL_Y,
  revealDelay,
  revealVariants,
  duplicateForLoop,
  marqueeDurationSeconds,
  marqueeAriaLabel,
} from '../src/lib/revampMotion.js'

test('revealDelay cresce um passo por índice e zera inválidos', () => {
  assert.equal(revealDelay(0), 0)
  assert.equal(revealDelay(1), 0.08)
  assert.equal(revealDelay(3), 0.24)
  assert.equal(revealDelay(2, 0.1), 0.2)
  assert.equal(revealDelay(-1), 0)
  assert.equal(revealDelay(Number.NaN), 0)
  assert.equal(revealDelay(undefined), 0)
})

test('revealDelay limita o passo a 0.2s', () => {
  assert.equal(revealDelay(1, 1), 0.2)
  assert.equal(revealDelay(1, 0), 0.08)
})

test('revealVariants esconde abaixo e revela no lugar, com a curva editorial', () => {
  const variants = revealVariants(0.16)
  assert.equal(variants.hidden.opacity, 0)
  assert.equal(variants.hidden.y, REVEAL_Y)
  assert.equal(variants.visible.opacity, 1)
  assert.equal(variants.visible.y, 0)
  assert.equal(variants.visible.transition.duration, REVEAL_DURATION)
  assert.deepEqual(variants.visible.transition.ease, REVEAL_EASE)
  assert.equal(variants.visible.transition.delay, 0.16)
})

test('revealVariants zera atraso inválido', () => {
  assert.equal(revealVariants(-1).visible.transition.delay, 0)
  assert.equal(revealVariants().visible.transition.delay, 0)
})

test('duplicateForLoop duplica a lista para o letreiro sem salto', () => {
  assert.deepEqual(duplicateForLoop(['A', 'B']), ['A', 'B', 'A', 'B'])
  assert.deepEqual(duplicateForLoop([]), [])
  assert.deepEqual(duplicateForLoop(null), [])
  assert.deepEqual(duplicateForLoop(undefined), [])
})

test('marqueeDurationSeconds é proporcional ao texto, com piso e teto', () => {
  // 28 caracteres a 28 cps = 1s, mas o piso é 12s.
  assert.equal(marqueeDurationSeconds(['a'.repeat(28)]), 12)
  // 560 caracteres a 28 cps = 20s.
  assert.equal(marqueeDurationSeconds(['a'.repeat(560)]), 20)
  // Texto enorme não passa de 60s.
  assert.equal(marqueeDurationSeconds(['a'.repeat(5600)]), 60)
  assert.equal(marqueeDurationSeconds([]), 0)
  assert.equal(marqueeDurationSeconds(['']), 0)
})

test('marqueeAriaLabel junta os itens e ignora vazios', () => {
  assert.equal(marqueeAriaLabel(['DESIGN', 'CÓDIGO']), 'DESIGN · CÓDIGO')
  assert.equal(marqueeAriaLabel(['A', '', 'B']), 'A · B')
  assert.equal(marqueeAriaLabel([]), '')
})
