import { splitWords } from '../lib/scrollMath.js'

/**
 * Texto dividido em palavras pelo próprio React (não pelo DOM), assim a troca
 * de idioma continua segura. O GSAP anima a opacidade de .scroll-word.
 * Sem JavaScript de animação, todas as palavras ficam visíveis.
 */
export default function ScrollWords({ as: Tag = 'p', text, className }) {
  const words = splitWords(text)
  return (
    <Tag className={className}>
      {words.map((word, index) => (
        <span className="scroll-word" key={index}>{word}{index < words.length - 1 ? ' ' : ''}</span>
      ))}
    </Tag>
  )
}
