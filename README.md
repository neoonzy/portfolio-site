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
