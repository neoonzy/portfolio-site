// Helpers puros do modo leitura de projetos: sem React e sem DOM,
// para que possam ser cobertos por testes sem executar o site.

export function parseProjectHash(hash) {
  if (typeof hash !== 'string') return null
  const match = hash.match(/^#projeto\/([a-z0-9-]+)$/)
  return match ? match[1] : null
}

export function readerHash(slug) {
  return `#projeto/${slug}`
}

export function projectIndex(projects, slug) {
  if (!Array.isArray(projects)) return -1
  return projects.findIndex((project) => project.slug === slug)
}

export function neighbourIndex(index, total, direction) {
  if (!Number.isInteger(total) || total <= 0) return -1
  if (!Number.isInteger(index) || index < 0 || index >= total) return -1
  return (index + direction + total) % total
}
