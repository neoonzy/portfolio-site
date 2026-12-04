import { useEffect, useRef, useState } from 'react'
import { projects, visualProjects } from './data/projects.js'
import { parseProjectHash, projectIndex, readerHash } from './lib/projectReader.js'
import StudioPanel from './components/StudioPanel.jsx'
import FieldNotes from './components/FieldNotes.jsx'
import ResponsiveHero from './components/ResponsiveHero.jsx'
import QuickNavigator from './components/QuickNavigator.jsx'
import FloatingProjectPreview from './components/FloatingProjectPreview.jsx'
import LayoutGridOverlay from './components/LayoutGridOverlay.jsx'
import MobileSectionIndicator from './components/MobileSectionIndicator.jsx'
import ArchiveSection from './components/ArchiveSection.jsx'
import ProjectReader from './components/ProjectReader.jsx'
import { initSmoothScroll, scrollToTarget } from './lib/smoothScroll.js'
import { initMicroInteractions } from './lib/microInteractions.js'
import ScrollWords from './components/ScrollWords.jsx'
import { initHeroIntro, initScrollEffects } from './lib/scrollEffects.js'
import { flipProjectView } from './lib/flipLayout.js'

const content = {
  pt: {
    navigation: { about: 'Sobre', experience: 'Trajetória', projects: 'Projetos', notes: 'Processos', gallery: 'Design', archive: 'Arquivo', skills: 'Ferramentas', contact: 'Contato' },
    eyebrow: 'RECIFE, BRASIL  /  DESIGN + TECNOLOGIA',
    heroTop: 'OLÁ, EU SOU',
    heroName: 'LUIS EDUARDO',
    heroName2: 'LUSTOSA.',
    heroText: 'Design de interfaces, desenvolvimento web e prototipagem. Trabalho da ideia à execução, conectando tecnologia, criatividade e soluções para problemas reais.',
    heroAction: 'VER PROJETOS',
    heroSecond: 'FALAR COMIGO',
    heroSticker: 'FAÇO ACONTECER ↗',
    labelAbout: '01 / QUEM SOU',
    aboutTitle: 'SOBRE MIM.',
    aboutLead: 'Designer, estudante de Sistemas de Informação na UFPE e entusiasta da cultura maker.',
    aboutText: 'Sou de Curimatá, no Piauí, moro em Recife e trabalho na interseção entre design, desenvolvimento front-end, prototipagem 3D e comunicação. Gosto de entender o problema, desenhar uma solução e colocar a mão na massa para fazê-la existir.',
    aboutText2: 'Minha trajetória passa por robótica educacional, laboratórios de fabricação digital, sistemas embarcados e projetos de impacto social. Fora das telas, me interessam fotografia, bicicletas, música, arte de rua e agroecologia.',
    aboutStamp: 'DESIGN / CÓDIGO / OFICINA',
    based: 'DE CURIMATÁ PARA RECIFE',
    educationTitle: 'FORMAÇÃO',
    education: [
      ['2026 — ATUAL', 'Sistemas de Informação', 'Universidade Federal de Pernambuco · CIn'],
      ['2024 — 2025', 'Engenharia da Computação', 'UFPE · formação interrompida'],
      ['2021 — 2023', 'Ensino médio e formação técnica em Informática', 'Instituto Federal do Piauí · IFPI'],
    ],
    labelExperience: '02 / EXPERIÊNCIA',
    experienceTitle: 'CAMINHO\\nPERCORRIDO.',
    experienceIntro: 'Projetos, extensão e trabalho em diferentes frentes criativas e técnicas.',
    experience: [
      { date: '2026', title: 'Designer · Cincoders', place: 'Fábrica de Software · UFPE', desc: 'Design de interfaces, prototipação no Figma e colaboração em soluções digitais orientadas a impacto social.', tags: ['UI/UX', 'Figma', 'Front-end'] },
      { date: 'ATUAÇÃO ATUAL', title: 'Coordenação & ASCOM', place: 'Feira Agroecológica da Várzea', desc: 'Comunicação, conteúdo visual e articulação de uma iniciativa comunitária ligada à agroecologia.', tags: ['Comunicação', 'Design', 'Agroecologia'] },
      { date: '2024 — 2026', title: 'Monitor · GREA3D', place: 'Laboratório de Experimentação em Artefatos 3D · UFPE', desc: 'Modelagem e impressão 3D, manutenção de equipamentos, fabricação digital e apoio a atividades práticas.', tags: ['Impressão 3D', 'Prototipagem', 'Fabricação digital'] },
      { date: '2025', title: 'Secretário de Comunicação e Mídias', place: 'LASER · Liga Acadêmica de Sistemas Embarcados', desc: 'Comunicação institucional, eventos e divulgação de iniciativas em sistemas embarcados.', tags: ['Sistemas embarcados', 'Comunicação'] },
      { date: '2024 — 2025', title: 'Modelagem e prototipagem 3D', place: 'Monan · UFPE', desc: 'Criação de modelos e protótipos físicos em projeto interdisciplinar de tecnologia e impacto social.', tags: ['Modelagem 3D', 'Protótipos'] },
      { date: '2021 — 2022', title: 'Monitor de robótica educacional', place: 'Projeto de Robótica como Auxílio Educacional · IFPI', desc: 'Apoio ao ensino de robótica e atividades práticas com estudantes.', tags: ['Robótica', 'Educação'] },
    ],
    labelProjects: '03 / SELEÇÃO',
    projectsTitle: 'PROJETOS\\nNA PRÁTICA.',
    projectsIntro: 'Interfaces, iniciativas independentes e experiências que misturam o técnico e o criativo.',
    projectVisit: 'ABRIR PROJETO ↗',
    source: 'CÓDIGO ↗',
    reader: { read: 'LER PROJETO', close: 'FECHAR', kicker: 'LEITURA / PROJETO', about: 'SOBRE O PROJETO', role: 'ATUAÇÃO', prev: 'ANTERIOR', next: 'PRÓXIMO', nav: 'NAVEGAR ENTRE PROJETOS' },
    labelGallery: '05 / PORTFÓLIO VISUAL',
    galleryTitle: 'PORTFÓLIO\\nVISUAL.',
    galleryIntro: 'Seleção visual de projetos autorais e interfaces desenvolvidas. Explore os trabalhos e conheça suas aplicações.',
    galleryCard: 'TRABALHO VISUAL',
    galleryMore: 'VER TODOS NO BEHANCE ↗',
    galleryFallback: 'Abrir no Behance ↗',
    labelSkills: '07 / CAIXA DE FERRAMENTAS',
    skillsTitle: 'O QUE EU\\nUSO E FAÇO.',
    skills: [
      { title: 'INTERFACES & WEB', items: ['Figma', 'UI/UX Design', 'React', 'JavaScript', 'HTML / CSS', 'Styled Components', 'Material UI'] },
      { title: 'OFICINA & PROTÓTIPOS', items: ['Modelagem 3D', 'Fusion 360', 'SketchUp', 'Impressão 3D', 'Corte a laser', 'Arduino', 'Raspberry Pi'] },
      { title: 'CRIAÇÃO & COMUNICAÇÃO', items: ['Identidade visual', 'Fotografia', 'Produção de conteúdo', 'Diagramação', 'Comunicação de projetos'] },
    ],
    labelContact: '08 / CONTATO',
    contactTitle: 'TEM UMA IDEIA?\\nBORA FAZER.',
    contactText: 'Aberto a conversas, projetos e colaborações entre design, tecnologia, fabricação digital e iniciativas culturais.',
    emailAction: 'ME MANDA UM E-MAIL ↗',
    socialLabel: 'ME ENCONTRE POR AÍ',
    copy: 'Feito com curiosidade, código e algumas boas ideias.',
    top: 'VOLTAR AO TOPO ↑',
    cv: 'CURRÍCULO LATTES ↗',
    scroll: 'DESLIZE PARA EXPLORAR ↓',
    language: 'Mudar idioma',
    menu: 'Abrir menu',
    sourceLabel: 'Projetos do portfólio CIn',
  },
  en: {
    navigation: { about: 'About', experience: 'Journey', projects: 'Projects', notes: 'Process', gallery: 'Design', archive: 'Archive', skills: 'Toolbox', contact: 'Contact' },
    eyebrow: 'RECIFE, BRAZIL  /  DESIGN + TECHNOLOGY',
    heroTop: "HEY, I'M",
    heroName: 'LUIS EDUARDO',
    heroName2: 'LUSTOSA.',
    heroText: 'Interface design, web development and prototyping. From idea to execution, I combine technology, creativity and practical problem-solving.',
    heroAction: 'SEE PROJECTS',
    heroSecond: 'GET IN TOUCH',
    heroSticker: 'MAKING IT REAL ↗',
    labelAbout: '01 / ABOUT',
    aboutTitle: 'ABOUT ME.',
    aboutLead: 'Designer, Information Systems student at UFPE and maker culture enthusiast.',
    aboutText: 'Originally from Curimatá, Piauí, and now based in Recife, I work across design, front-end development, 3D prototyping and communication. I love understanding a challenge, designing a solution and actually building it.',
    aboutText2: 'My background includes educational robotics, fabrication labs, embedded systems and social impact initiatives. Off-screen, I am into photography, bicycles, music, street art and agroecology.',
    aboutStamp: 'DESIGN / CODE / WORKSHOP',
    based: 'FROM CURIMATÁ TO RECIFE',
    educationTitle: 'EDUCATION',
    education: [
      ['2026 — PRESENT', 'BSc in Information Systems', 'Federal University of Pernambuco · CIn'],
      ['2024 — 2025', 'Computer Engineering', 'UFPE · discontinued degree'],
      ['2021 — 2023', 'High school and technical training in IT', 'Federal Institute of Piauí · IFPI'],
    ],
    labelExperience: '02 / EXPERIENCE',
    experienceTitle: 'THE ROAD\\nSO FAR.',
    experienceIntro: 'Creative and technical work across university outreach, teams and projects.',
    experience: [
      { date: '2026', title: 'Designer · Cincoders', place: 'Software Factory · UFPE', desc: 'Interface design, Figma prototyping and collaboration on digital products focused on social impact.', tags: ['UI/UX', 'Figma', 'Front-end'] },
      { date: 'CURRENT ROLE', title: 'Coordination & Communications', place: 'Feira Agroecológica da Várzea', desc: 'Visual communication and community coordination for a local agroecology initiative.', tags: ['Communication', 'Design', 'Agroecology'] },
      { date: '2024 — 2026', title: 'Lab Monitor · GREA3D', place: '3D Artifacts Experimentation Lab · UFPE', desc: '3D modeling and printing, equipment maintenance, digital fabrication and hands-on workshops.', tags: ['3D printing', 'Prototyping', 'Digital fabrication'] },
      { date: '2025', title: 'Communications & Media Secretary', place: 'LASER · Embedded Systems Academic League', desc: 'Institutional communication, events and outreach around embedded systems.', tags: ['Embedded systems', 'Communication'] },
      { date: '2024 — 2025', title: '3D Modeling & Prototyping', place: 'Monan · UFPE', desc: 'Development of digital models and physical prototypes in a social-impact technology initiative.', tags: ['3D modeling', 'Prototypes'] },
      { date: '2021 — 2022', title: 'Educational Robotics Monitor', place: 'Educational Robotics Project · IFPI', desc: 'Teaching support and practical robotics activities with students.', tags: ['Robotics', 'Education'] },
    ],
    labelProjects: '03 / SELECTED WORK',
    projectsTitle: 'PROJECTS\\nIN ACTION.',
    projectsIntro: 'Interfaces, independent initiatives and experiments combining technical and creative practice.',
    projectVisit: 'VIEW PROJECT ↗',
    source: 'SOURCE ↗',
    reader: { read: 'READ PROJECT', close: 'CLOSE', kicker: 'READING / PROJECT', about: 'ABOUT THIS PROJECT', role: 'ROLE', prev: 'PREVIOUS', next: 'NEXT', nav: 'BROWSE PROJECTS' },
    labelGallery: '05 / VISUAL WORK',
    galleryTitle: 'SELECTED\\nVISUALS.',
    galleryIntro: 'A visual selection of independent projects and interfaces. Explore the work and its applications.',
    galleryCard: 'VISUAL PROJECT',
    galleryMore: 'ALL WORK ON BEHANCE ↗',
    galleryFallback: 'Open on Behance ↗',
    labelSkills: '07 / TOOLBOX',
    skillsTitle: 'TOOLS &\\nPRACTICE.',
    skills: [
      { title: 'INTERFACES & WEB', items: ['Figma', 'UI/UX Design', 'React', 'JavaScript', 'HTML / CSS', 'Styled Components', 'Material UI'] },
      { title: 'MAKING & PROTOTYPES', items: ['3D modeling', 'Fusion 360', 'SketchUp', '3D printing', 'Laser cutting', 'Arduino', 'Raspberry Pi'] },
      { title: 'DESIGN & COMMUNICATION', items: ['Brand identity', 'Photography', 'Content creation', 'Editorial layout', 'Project communications'] },
    ],
    labelContact: '08 / CONTACT',
    contactTitle: 'GOT AN IDEA?\\nLET’S MAKE IT.',
    contactText: 'Open to projects and collaborations across design, technology, digital fabrication and culture.',
    emailAction: 'SEND ME AN EMAIL ↗',
    socialLabel: 'FIND ME ONLINE',
    copy: 'Made with curiosity, code and a few good ideas.',
    top: 'BACK TO TOP ↑',
    cv: 'LATTES CV ↗',
    scroll: 'SCROLL TO EXPLORE ↓',
    language: 'Change language',
    menu: 'Open menu',
    sourceLabel: 'Projects from my CIn portfolio',
  },
}

