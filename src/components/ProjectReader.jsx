import { useEffect, useRef } from 'react'
import { neighbourIndex } from '../lib/projectReader.js'

// Leitor de projeto em tela cheia, no formato de uma página editorial:
// índice, categoria, título grande, descrição, sobre, atuação, tags,
// links e navegação entre projetos. Todo o conteúdo vem de projects.js;
// nada aqui inventa dados sobre os projetos.
export default function ProjectReader({ lang, projects, index, labels, onClose, onNavigate }) {
  const project = projects[index]
  const slug = project?.slug
  const headingRef = useRef(null)
  const prevIndex = neighbourIndex(index, projects.length, -1)
  const nextIndex = neighbourIndex(index, projects.length, 1)

  useEffect(() => {
    headingRef.current?.focus()
  }, [slug])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  if (!project) return null

  return (
    <div className="reader-overlay" role="dialog" aria-modal="true" aria-labelledby="reader-title"
      onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div className="reader-shell">
        <div className="reader-top">
          <span>{labels.kicker} / {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
          <button type="button" className="reader-close" onClick={onClose} aria-label={labels.close}>
            {labels.close} <span aria-hidden="true">✕</span>
          </button>
        </div>
        {project.image ? (
          <div className="reader-visual" style={{ viewTransitionName: 'project-hero' }}><img src={project.image} alt={project.title} /></div>
        ) : (
          <div className="reader-visual reader-visual--type" style={{ viewTransitionName: 'project-hero' }} aria-hidden="true"><span>{project.title}</span></div>
        )}
        <div className="reader-body">
          <span className="reader-category">{project.category[lang]}</span>
          <h2 id="reader-title" ref={headingRef} tabIndex={-1}>{project.title}</h2>
          <p className="reader-description">{project.description[lang]}</p>
          <h3 className="reader-heading">{labels.about}</h3>
          <p className="reader-details">{project.details?.[lang] || project.description[lang]}</p>
          {project.role?.[lang] && (
            <dl className="reader-facts">
              <div><dt>{labels.role}</dt><dd>{project.role[lang]}</dd></div>
            </dl>
          )}
          {project.tags?.length > 0 && (
            <div className="tags">{project.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div>
          )}
          <div className="reader-links">
            <a href={project.url} target="_blank" rel="noopener noreferrer">{labels.visit}</a>
            {project.repo && <a href={project.repo} target="_blank" rel="noopener noreferrer">{labels.source}</a>}
          </div>
          <nav className="reader-nav" aria-label={labels.nav}>
            <button type="button" onClick={() => onNavigate(projects[prevIndex].slug)}>
              <span aria-hidden="true">←</span> {labels.prev} · {projects[prevIndex].title}
            </button>
            <button type="button" onClick={() => onNavigate(projects[nextIndex].slug)}>
              {projects[nextIndex].title} · {labels.next} <span aria-hidden="true">→</span>
            </button>
          </nav>
        </div>
      </div>
    </div>
  )
}
