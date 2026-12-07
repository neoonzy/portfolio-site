import { motion, useReducedMotion } from 'motion/react'
import { hasFinePointer } from '../lib/motion.js'

// Uma linha do índice de projetos (seção 03) com micro-interação Motion:
// desliza 8px para a direita no hover — só com ponteiro fino e sem
// prefers-reduced-motion. A estrutura é a mesma de antes (li > número,
// título-link externo, categoria, botão LER PROJETO): nada muda para
// teclado, leitor de tela ou toque; o movimento é só um realce.
export default function ProjectIndexRow({ project, index, lang, readLabel, onPreviewEnter, onPreviewFocus, onPreviewLeave, onOpenReader }) {
  const reduceMotion = useReducedMotion()
  const interactive = !reduceMotion && hasFinePointer()
  return (
    <motion.li
      className="project-index-item"
      whileHover={interactive ? { x: 8 } : undefined}
      whileTap={interactive ? { scale: 0.995 } : undefined}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
    >
      <span className="project-index-number" aria-hidden="true">0{index + 1}</span>
      <h3>
        <a
          className="project-preview-link"
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={event => onPreviewEnter(project, event)}
          onMouseLeave={onPreviewLeave}
          onFocus={event => onPreviewFocus(project, event)}
          onBlur={onPreviewLeave}
        >
          {project.title}
        </a>
      </h3>
      <span className="project-index-category">{project.category[lang]}</span>
      <button
        type="button"
        className="project-read-button"
        data-reader-open={project.slug}
        onClick={event => onOpenReader(project.slug, event)}
      >
        {readLabel}
      </button>
    </motion.li>
  )
}
