import { useMemo, useState } from 'react'
import { ARCHIVE_TYPES, archiveItems } from '../data/archive.js'

const translations = {
  pt: {
    label: '06 / ARQUIVO',
    title: ['ARQUIVO', 'PESSOAL.'],
    intro: 'Fotografia, ciclismo, jornais, som e outros registros do dia a dia. Um arquivo em organização — cada registro só entra aqui quando existe de verdade.',
    filterType: 'FILTRAR POR TIPO',
    filterYear: 'FILTRAR POR ANO',
    all: 'TODOS',
    count: (shown, total) => shown === total
      ? `${total} ${total === 1 ? 'ITEM' : 'ITENS'} NO ARQUIVO`
      : `${shown} DE ${total} ${total === 1 ? 'ITEM' : 'ITENS'}`,
    emptyTitle: 'NENHUM REGISTRO PUBLICADO AINDA.',
    emptyText: 'O arquivo está sendo organizado e nenhum registro foi publicado neste site ainda. Nada aqui é preenchido com imagem genérica ou data inventada: quando um registro entrar, ele aparece com tipo, ano, origem e, quando houver, o arquivo original.',
    emptyHowTitle: 'PARA ADICIONAR UM REGISTRO',
    emptyHow: 'Coloque o arquivo em public/arquivo/ e adicione uma entrada em src/data/archive.js — o item aparece automaticamente no índice, com filtros e contagem.',
    zumbidoText: 'Enquanto isso, o arquivo vivo de cultura ciclista está no Zumbido:',
    zumbidoLink: 'ABRIR O ZUMBIDO ↗',
    itemSource: 'ORIGEM',
  },
  en: {
    label: '06 / ARCHIVE',
    title: ['PERSONAL', 'ARCHIVE.'],
    intro: 'Photography, cycling, newspapers, sound and other everyday records. An archive in progress — every record only joins when it actually exists.',
    filterType: 'FILTER BY TYPE',
    filterYear: 'FILTER BY YEAR',
    all: 'ALL',
    count: (shown, total) => shown === total
      ? `${total} ${total === 1 ? 'ITEM' : 'ITEMS'} IN THE ARCHIVE`
      : `${shown} OF ${total} ${total === 1 ? 'ITEM' : 'ITEMS'}`,
    emptyTitle: 'NO RECORDS PUBLISHED YET.',
    emptyText: 'The archive is being organized and no record has been published on this site yet. Nothing here is filled with stock images or invented dates: when a record joins, it shows its type, year, source and, when available, the original file.',
    emptyHowTitle: 'TO ADD A RECORD',
    emptyHow: 'Put the file in public/arquivo/ and add an entry in src/data/archive.js — the item shows up automatically in the index, with filters and counts.',
    zumbidoText: 'Meanwhile, the living archive of cycling culture is at Zumbido:',
    zumbidoLink: 'OPEN ZUMBIDO ↗',
    itemSource: 'SOURCE',
  },
}

const isAudio = (src) => /\.(mp3|wav|ogg)$/i.test(src)

export default function ArchiveSection({ lang }) {
  const c = translations[lang] || translations.pt
  const [typeFilter, setTypeFilter] = useState('all')
  const [yearFilter, setYearFilter] = useState('all')
  const years = useMemo(
    () => [...new Set(archiveItems.map((item) => item.year))].sort((a, b) => b - a),
    [],
  )
  const countByType = (typeId) => archiveItems.filter((item) => item.type === typeId).length
  const filtered = archiveItems.filter((item) =>
    (typeFilter === 'all' || item.type === typeFilter) &&
    (yearFilter === 'all' || item.year === yearFilter),
  )

  return (
    <section className="section archive-section" id="archive" aria-labelledby="archive-title">
      <div className="shell">
        <div className="section-heading">
          <span className="eyebrow">{c.label}</span>
          <h2 id="archive-title" className="section-title">
            {c.title.map((line) => <span key={line}>{line}<br /></span>)}
          </h2>
          <p className="section-intro">{c.intro}</p>
        </div>

        <div className="archive-filters">
          <div className="archive-filter-group" role="group" aria-label={c.filterType}>
            <span className="archive-filter-label">{c.filterType}</span>
            <div className="archive-filter-buttons">
              <button type="button" aria-pressed={typeFilter === 'all'}
                className={typeFilter === 'all' ? 'is-active' : ''}
                onClick={() => setTypeFilter('all')}>{c.all} ({archiveItems.length})</button>
              {ARCHIVE_TYPES.map((type) => (
                <button key={type.id} type="button" aria-pressed={typeFilter === type.id}
                  className={typeFilter === type.id ? 'is-active' : ''}
                  onClick={() => setTypeFilter(type.id)}>{type[lang]} ({countByType(type.id)})</button>
              ))}
            </div>
          </div>
          <div className="archive-filter-group" role="group" aria-label={c.filterYear}>
            <span className="archive-filter-label">{c.filterYear}</span>
            <div className="archive-filter-buttons">
              <button type="button" aria-pressed={yearFilter === 'all'}
                className={yearFilter === 'all' ? 'is-active' : ''}
                onClick={() => setYearFilter('all')}>{c.all} ({archiveItems.length})</button>
              {years.map((year) => (
                <button key={year} type="button" aria-pressed={yearFilter === year}
                  className={yearFilter === year ? 'is-active' : ''}
                  onClick={() => setYearFilter(year)}>{year} ({archiveItems.filter((item) => item.year === year).length})</button>
              ))}
            </div>
          </div>
        </div>

        <p className="archive-count" role="status" aria-live="polite">{c.count(filtered.length, archiveItems.length)}</p>

        {filtered.length === 0 ? (
          <div className="archive-empty">
            <h3>{c.emptyTitle}</h3>
            <p>{c.emptyText}</p>
            <p><strong>{c.emptyHowTitle} — </strong>{c.emptyHow}</p>
            <p>{c.zumbidoText} <a href="https://zumbido.cc" target="_blank" rel="noopener noreferrer">{c.zumbidoLink}</a></p>
          </div>
        ) : (
          <ol className="archive-index">
            {filtered.map((item, i) => {
              const type = ARCHIVE_TYPES.find((t) => t.id === item.type)
              return (
                <li key={item.id} className="archive-item">
                  <div className="archive-item-top">
                    <span>{String(i + 1).padStart(2, '0')} / {String(filtered.length).padStart(2, '0')}</span>
                    <span>{item.year} · {type ? type[lang] : item.type}</span>
                  </div>
                  {item.src && (isAudio(item.src)
                    ? <audio controls preload="none" src={item.src} aria-label={item.title[lang]} />
                    : <img src={item.src} loading="lazy" alt={item.alt?.[lang] || item.title[lang]} />)}
                  <h3>{item.title[lang]}</h3>
                  <p>{item.description[lang]}</p>
                  {item.source && <p className="archive-item-source">{c.itemSource}: {item.source}</p>}
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </section>
  )
}
