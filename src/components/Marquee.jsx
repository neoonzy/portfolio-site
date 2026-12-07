import { duplicateForLoop, marqueeDurationSeconds } from '../lib/revampMotion.js'

// Letreiro (marquee) editorial com os textos que já existem no conteúdo
// (nenhum texto novo é inventado aqui: os `items` vêm do App.jsx).
//
// Decisão consciente: a animação é CSS puro (`@keyframes marquee`), não
// Motion — um loop infinito de translateX não precisa de JavaScript, pesa
// zero no bundle e pausa com `:hover` e com prefers-reduced-motion pelo
// CSS. O letreiro é decorativo (aria-hidden): o mesmo texto já existe
// em outras partes da página para leitores de tela.
export default function Marquee({ items }) {
  if (!Array.isArray(items) || items.length === 0) return null
  const looped = duplicateForLoop(items)
  const duration = marqueeDurationSeconds(items)
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track" style={{ '--marquee-duration': `${duration}s` }}>
        {looped.map((item, i) => (
          <span className="marquee-item" key={i}>
            {item}
            <span className="marquee-separator"> /// </span>
          </span>
        ))}
      </div>
    </div>
  )
}
