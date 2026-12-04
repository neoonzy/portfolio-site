// Anotações estilo blueprint sobre o visual de um projeto (seção 03).
//
// Só usa dados reais que já existem em src/data/projects.js: a categoria,
// as tags e a posição do projeto no índice. Nada aqui inventa medidas,
// fluxos, anos ou descrições.
//
// É decorativa (aria-hidden): título, categoria, papel e tags já existem
// como texto na linha do índice e no corpo do leitor — nenhuma informação
// vive só nestas anotações.
export default function BlueprintAnnotations({ project, lang, index, total }) {
  const tags = (project.tags || []).slice(0, 3)
  const position =
    typeof index === 'number' && typeof total === 'number' && index >= 0
      ? `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
      : null

  return (
    <div className="blueprint-annotations" aria-hidden="true">
      <svg className="blueprint-annotations__lines" viewBox="0 0 100 100" preserveAspectRatio="none">
        {/* Cantos de registro */}
        <path d="M1 9 V1 H9" />
        <path d="M91 1 H99 V9" />
        <path d="M1 91 V99 H9" />
        <path d="M91 99 H99 V91" />
        {/* Linha de cota horizontal, no topo */}
        <line className="is-dashed" x1="12" y1="5" x2="88" y2="5" />
        <line x1="12" y1="3" x2="12" y2="7" />
        <line x1="88" y1="3" x2="88" y2="7" />
        {/* Linha de cota vertical, à direita */}
        <line className="is-dashed" x1="95" y1="12" x2="95" y2="88" />
        <line x1="93" y1="12" x2="97" y2="12" />
        <line x1="93" y1="88" x2="97" y2="88" />
        {/* Cruz de centro */}
        <line x1="47" y1="50" x2="53" y2="50" />
        <line x1="50" y1="47" x2="50" y2="53" />
      </svg>
      {position && (
        <span className="blueprint-annotations__label blueprint-annotations__label--scale">{position}</span>
      )}
      <span className="blueprint-annotations__label blueprint-annotations__label--top">
        {project.category[lang]}
      </span>
      {tags.length > 0 && (
        <span className="blueprint-annotations__tags">
          {tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </span>
      )}
    </div>
  )
}
