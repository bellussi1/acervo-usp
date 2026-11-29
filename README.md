<div align="center">

<img src="public/og-image.png" alt="Acervo USP - Catálogo da 28ª Festa do Livro da USP" width="100%" />

# Acervo USP - 28ª Festa do Livro da USP (2026)

Catálogo unificado, gratuito e sem anúncios com **37.197 livros de 187 editoras participantes** da 28ª Festa do Livro da USP (25 a 29 de novembro de 2026, Cidade Universitária - Butantã, São Paulo - SP), já com os preços de **50% de desconto**.

[![Acessar no ar](https://img.shields.io/badge/Acessar-acervousp.bellussi.dev-D80073?style=for-the-badge)](https://acervousp.bellussi.dev/)
[![React 19](https://img.shields.io/badge/React-19-2E1C17?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-2E1C17?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite 6](https://img.shields.io/badge/Vite-6-2E1C17?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)

[**Abrir catálogo ao vivo**](https://acervousp.bellussi.dev/) · [**Resumo para IAs (`llms.txt`)**](https://acervousp.bellussi.dev/llms.txt) · [**Site oficial da feira (Edusp)**](https://festadolivro.edusp.com.br/)

</div>

---

## O que o projeto resolve

Todo ano quem vai à Festa do Livro da USP precisa abrir dezenas de PDFs diferentes publicados pelas editoras para descobrir preços e montar sua lista de compras. O **Acervo USP** indexa essas listas em um único lugar, com foco em **comparação rápida entre edições**, **planejamento de orçamento** antes do evento e **uso com uma mão no celular** durante a feira.

### Números do catálogo (`public/data.json`)

- **37.197** títulos indexados de **187** editoras participantes
- **36.747** livros com preço publicado na origem (**4.912** até R\$ 20 e **20.021** até R\$ 35)
- Mediana de **R\$ 34,50** e média de **R\$ 42,99** já considerando os **50% de desconto**

---

## Balanço da feira

Entre 25 e 29/11, o Acervo registrou cerca de **65 mil visitas**, **822 mil visualizações de página** e **2.309 exportações de listas em PDF**. As visualizações incluem navegação interna. A coleta de ações começou na noite do primeiro dia.

[**Abrir o relatório completo em PDF (12 páginas)**](assets/pos-feira-2026/acervo-usp-metricas.pdf)

<p align="center">
<a href="assets/pos-feira-2026/01.png"><img src="assets/pos-feira-2026/01.png" width="192" alt="Visitas da feira e tamanho do catálogo" /></a>
<a href="assets/pos-feira-2026/02.png"><img src="assets/pos-feira-2026/02.png" width="192" alt="O problema de comparar listas de editoras" /></a>
<a href="assets/pos-feira-2026/03.png"><img src="assets/pos-feira-2026/03.png" width="192" alt="Buscas, listas e exportações" /></a>
<a href="assets/pos-feira-2026/04.png"><img src="assets/pos-feira-2026/04.png" width="192" alt="Visitas por dia e hora" /></a>
<a href="assets/pos-feira-2026/05.png"><img src="assets/pos-feira-2026/05.png" width="192" alt="Origem das visitas registradas" /></a>
<a href="assets/pos-feira-2026/06.png"><img src="assets/pos-feira-2026/06.png" width="192" alt="Livros e editoras mais buscados" /></a>
<a href="assets/pos-feira-2026/07.png"><img src="assets/pos-feira-2026/07.png" width="192" alt="Faixas de preço dos livros adicionados" /></a>
<a href="assets/pos-feira-2026/08.png"><img src="assets/pos-feira-2026/08.png" width="192" alt="Ações registradas no site" /></a>
<a href="assets/pos-feira-2026/09.png"><img src="assets/pos-feira-2026/09.png" width="192" alt="Como assistentes montavam a lista" /></a>
<a href="assets/pos-feira-2026/10.png"><img src="assets/pos-feira-2026/10.png" width="192" alt="Busca no navegador e infraestrutura" /></a>
<a href="assets/pos-feira-2026/11.png"><img src="assets/pos-feira-2026/11.png" width="192" alt="Custo do catálogo e limites da telemetria" /></a>
<a href="assets/pos-feira-2026/12.png"><img src="assets/pos-feira-2026/12.png" width="192" alt="O que testar na próxima edição" /></a>
</p>

---

## Principais funcionalidades

- **Busca instantânea**: pesquise por título, autor, editora, selo ou ISBN (inclusive via link direto `?q=Machado`).
- **Filtros combináveis e atalhos**: gênero literário, editora com busca interna, faixa de preço (com atalhos *Até R\$ 20* / *Até R\$ 35*), ocultação de itens sem preço, ordenação (A–Z, menor preço, maior desconto), agrupamento por editora/gênero e botão **Aleatório**.
- **Comparador "Outras edições na feira"**: cards com múltiplas versões exibem a pílula **`N edições`**, e a ficha do livro lista todas as edições na feira do menor para o maior preço destacando **`Menor preço`**.
- **Minha lista & Modo Feira**:
  - Agrupamento automático por **editora (estande)** com subtotais e persistência em `localStorage`.
  - **Modo Feira** (*Todos* / *Faltam pegar*) para ocultar estandes e livros já marcados na hora.
  - Controle de **orçamento** com barra de progresso em tempo real.
  - **Download direto em PDF (A4)** gerado no cliente via `jsPDF` (carregado sob demanda em chunk separado), pronto para abrir ou imprimir no celular.
  - **Links compartilháveis compactos (`#l=...`)**: codifica qualquer lista em URLs ~6x menores usando varints `LEB128` + `Base64URL` sobre os índices do catálogo (mantendo retrocompatibilidade total com links `#lista=...`).
- **SEO, Acessibilidade, AEO/GEO e Performance**:
  - Schema.org `@graph` (`WebSite`, `WebApplication`, `Dataset`, `Event`, `FAQPage`), FAQ visível, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `llms.txt` / `llms-full.txt` e `<noscript>`.
  - Acessibilidade WCAG 2.2 (skip-link, landmarks semânticos, foco visível e `prefers-reduced-motion`).
  - Cabeçalhos CDN em `public/_headers` (`immutable` nos assets com hash e `stale-while-revalidate` em `data.json` e imagens).

---

## Estrutura do projeto

```text
acervo-usp/
├── index.html                 # Metadados SEO/OG, Schema.org @graph e fallback <noscript>
├── public/
│   ├── data.json              # Índice unificado dos 37.197 livros (cols + rows)
│   ├── _headers               # Cache-Control de CDN e cabeçalhos de segurança (Cloudflare Pages)
│   ├── robots.txt             # Regras para buscadores e crawlers de IA
│   ├── sitemap.xml            # Mapa do site
│   ├── llms.txt               # Resumo estruturado (padrão llmstxt.org)
│   ├── llms-full.txt          # Estatísticas completas de preços, gêneros e editoras
│   ├── site.webmanifest       # Manifesto PWA
│   ├── banner-28-festa.jpg    # Banner da 28ª Festa do Livro da USP
│   ├── og-image.png           # Imagem de prévia Open Graph / Twitter (1200x630)
│   └── favicon*               # Ícones SVG, PNG, ICO e Apple Touch Icon
└── src/
    ├── App.tsx                # Estado global, busca (?q=), paginação e modais
    ├── hooks/useWishlist.ts   # Persistência, orçamento e importação (#l= e #lista=)
    ├── lib/
    │   ├── catalog.ts         # Carregamento, indexação e comparação de edições
    │   ├── export.ts          # Codec compacto (#l=), cópia e PDF em A4 (jsPDF)
    │   └── format.ts          # Normalização de texto e formatação BRL
    ├── components/            # Header, Toolbar, BookCard, BookModal, FilterDrawer,
    │                          # WishlistDrawer, Pagination, Footer, CoverArt, InkBackdrop, Icons
    └── styles/                # tokens.css (design tokens) e app.css
```

---

## Desenvolvimento local

Requer **Node.js 20+** e **npm**:

```bash
npm install
npm run dev
```

Para validar tipagem TypeScript (`tsc --noEmit`) e gerar o build de produção em `dist/`:

```bash
npm run build
```

---

## Avisos importantes

- **Projeto independente**: sem vínculo com a Universidade de São Paulo (USP), com a Edusp ou com a organização oficial da feira.
- **Fonte dos dados**: extraídos dos PDFs e listas divulgadas pelas editoras participantes no site oficial ([festadolivro.edusp.com.br](https://festadolivro.edusp.com.br/)). Algumas listas trazem títulos cortados ou sem preço na origem; confirme sempre o valor final no estande.

---

<div align="center">

Desenvolvido por **[Enzo Bellussi](https://bellussi.dev/)** · Conheça também a enciclopédia gratuita **[ATLAS](https://atlas.bellussi.dev/)**

</div>
