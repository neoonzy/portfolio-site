# Luis Eduardo Lustosa — Portfolio

Portfolio de **Luis Eduardo Lustosa Brito**, designer, estudante de Sistemas de Informação no CIn/UFPE e entusiasta de prototipagem e fabricação digital.

## Identidade visual

Brutalismo minimalista editorial: paleta quase monocromática (off-white, grafite e cinzas), tipografia forte, grids estruturados, linhas finas e espaços amplos. Sem sombras rígidas, adesivos ou cards excessivamente coloridos. O site oferece português e inglês, com português como idioma padrão.

## Conteúdo

- **Sobre e formação:** UFPE, IFPI e interesses na interseção entre design, tecnologia e cultura maker.
- **Experiência:** Cincoders, Feira Agroecológica da Várzea, GREA3D, LASER, Monan e robótica educacional.
- **Projetos selecionados:** Typeee, Zumbido, Mapeia e Monan.
- **Portfólio visual:** os oito projetos incorporados do Behance que já estavam no repositório [neoonzy/portfolio](https://github.com/neoonzy/portfolio), preservando as referências originais.
- **Arquivo pessoal:** fotografia, ciclismo, jornais, som e registros do dia a dia — índice com filtros, ainda sem itens publicados; novos registros entram em `src/data/archive.js`.
- **Ferramentas e contato:** competências e canais públicos verificados.

O conteúdo profissional foi conferido com o Currículo Lattes (ID 2980803847545519) e o portfólio anterior. O site antigo do CIn não estava acessível para inspeção direta, mas os embeds originais foram recuperados do código-fonte de `neoonzy/portfolio`. Os iframes dependem da disponibilidade e política de incorporação do Behance.

## Executar localmente

Requisitos: Node.js 18+ e npm.

```bash
npm ci
npm run dev
```

Para gerar os arquivos de produção:

```bash
npm run build
npm run preview
```

## Atualização

- Projetos e referências Behance: `src/data/projects.js`
- Textos PT/EN, experiências e habilidades: `src/App.jsx`
- Paleta e estilo: `src/styles/global.css`
- SEO e metadados: `index.html`
- Arquivo pessoal (itens, tipos e como adicionar): `src/data/archive.js`

O portfólio não usa imagens genéricas nem currículo de terceiros. Para obter a versão formal do currículo, o link de contato direciona ao Lattes.

## Repaginação interativa (branch `feat/portfolio-repaginado-interativo`)

Versão repaginada a partir da main (2ca63ca), sem tocar no conteúdo nem no Portfólio Visual.

**Bibliotecas (pesquisa de dez/2026):**

- **Motion 14.14.0** (`motion`, import `motion/react`) — ex-Framer Motion, MIT, padrão declarativo para animação de UI em React 18+. Usado nos reveals de seção, na barra de progresso de leitura e no hover das linhas do índice de projetos.
- **Lenis 1.3.30** — upgrade de `^1.1.20`; a API usada em `src/lib/smoothScroll.js` não muda, então nenhum código de scroll foi alterado.
- **GSAP 3.12.5** — mantido; continua com a coreografia de scroll (hero, ScrollWords, cartas empilhadas) e o ticker do Lenis.
- Não entraram: React Spring (redundante com Motion), Anime.js v4 (sem ganho em React), AOS (v3 nunca saiu de beta).

**O que mudou:**

- `src/components/ScrollProgress.jsx` — barra fina de progresso de leitura no topo (Motion `useScroll` + `useSpring`), decorativa e ausente com movimento reduzido.
- `src/components/Marquee.jsx` + `src/styles/revamp.css` — letreiro editorial entre o hero e o Sobre, só com textos que já existem no conteúdo; animação em CSS puro (zero JS), pausa no hover e parado com movimento reduzido.
- `src/components/Reveal.jsx` — reveal ao entrar na tela (Motion `whileInView`, uma vez) aplicado aos títulos das seções 01, 02, 03, 05 e 07; com movimento reduzido vira div comum.
- `src/components/ProjectIndexRow.jsx` — linhas do índice de projetos com deslize sutil de hover (Motion, só com ponteiro fino e sem movimento reduzido); estrutura, links e teclado iguais aos de antes.
- `src/lib/revampMotion.js` — helpers puros (curva, atraso, variantes, duração do letreiro) com testes em `tests/revampMotion.test.mjs`.
- `src/App.jsx`, `src/main.jsx` (só o import do CSS) e `package.json` (Motion + Lenis).

**Acessibilidade, como sempre:** cursor nativo (nada de cursor customizado), `prefers-reduced-motion` respeitado em tudo, PT/EN, skip-link, foco visível e focus trap do leitor intactos. O Portfólio Visual não foi tocado.

**Validar localmente (atenção):** esta branch muda o `package.json`, então o `package-lock.json` precisa ser regenerado — rode `npm install` (não `npm ci`) na primeira vez:

```bash
git fetch origin
git checkout feat/portfolio-repaginado-interativo
npm install
node --test tests/revampMotion.test.mjs tests/reader.test.mjs tests/seo.test.mjs tests/archive.test.mjs tests/scrollMath.test.mjs tests/glyphPhysics.test.mjs
npm run build
npm run dev
```

No navegador: barra de progresso no topo ao rolar; letreiro entre hero e Sobre (para no hover); títulos das seções surgindo ao entrar na tela; linhas do índice deslizando 8px no hover (desktop); com movimento reduzido ativado no SO, nada disso anima e todo o conteúdo aparece direto; PT/EN, leitor de projetos (Esc, foco, navegação) e Portfólio Visual funcionando como antes.


