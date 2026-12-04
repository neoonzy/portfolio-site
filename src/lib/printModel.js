// Modelo da "impressão" usado pela cena 3D, pelo HUD e pelo fallback estático.
export const TOTAL_LAYERS = 220
export const TOTAL_MM = 88
export const MODEL_HEIGHT = 4.4 // unidades da cena (1 unidade = 20 mm)
export const WIRE_UNTIL = 0.12   // até aqui só existe o wireframe
export const DONE_AT = 0.9       // a partir daqui o objeto está completo

// Perfil do vaso: [raio, altura].
export const PROFILE = [
  [1.28, 0], [1.36, 0.35], [1.78, 0.9], [2.12, 1.7], [1.95, 2.5],
  [1.3, 3.3], [0.98, 3.8], [1.12, 4.2], [1.45, 4.4],
]

const clamp01 = value => Math.min(1, Math.max(0, value))
const smooth = t => t * t * (3 - 2 * t)

export function printState(progress) {
  const p = clamp01(Number.isFinite(progress) ? progress : 0)
  const t = clamp01((p - WIRE_UNTIL) / (DONE_AT - WIRE_UNTIL))
  const fraction = smooth(t)
  return {
    progress: p,
    fraction,
    layer: Math.round(fraction * TOTAL_LAYERS),
    heightMm: fraction * TOTAL_MM,
    status: t <= 0 ? 'wire' : t >= 1 ? 'done' : 'printing',
  }
}