const ids = ['about', 'experience', 'projects', 'notes', 'gallery', 'archive', 'skills', 'contact']
const links = [
  { name: 'GITHUB', href: 'https://github.com/neoonzy' },
  { name: 'BEHANCE', href: 'https://www.behance.net/lustosabr' },
  { name: 'INSTAGRAM', href: 'https://www.instagram.com/neoonzy/' },
  { name: 'LATTES', href: 'http://lattes.cnpq.br/2980803847545519' },
]
const email = 'luiseduardolustosab@gmail.com'
const br = (value) => value.split('\\n').map((line, i) => <span key={i}>{line}<br /></span>)

function SectionHeading({ label, title, intro }) {
  return <div className="section-heading">
    <span className="eyebrow">{label}</span>
    <h2 className="section-title">{br(title)}</h2>
    {intro && <p className="section-intro">{intro}</p>}
  </div>
}

export default function App() {
  const [lang, setLang] = useState(() => window.localStorage.getItem('luis-portfolio-language') === 'en' ? 'en' : 'pt')
  const [activeSection, setActiveSection] = useState('')
  const [emailCopied, setEmailCopied] = useState(false)
  const [gridEnabled, setGridEnabled] = useState(false)
  const [projectView, setProjectView] = useState('grid')
  const [preview, setPreview] = useState(null)
  const [readerSlug, setReaderSlug] = useState(null)
  const readerOpenerRef = useRef(null)
  const c = content[lang]
  const readerIndex = readerSlug ? projectIndex(projects, readerSlug) : -1

  // Scroll suave (Lenis + ScrollTrigger) e microinteractions (magnético, decode, wireframe).
  useEffect(() => {
    const stopScroll = initSmoothScroll()
    const stopMicro = initMicroInteractions()
    return () => { stopMicro(); stopScroll() }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'
    document.title = lang === 'pt' ? 'Luis Eduardo Lustosa — Design, Tecnologia & Fabricação Digital' : 'Luis Eduardo Lustosa — Design, Technology & Digital Fabrication'
    // A descrição também acompanha o idioma, como o título já fazia:
    // sem isso, buscadores e prévias de link sempre veriam o texto em
    // português, mesmo quando o visitante escolheu inglês.
    const description = lang === 'pt'
      ? 'Portfólio de Luis Eduardo Lustosa Brito — design UI/UX, desenvolvimento front-end, fabricação digital, prototipagem 3D, tecnologia e cultura maker em Recife.'
      : 'Portfolio of Luis Eduardo Lustosa Brito — UI/UX design, front-end development, digital fabrication, 3D prototyping, technology and maker culture in Recife.'
    const setMeta = (selector, value) => {
      const el = document.querySelector(selector)
      if (el) el.setAttribute('content', value)
    }
    setMeta('meta[name=\"description\"]', description)
    setMeta('meta[property=\"og:description\"]', description)
    setMeta('meta[name=\"twitter:description\"]', description)
    window.localStorage.setItem('luis-portfolio-language', lang)
  }, [lang])

  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) setActiveSection(entry.target.id) }), { rootMargin: '-18% 0px -65% 0px' })
    ids.forEach(id => { const el = document.getElementById(id); if (el) observer.observe(el) })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onKeyDown = event => {
      if (event.key.toLowerCase() !== 'g' || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return
      const element = event.target
      if (element instanceof HTMLElement && (element.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName))) return
      if (document.querySelector('dialog[open]')) return
      if (document.querySelector('.reader-overlay')) return
      event.preventDefault()
      setGridEnabled(value => !value)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const close = () => setPreview(null)
    window.addEventListener('scroll', close, { passive: true })
    return () => window.removeEventListener('scroll', close)
  }, [])

  // Modo leitura: o hash #projeto/<slug> abre o leitor — link direto,
  // botão voltar do navegador e navegação entre projetos passam por aqui.
  useEffect(() => {
    const syncFromHash = () => {
      const slug = parseProjectHash(window.location.hash)
      setReaderSlug(slug && projectIndex(projects, slug) !== -1 ? slug : null)
    }
    syncFromHash()
    window.addEventListener('hashchange', syncFromHash)
    return () => window.removeEventListener('hashchange', syncFromHash)
  }, [])

  useEffect(() => {
    if (!readerSlug) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [readerSlug])

  const onPreviewEnter = (project, event) => {
    // Touch devices keep the page clean and retain normal project navigation.
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    setPreview({ project, mode: 'pointer', x: event.clientX, y: event.clientY })
  }
  const onPreviewFocus = (project, event) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    setPreview({
      project,
      mode: 'focus',
      x: bounds.right,
      y: bounds.top,
      anchor: { left: bounds.left, right: bounds.right, top: bounds.top, bottom: bounds.bottom },
    })
  }
  const onPreviewLeave = () => setPreview(null)

  const openReader = (slug, event) => {
    if (event?.currentTarget) readerOpenerRef.current = event.currentTarget
    setPreview(null)
    window.history.pushState(null, '', readerHash(slug))
    setReaderSlug(slug)
  }
  const closeReader = () => {
    const opener = readerOpenerRef.current
    readerOpenerRef.current = null
    window.history.pushState(null, '', '#projects')
    setReaderSlug(null)
    if (opener && document.contains(opener)) opener.focus()
  }
  const navigateReader = (slug) => {
    window.history.pushState(null, '', readerHash(slug))
    setReaderSlug(slug)
  }

  // Usados pela paleta de comandos (Ctrl/Cmd + K).
  const goToSection = id => {
    if (readerSlug) { readerOpenerRef.current = null; setReaderSlug(null) }
    window.requestAnimationFrame(() => {
      scrollToTarget(id)
      window.history.replaceState(null, '', '#' + id)
    })
  }
  const openProjectFromPalette = slug => { readerOpenerRef.current = null; openReader(slug) }

  // Animações de scroll (GSAP): entrada do hero uma vez; o resto refaz ao trocar de idioma.
  useEffect(() => initHeroIntro(), [])
  useEffect(() => initScrollEffects(), [lang])

  // Grade <-> índice de projetos com os cartões deslizando (Flip).
  const changeProjectView = next => {
    if (next === projectView) return
    flipProjectView(() => setProjectView(next))
  }

  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(email); setEmailCopied(true); setTimeout(() => setEmailCopied(false), 2200) }
    catch { window.location.href = 'mailto:' + email }
  }

  return <>
    <a className="skip-link" href="#main">{lang === 'pt' ? 'Pular para o conteúdo' : 'Skip to content'}</a>
    <header className="header">
      <div className="shell header-inner">
        <a href="#top" className="wordmark" aria-label={lang === 'pt' ? 'Luis Eduardo Lustosa, início' : 'Luis Eduardo Lustosa, home'}>LUIS EDUARDO <span className="wordmark-caption">PORTFÓLIO / 2026</span></a>
        <nav className="navigation" id="main-navigation" aria-label={lang === 'pt' ? 'Navegação principal' : 'Main navigation'}>
          {ids.map(id => <a key={id} href={'#' + id} className={activeSection === id ? 'is-active' : ''}>{c.navigation[id]}</a>)}
        </nav>
        <div className="header-actions">
          <QuickNavigator lang={lang} links={links} gridEnabled={gridEnabled}
            onGoSection={goToSection} onOpenProject={openProjectFromPalette}
            onToggleLang={() => setLang(value => (value === 'pt' ? 'en' : 'pt'))}
            onToggleGrid={() => setGridEnabled(value => !value)} onCopyEmail={copyEmail} />
          <button type="button" className={'grid-toggle' + (gridEnabled ? ' is-on' : '')}
            aria-label={lang === 'pt' ? (gridEnabled ? 'Desligar grade de construção' : 'Ligar grade de construção') : (gridEnabled ? 'Hide layout grid' : 'Show layout grid')}
            aria-pressed={gridEnabled} title={lang === 'pt' ? 'Grade do layout · G' : 'Layout grid · G'}
            onClick={() => setGridEnabled(value => !value)}>
            <span className="grid-toggle-icon" aria-hidden="true"><i/><i/><i/><i/></span>
            <span>GRID {gridEnabled ? 'ON' : 'OFF'}</span>
          </button>
          <button type="button" className="lang-button" aria-label={c.language} onClick={() => setLang(lang === 'pt' ? 'en' : 'pt')}>{lang.toUpperCase()} <span aria-hidden="true">↔</span></button>
        </div>
      </div>
    </header>
    <MobileSectionIndicator lang={lang} />

    <main id="main">
      <ResponsiveHero lang={lang} c={c} email={email}
        onPreviewEnter={onPreviewEnter} onPreviewFocus={onPreviewFocus} onPreviewLeave={onPreviewLeave} />

      <section className="section about-section" id="about">
        <div className="shell">
          <SectionHeading label={c.labelAbout} title={c.aboutTitle} />
          <div className="about-layout">
            <div className="about-highlight">
              <span className="about-index">{c.labelAbout}</span>
              <ScrollWords as="p" text={c.aboutLead} />
              <span className="location-tag">↗ {c.based}</span>
            </div>
            <div className="about-copy">
              <p>{c.aboutText}</p>
              <p>{c.aboutText2}</p>
              <div className="about-stamp">{c.aboutStamp}</div>
            </div>
          </div>
          <div className="education">
            <h3>{c.educationTitle}</h3>
            <div className="education-list">{c.education.map(item => <div className="education-item" key={item[0]}><span>{item[0]}</span><strong>{item[1]}</strong><span>{item[2]}</span></div>)}</div>
          </div>
        </div>
      </section>

      <section className="editorial-interlude" aria-labelledby="interlude-title">
        <div className="shell">
          <span className="interlude-label">{lang === 'pt' ? 'ENTRE DISCIPLINAS / NOTA 001' : 'BETWEEN DISCIPLINES / NOTE 001'}</span>
          <h2 id="interlude-title">
            {lang === 'pt' ? <>ENTRE A <em>TELA</em> E O <em>MUNDO.</em></> : <>BETWEEN THE <em>SCREEN</em> AND THE <em>WORLD.</em></>}
          </h2>
          <span className="interlude-footer">{lang === 'pt' ? 'PROJETAR · TESTAR · FAZER EXISTIR' : 'DESIGN · TEST · MAKE IT REAL'}</span>
        </div>
      </section>


      <section className="section experience-section" id="experience">
        <div className="shell">
          <SectionHeading label={c.labelExperience} title={c.experienceTitle} intro={c.experienceIntro} />
          <div className="experience-grid">{c.experience.map((item, i) => <article className="experience-card" key={item.title}>
            <div className="card-index"><span>0{i + 1}</span><span>{item.date}</span></div>
            <h3>{item.title}</h3><p className="experience-place">{item.place}</p><p className="experience-desc">{item.desc}</p>
            <div className="tags">{item.tags.map(tag => <span className="tag" key={tag}>{tag}</span>)}</div>
          </article>)}</div>
        </div>
      </section>

      <section className="section projects-section" id="projects">
        <div className="shell">
          <SectionHeading label={c.labelProjects} title={c.projectsTitle} intro={c.projectsIntro} />
          <div className="project-view-tools">
            <span>{lang === 'pt' ? 'EXIBIÇÃO / SELECIONE UM FORMATO' : 'DISPLAY / CHOOSE A FORMAT'}</span>
            <div className="project-view-switch" role="group" aria-label={lang === 'pt' ? 'Formato de apresentação dos projetos' : 'Project presentation layout'}>
              <button type="button" aria-pressed={projectView === 'grid'} className={projectView === 'grid' ? 'is-active' : ''}
                onClick={() => changeProjectView('grid')}>{lang === 'pt' ? '▦ GRADE' : '▦ GRID'}</button>
              <button type="button" aria-pressed={projectView === 'list'} className={projectView === 'list' ? 'is-active' : ''}
                onClick={() => changeProjectView('list')}>{lang === 'pt' ? '≡ ÍNDICE' : '≡ INDEX'}</button>
            </div>
          </div>
          <div className={'project-grid' + (projectView === 'list' ? ' is-list' : '')}>{projects.map((project, i) => <article className="project-card" key={project.slug}>
            <div className="project-visual" aria-hidden="true"><div className="project-visual-top"><span>WORK / 0{i + 1}</span><span>↗</span></div>{project.image ? <img src={project.image} alt="" loading="lazy" /> : <div className="project-monogram">{project.title}</div>}<div className="visual-bottom">{project.category[lang]}</div></div>
            <div className="project-body">
              <div className="project-meta"><span>{project.category[lang]}</span><span>0{i + 1} / 0{projects.length}</span></div>
              <h3><a className="project-preview-link" href={project.url} target="_blank" rel="noopener noreferrer"
                onMouseEnter={event => onPreviewEnter(project, event)} onMouseLeave={onPreviewLeave}
                onFocus={event => onPreviewFocus(project, event)} onBlur={onPreviewLeave}>{project.title}</a></h3>
              <p>{project.description[lang]}</p>
              <div className="tags">{project.tags.map(tag => <span className="tag" key={tag}>{tag}</span>)}</div>
              <details className="project-details"><summary>{lang === 'pt' ? 'SOBRE O PROJETO' : 'ABOUT THIS PROJECT'} <span>+</span></summary><p>{project.details?.[lang] || project.description[lang]}</p><dl><div><dt>{lang === 'pt' ? 'ATUAÇÃO' : 'ROLE'}</dt><dd>{project.role?.[lang] || 'Design / desenvolvimento'}</dd></div></dl></details>
              <div className="project-links">
                <button type="button" className="project-read-button" data-reader-open={project.slug} onClick={event => openReader(project.slug, event)}>{c.reader.read}</button>
                <a href={project.url} target="_blank" rel="noreferrer">{c.projectVisit}</a>
                {project.repo && <a href={project.repo} target="_blank" rel="noreferrer">{c.source}</a>}
              </div>
            </div>
          </article>)}</div>
        </div>
      </section>

      <section className="lab-band" id="lab" aria-labelledby="lab-title">
        <div className="shell lab-band-grid">
          <div className="lab-band-copy">
            <span className="eyebrow">{lang === 'pt' ? 'EXPERIMENTE / 001' : 'EXPERIMENT / 001'}</span>
            <h2 id="lab-title">{lang === 'pt' ? <>UM POUCO DE <em>TYPEEE.</em></> : <>A TASTE OF <em>TYPEEE.</em></>}</h2>
            <p>{lang === 'pt' ? 'Um pequeno desafio de digitação para você conhecer um dos meus projetos sem sair desta página.' : 'A tiny typing challenge to get a feel for one of my projects without leaving this page.'}</p>
            <a href="#projects">{lang === 'pt' ? 'CONHECER OS PROJETOS ↗' : 'DISCOVER THE PROJECTS ↗'}</a>
          </div>
          <StudioPanel lang={lang} />
        </div>
      </section>

      <FieldNotes lang={lang} />

      <section className="section gallery-section" id="gallery">
        <div className="shell">
          <SectionHeading label={c.labelGallery} title={c.galleryTitle} intro={c.galleryIntro} />
          <div className="gallery-grid">
            {visualProjects.map((item, i) => item.kind === 'behance' ? <article className="gallery-card" key={item.id}>
              <div className="gallery-heading"><span>{c.galleryCard} / {String(i + 1).padStart(2, '0')}</span><span aria-hidden="true">↗</span></div>
              <iframe title={'Behance ' + item.id} src={'https://www.behance.net/embed/project/' + item.id + '?ilo0=1'} loading="lazy" allowFullScreen allow="clipboard-write" referrerPolicy="strict-origin-when-cross-origin" />
              <div className="gallery-footer"><span>BEHANCE · {item.id}</span><a href={'https://www.behance.net/gallery/' + item.id + '/'} target="_blank" rel="noopener noreferrer">{c.galleryFallback}</a></div>
            </article> : <a className="gallery-card gallery-mapeia" key={item.slug} href={item.url} target="_blank" rel="noopener noreferrer">
              <div className="gallery-heading"><span>{c.galleryCard} / {String(i + 1).padStart(2, '0')}</span><span aria-hidden="true">↗</span></div>
              <div className="gallery-preview"><img src={item.image} alt={item.alt[lang]} loading="lazy" /></div>
              <div className="gallery-footer"><strong>{item.title}</strong><span>{item.type[lang]} ↗</span></div>
            </a>)}
          </div>
          <a className="button button-dark gallery-all" href="https://www.behance.net/lustosabr" target="_blank" rel="noreferrer">{c.galleryMore}</a>
        </div>
      </section>

      <ArchiveSection lang={lang} />

      <section className="section skills-section" id="skills">
        <div className="shell">
          <SectionHeading label={c.labelSkills} title={c.skillsTitle} />
          <div className="skills-grid">{c.skills.map((group, i) => <article className="skill-panel" key={group.title}>
            <div className="skill-title"><span>0{i + 1} / 03</span><h3>{group.title}</h3></div>
            <div className="skill-tags">{group.items.map(item => <span key={item}>{item}</span>)}</div>
          </article>)}</div>
        </div>
      </section>

      <section className="section contact-section" id="contact">
        <div className="shell contact-grid">
          <div>
            <span className="eyebrow">{c.labelContact}</span>
            <h2 className="section-title contact-title">{br(c.contactTitle)}</h2>
            <p className="contact-description">{c.contactText}</p>
            <div className="contact-actions"><a className="button button-green" href={'mailto:' + email}>{c.emailAction}</a><button className="button button-outline-inverse" type="button" onClick={copyEmail}>{emailCopied ? (lang === 'pt' ? 'COPIADO ✓' : 'COPIED ✓') : (lang === 'pt' ? 'COPIAR E-MAIL ↗' : 'COPY EMAIL ↗')}</button><a className="button button-outline-inverse" href="http://lattes.cnpq.br/2980803847545519" target="_blank" rel="noopener noreferrer">{c.cv}</a></div>
            <p className="contact-email">{email}</p>
            <p className="contact-email" style={{ marginTop: 8 }}><a href="tel:+5589999206144" style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: 3 }} aria-label={lang === 'pt' ? 'Ligar para +55 89 99920-6144' : 'Call +55 89 99920-6144'}>+55 89 99920-6144</a></p>
          </div>
          <div className="contact-right">
            <p className="contact-identifier">LUIS EDUARDO<br />LUSTOSA</p>
            <h3>{c.socialLabel}</h3>
            {links.map(link => <a key={link.name} href={link.href} target="_blank" rel="noreferrer">{link.name}<span aria-hidden="true">↗</span></a>)}
          </div>
        </div>
      </section>
    </main>

    <LayoutGridOverlay enabled={gridEnabled} />
    <FloatingProjectPreview preview={preview} lang={lang} />
    {readerIndex !== -1 && <ProjectReader lang={lang} projects={projects} index={readerIndex}
      labels={{ ...c.reader, visit: c.projectVisit, source: c.source }}
      onClose={closeReader}
      onNavigate={navigateReader} />}

    <footer className="footer">
      <div className="shell footer-inner">
        <span>© {new Date().getFullYear()} LUIS EDUARDO LUSTOSA</span>
        <span>{lang === 'pt' ? 'DESIGN · DESENVOLVIMENTO · PROTOTIPAGEM' : 'DESIGN · DEVELOPMENT · PROTOTYPING'}</span>
        <a href="#top">{c.top}</a>
      </div>
    </footer>
  </>
}
