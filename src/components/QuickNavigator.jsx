import { Fragment, useEffect, useRef, useState } from 'react'
import { chapters } from '../data/chapters.js'
import { projects } from '../data/projects.js'

const GROUPS = [
  { id: 'sections', pt: 'SEÇÕES', en: 'SECTIONS' },
  { id: 'projects', pt: 'PROJETOS', en: 'PROJECTS' },
  { id: 'actions', pt: 'AÇÕES', en: 'ACTIONS' },
]

const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim()
const modifierKey = () => (/Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '') ? '⌘' : 'CTRL')

/**
 * Paleta de comandos: seções, projetos e ações. Abre com Ctrl/Cmd + K ou "/".
 */
export default function QuickNavigator({
  lang, links = [], gridEnabled = false,
  onGoSection, onOpenProject, onToggleLang, onToggleGrid, onCopyEmail,
}) {
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const resultsRef = useRef(null)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const pt = lang === 'pt'
  const mod = modifierKey()

  const sectionItems = chapters.map((chapter, index) => ({
    id: 'section-' + chapter.id, group: 'sections', tag: String(index + 1).padStart(2, '0'),
    label: chapter[lang], keywords: chapter.id, run: () => onGoSection?.(chapter.id),
  }))
  const projectItems = projects.map((project, index) => ({
    id: 'project-' + project.slug, group: 'projects', tag: 'P' + String(index + 1).padStart(2, '0'),
    label: project.title, keywords: [project.category[lang], ...project.tags].join(' '),
    run: () => onOpenProject?.(project.slug),
  }))
  const actionItems = [
    { id: 'action-lang', label: pt ? 'Mudar para English' : 'Switch to Português', keywords: 'idioma language lang', run: () => onToggleLang?.() },
    {
      id: 'action-grid',
      label: pt ? (gridEnabled ? 'Desligar grade do layout' : 'Ligar grade do layout') : (gridEnabled ? 'Hide layout grid' : 'Show layout grid'),
      keywords: 'grid grade layout', run: () => onToggleGrid?.(),
    },
    { id: 'action-email', label: pt ? 'Copiar e-mail' : 'Copy email', keywords: 'email contato contact mail', run: () => onCopyEmail?.() },
    ...links.map(link => ({
      id: 'link-' + link.name,
      label: (pt ? 'Abrir ' : 'Open ') + link.name.charAt(0) + link.name.slice(1).toLowerCase(),
      keywords: link.name,
      run: () => window.open(link.href, '_blank', 'noopener,noreferrer'),
    })),
  ].map((item, index) => ({ group: 'actions', tag: 'A' + String(index + 1).padStart(2, '0'), ...item }))

  const commands = [...sectionItems, ...projectItems, ...actionItems]
  const needle = normalize(query)
  const filtered = needle
    ? commands.filter(item => normalize(item.label + ' ' + (item.keywords || '')).includes(needle))
    : commands
  const activeIndex = Math.min(selected, Math.max(filtered.length - 1, 0))

  const open = () => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    setQuery('')
    setSelected(0)
    dialog.showModal()
    setIsOpen(true)
    window.requestAnimationFrame(() => inputRef.current?.focus())
  }
  const close = () => {
    if (dialogRef.current?.open) dialogRef.current.close()
    setIsOpen(false)
  }
  const runCommand = item => {
    close()
    window.requestAnimationFrame(() => item.run())
  }

  useEffect(() => {
    const handleKey = event => {
      const isCombo = event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey
      const isSlash = event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.repeat
      if (!isCombo && !isSlash) return
      const dialog = dialogRef.current
      if (!dialog) return
      const otherDialogOpen = Array.from(document.querySelectorAll('dialog[open]')).some(item => item !== dialog)
      if (otherDialogOpen) return
      if (isCombo) {
        event.preventDefault()
        if (dialog.open) {
          dialog.close()
          setIsOpen(false)
        } else open()
        return
      }
      const target = event.target
      if (target instanceof HTMLElement &&
        (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return
      if (dialog.open) return
      event.preventDefault()
      open()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  // Mantém o item destacado visível ao navegar com as setas.
  useEffect(() => {
    if (!isOpen) return
    resultsRef.current?.querySelector('button.is-highlighted')?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, filtered.length, isOpen])

  const inputKeys = event => {
    if (event.key === 'ArrowDown' && filtered.length) {
      event.preventDefault()
      setSelected(Math.min(activeIndex + 1, filtered.length - 1))
    } else if (event.key === 'ArrowUp' && filtered.length) {
      event.preventDefault()
      setSelected(Math.max(activeIndex - 1, 0))
    } else if (event.key === 'Enter' && filtered.length) {
      event.preventDefault()
      runCommand(filtered[activeIndex])
    }
  }

  return (
    <>
      <button className="quick-nav-trigger" type="button" onClick={open}
        aria-haspopup="dialog" aria-expanded={isOpen} aria-controls="quick-nav"
        title={pt ? `Paleta de comandos · / ou ${mod} K` : `Command palette · / or ${mod} K`}
        aria-label={pt ? 'Abrir paleta de comandos' : 'Open command palette'}>
        <span className="quick-nav-slash" aria-hidden="true">/</span>
        <span className="quick-nav-label">{pt ? 'BUSCAR' : 'SEARCH'}</span>
        <span className="quick-nav-label-mobile">{pt ? 'BUSCAR' : 'SEARCH'}</span>
        <span className="quick-nav-arrow" aria-hidden="true">↗</span>
      </button>
      <dialog ref={dialogRef} id="quick-nav" className="quick-nav-dialog"
        aria-label={pt ? 'Paleta de comandos' : 'Command palette'}
        onClose={() => setIsOpen(false)}
        onClick={event => { if (event.target === dialogRef.current) close() }}>
        <div className="quick-nav">
          <div className="quick-nav-top">
            <span>INDEX / 001</span>
            <span>LUIS EDUARDO — 2026</span>
            <button type="button" onClick={close} aria-label={pt ? 'Fechar paleta de comandos' : 'Close command palette'}>
              ESC <span aria-hidden="true">×</span>
            </button>
          </div>
          <div className="quick-nav-heading">
            <h2>{pt ? <>PALETA DE<span>COMANDOS.</span></> : <>COMMAND<span>PALETTE.</span></>}</h2>
            <span>{pt ? 'ÍNDICE' : 'INDEX'} / {String(commands.length).padStart(2, '0')}</span>
          </div>
          <label htmlFor="quick-nav-input" className="quick-nav-input-label">
            {pt ? 'BUSCAR SEÇÃO, PROJETO OU AÇÃO /' : 'SEARCH SECTION, PROJECT OR ACTION /'}
          </label>
          <div className="quick-nav-search">
            <span aria-hidden="true">/</span>
            <input ref={inputRef} id="quick-nav-input" type="search" value={query}
              autoComplete="off"
              onChange={event => { setQuery(event.target.value); setSelected(0) }}
              onKeyDown={inputKeys}
              placeholder={pt ? 'Digite uma seção, projeto ou ação...' : 'Type a section, project or action...'} />
            <span className="quick-nav-search-hint">↵</span>
          </div>
          <div className="quick-nav-results-heading">
            <span>{pt ? 'RESULTADOS /' : 'RESULTS /'} {String(filtered.length).padStart(2, '0')}</span>
            <span>↗</span>
          </div>
          <div className="quick-nav-results" ref={resultsRef}>
            {filtered.map((item, index) => {
              const showGroup = index === 0 || filtered[index - 1].group !== item.group
              const group = GROUPS.find(entry => entry.id === item.group)
              return (
                <Fragment key={item.id}>
                  {showGroup && <div className="quick-nav-group" role="presentation">{group[lang]}</div>}
                  <button type="button"
                    className={index === activeIndex ? 'is-highlighted' : ''}
                    onMouseEnter={() => setSelected(index)} onFocus={() => setSelected(index)}
                    onClick={() => runCommand(item)}>
                    <span>{item.tag}</span>
                    <strong>{item.label}</strong><span aria-hidden="true">↗</span>
                  </button>
                </Fragment>
              )
            })}
            {filtered.length === 0 && (
              <p role="status">{pt ? 'NENHUM RESULTADO.' : 'NO RESULTS.'}</p>
            )}
          </div>
          <div className="quick-nav-help">
            <span>{pt ? `ATALHO / “/” OU ${mod} K PARA ABRIR` : `SHORTCUT / “/” OR ${mod} K TO OPEN`}</span>
            <span>{pt ? '↑↓ SELECIONAR · ↵ EXECUTAR · ESC FECHAR' : '↑↓ SELECT · ↵ RUN · ESC CLOSE'}</span>
          </div>
        </div>
      </dialog>
    </>
  )
}
