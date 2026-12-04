// Funções puras das animações de scroll (testáveis sem navegador).

/** Divide um texto em palavras, ignorando espaços repetidos. */
export function splitWords(text) {
  return String(text ?? '').split(/\s+/).filter(Boolean)
}

// Cartas empilhadas da Trajetória: cada uma gruda um pouco mais abaixo da anterior.
export const STACK_BASE = 96 // px: abaixo do cabeçalho fixo
export const STACK_STEP = 16 // px de degrau entre as cartas

export function stackTop(index, base = STACK_BASE, step = STACK_STEP) {
  const safe = Number.isFinite(index) && index > 0 ? Math.floor(index) : 0
  return base + safe * step
}
