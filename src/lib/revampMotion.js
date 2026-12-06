// Helpers puros da repaginação interativa (branch feat/portfolio-repaginado-interativo).
//
// Tudo aqui é função pura, sem DOM e sem importar nenhuma biblioteca de
// animação, para poder ser testado com `node --test` sem navegador.
// As bibliotecas escolhidas na pesquisa (dez/2026) são:
// - Motion 14.14.0 (`motion`, import `motion/react`): ex-Framer Motion, MIT,
//   o padrão declarativo para animação de UI em React 18+; usado em
//   Reveal, ScrollProgress e ProjectIndexRow.
// - Lenis 1.3.30: upgrade de ^1.1.20; mesma API usada em smoothScroll.js
//   (new Lenis, .on('scroll'), .scrollTo, .destroy) — nenhum código muda.
// - GSAP 3.12.5: mantido como está; continua cuidando da coreografia de
//   scroll (hero, ScrollWords, cartas empilhadas) e do Lenis via ticker.
// Não entraram: React Spring (redundante com Motion), Anime.js v4 (tween
// genérico sem ganho em React), AOS (v3 nunca saiu de beta) e Three.js
// novo (o site já tem three; nada de 3D novo nesta versão).

// Curva padrão dos reveals: saída suave, sem quique — editorial, não lúdica.
export const REVEAL_EASE = [0.22, 1, 0.36, 1]
export const REVEAL_DURATION = 0.7
export const REVEAL_Y = 24

// Atraso em segundos para o item `index` de uma sequência. Índices
// inválidos ou negativos viram 0; o passo é limitado a no máximo 0.2s
// para a sequência não arrastar.
export function revealDelay(index, step = 0.08) {
  const safeIndex = Number.isFinite(index) && index > 0 ? Math.floor(index) : 0
  const safeStep = Number.isFinite(step) && step > 0 ? Math.min(step, 0.2) : 0.08
  return Math.round(safeIndex * safeStep * 1000) / 1000
}

// Variantes do Motion para um reveal único (initial="hidden",
// whileInView="visible"). O `delay` já vem resolvido por revealDelay().
export function revealVariants(delay = 0) {
  const safeDelay = Number.isFinite(delay) && delay > 0 ? delay : 0
  return {
    hidden: { opacity: 0, y: REVEAL_Y },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: REVEAL_DURATION, ease: REVEAL_EASE, delay: safeDelay },
    },
  }
}

// Duplica a lista para o letreiro (marquee) dar a volta sem salto: a
// segunda metade é cópia exata da primeira e fica aria-hidden no componente.
export function duplicateForLoop(items) {
  if (!Array.isArray(items) || items.length === 0) return []
  return [...items, ...items]
}

// Duração do letreiro em segundos, proporcional ao tamanho do texto, para
// a velocidade de leitura ser constante qualquer que seja o idioma.
// Mínimo de 12s (não pisca) e máximo de 60s (não arrasta).
export function marqueeDurationSeconds(items, charsPerSecond = 28) {
  if (!Array.isArray(items) || items.length === 0) return 0
  const totalChars = items.reduce((sum, item) => sum + String(item ?? '').length, 0)
  if (totalChars === 0) return 0
  const cps = Number.isFinite(charsPerSecond) && charsPerSecond > 0 ? charsPerSecond : 28
  const seconds = totalChars / cps
  return Math.round(Math.min(60, Math.max(12, seconds)) * 10) / 10
}

// Texto único do letreiro para leitores de tela (o letreiro em si é
// decorativo e fica aria-hidden; isto é só o rótulo, quando preciso).
export function marqueeAriaLabel(items, separator = ' · ') {
  if (!Array.isArray(items) || items.length === 0) return ''
  return items.map((item) => String(item ?? '').trim()).filter(Boolean).join(separator)
}
