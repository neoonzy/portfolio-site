/**
 * ARQUIVO PESSOAL — registros do dia a dia (fotografia, ciclismo,
 * jornais, som e outros registros).
 *
 * COMO ADICIONAR UM ITEM
 * 1. Coloque o arquivo (foto, áudio...) em `public/arquivo/` com um
 *    nome curto, ex.: `public/arquivo/2026-11-pedal-varzea.jpg`.
 * 2. Adicione uma entrada em `archiveItems` abaixo, seguindo o
 *    exemplo comentado. O item aparece sozinho no índice, com filtros
 *    por tipo e por ano, contagem e, quando houver, a mídia original.
 *
 * REGRAS DO ARQUIVO
 * - Só entram registros reais, feitos ou reunidos pelo Luis (ou por
 *   colaboradores, com crédito em `source`).
 * - Nunca invente título, data, descrição ou imagem: sem o registro
 *   real, o item não entra.
 * - Não use imagens de banco de imagem nem fotos genéricas.
 * - `src` é sempre um caminho local (`/arquivo/...`) ou uma URL
 *   pública já existente no site.
 *
 * ESTADO ATUAL (2026-12-03)
 * Nenhum registro do arquivo foi publicado ainda neste repositório:
 * `public/` só guarda as imagens dos projetos (Typeee, Zumbido e
 * Mapeia), que já são usadas nas seções de projetos e não são itens
 * de arquivo. O projeto Zumbido (https://zumbido.cc) é o arquivo vivo
 * de cultura ciclista — a seção aponta para ele enquanto os registros
 * não entram aqui.
 */

// Tipos de registro do arquivo. A ordem define a ordem dos filtros.
export const ARCHIVE_TYPES = [
  { id: 'fotografia', pt: 'Fotografia', en: 'Photography' },
  { id: 'ciclismo', pt: 'Ciclismo', en: 'Cycling' },
  { id: 'jornais', pt: 'Jornais', en: 'Newspapers' },
  { id: 'som', pt: 'Som', en: 'Sound' },
  { id: 'registro', pt: 'Registro', en: 'Record' },
]

// Entradas do arquivo. Hoje: nenhuma — ver o comentário no topo.
// Exemplo de entrada (não ative sem o arquivo real em public/arquivo/):
// {
//   id: '2026-11-pedal-varzea',
//   type: 'ciclismo',
//   year: 2026,
//   title: { pt: 'Pedal na Várzea', en: 'Ride in Várzea' },
//   description: { pt: '...', en: '...' },
//   src: '/arquivo/2026-11-pedal-varzea.jpg',
//   alt: { pt: '...', en: '...' },
//   source: 'Luis Eduardo',
// }
export const archiveItems = []
