// Transições de página acessíveis: um realce curto (só fade) por cima da
// troca normal de estado, nunca um efeito que mova conteúdo de lugar.
//
// Regras:
// - só há transição quando o navegador tem a View Transitions API E o
//   usuário não pediu movimento reduzido (prefers-reduced-motion:
//   no-preference). Sem isso, a troca é instantânea, como sempre foi;
// - nenhum elemento recebe view-transition-name: não há morph de imagem,
//   nem cortina (clip-path), nem deslocamento de conteúdo;
// - o cursor nativo nunca é escondido nem substituído por nada aqui:
//   nenhuma informação vive só no cursor, então não há cursor customizado
//   para implementar — o cursor do sistema é o cursor do site.
//
// As funções recebem um `env` opcional para que os testes possam injetar
// `document`/`matchMedia` sem precisar de navegador.

export function shouldUseViewTransition(env = {}) {
  const doc = env.document ?? (typeof globalThis !== 'undefined' ? globalThis.document : undefined)
  if (!doc || typeof doc.startViewTransition !== 'function') return false
  const matchMedia = env.matchMedia ?? (typeof globalThis !== 'undefined' ? globalThis.matchMedia : undefined)
  if (typeof matchMedia !== 'function') return false
  return matchMedia('(prefers-reduced-motion: no-preference)').matches
}

// Executa `update` dentro de uma View Transition quando permitido; senão,
// executa direto. Devolve a transição (para aguardar `finished`, se preciso)
// ou null quando não houve transição.
export function withAccessibleTransition(update, env = {}) {
  if (typeof update !== 'function') return null
  const doc = env.document ?? (typeof globalThis !== 'undefined' ? globalThis.document : undefined)
  if (!shouldUseViewTransition(env)) {
    update()
    return null
  }
  return doc.startViewTransition(() => { update() })
}
