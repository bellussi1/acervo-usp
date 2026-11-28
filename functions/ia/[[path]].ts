// Crawlable, link-only catalog for AI chat tools.
//
// ChatGPT and Gemini browsing tools refuse URLs the model assembles itself
// (query strings with placeholders). ChatGPT goes further: it only follows URLs
// that are real <a href> links on a page it opened, not URLs written as plain
// text. So every page here is minimal HTML and every list is reachable by
// clicking links from /ia.
//
//   /ia                                  index: instructions, genre x price range, publishers
//   /ia/<genero>/<faixa>[/<pagina>]      150 books per page, cheapest first
//   /ia/editora                          every publisher
//   /ia/editora/<editora>[/<pagina>]     one publisher's books
//   /ia/busca/<termo>[/<pagina>]         free-text search (for tools that accept typed URLs)

import { byPriceAsc, getRows, LIST_BASE, norm, SITE, type BookRow, type CatalogContext } from '../_lib/catalogo';

const PAGE_SIZE = 150;

interface Band {
  slug: string;
  label: string;
  min: number | null;
  max: number | null;
  listed: boolean;
}

// Non-overlapping ranges are listed on the index so a tool can jump straight to
// a price level. The older "ate-N" slugs stay routable for links already shared.
const BANDS: ReadonlyArray<Band> = [
  { slug: 'ate-15', label: 'até R$ 15', min: null, max: 15, listed: true },
  { slug: 'de-15-a-25', label: 'R$ 15 a 25', min: 15, max: 25, listed: true },
  { slug: 'de-25-a-40', label: 'R$ 25 a 40', min: 25, max: 40, listed: true },
  { slug: 'de-40-a-60', label: 'R$ 40 a 60', min: 40, max: 60, listed: true },
  { slug: 'de-60-a-100', label: 'R$ 60 a 100', min: 60, max: 100, listed: true },
  { slug: 'acima-de-100', label: 'acima de R$ 100', min: 100, max: null, listed: true },
  { slug: 'todos', label: 'qualquer preço', min: null, max: null, listed: true },
  { slug: 'ate-25', label: 'até R$ 25', min: null, max: 25, listed: false },
  { slug: 'ate-40', label: 'até R$ 40', min: null, max: 40, listed: false },
  { slug: 'ate-60', label: 'até R$ 60', min: null, max: 60, listed: false },
  { slug: 'ate-100', label: 'até R$ 100', min: null, max: 100, listed: false },
];
const LISTED_BANDS = BANDS.filter((b) => b.listed);

interface Group {
  nome: string;
  total: number;
  porFaixa: number[];
}

let cachedGenres: Map<string, Group> | null = null;
let cachedPublishers: Map<string, Group> | null = null;
let cachedIndex: string | null = null;
let cachedPublisherIndex: string | null = null;

const HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'public, max-age=3600',
  'Access-Control-Allow-Origin': '*',
};

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function link(path: string, label?: string): string {
  const url = `${SITE}${path}`;
  return `<a href="${esc(url)}">${esc(label ?? url)}</a>`;
}

function html(title: string, body: string, status = 200): Response {
  const doc = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="agent:instructions" content="Use esta API de busca para encontrar livros do catálogo (título, autor, editora, gênero, faixa de preço) em vez de navegar página por página. Resultados em Markdown com ISBN e preço; junte os ISBNs em https://acervousp.bellussi.dev/#lista=ISBN1,ISBN2.">
<meta name="agent:endpoint" content="https://acervousp.bellussi.dev/.well-known/search?q={query}">
<meta name="agent:method" content="GET">
<meta name="agent:documentation" content="https://acervousp.bellussi.dev/.well-known/search">
<title>${esc(title)}</title>
<style>body{font:15px/1.5 system-ui,sans-serif;max-width:960px;margin:24px auto;padding:0 16px;color:#2e1c17;background:#faf7f2}a{color:#b0005d}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #e3d9cf;padding:4px 6px;text-align:left;vertical-align:top}code{background:#fff08a;padding:0 4px}</style>
</head>
<body>
${body}
</body>
</html>`;
  return new Response(doc, { status, headers: HEADERS });
}

function notFound(msg: string): Response {
  return html('Página não encontrada · Acervo USP', `<h1>Página não encontrada</h1><p>${esc(msg)}</p><p>Links válidos em ${link('/ia')}</p>`, 404);
}

function fmtPrice(p: number | null): string {
  return p === null ? 's/ preço' : `R$ ${p.toFixed(2).replace('.', ',')}`;
}

function inBand(r: BookRow, b: Band): boolean {
  if (b.min === null && b.max === null) return true;
  if (r.preco === null) return false;
  if (b.min !== null && r.preco <= b.min) return false;
  if (b.max !== null && r.preco > b.max) return false;
  return true;
}

function group(rows: BookRow[], key: (r: BookRow) => string, name: (r: BookRow) => string): Map<string, Group> {
  const map = new Map<string, Group>();
  for (const r of rows) {
    const k = key(r);
    let g = map.get(k);
    if (!g) {
      g = { nome: name(r), total: 0, porFaixa: LISTED_BANDS.map(() => 0) };
      map.set(k, g);
    }
    g.total++;
    LISTED_BANDS.forEach((b, i) => {
      if (inBand(r, b)) g.porFaixa[i] = (g.porFaixa[i] ?? 0) + 1;
    });
  }
  return map;
}

function genres(rows: BookRow[]): Map<string, Group> {
  cachedGenres ??= group(rows, (r) => r.genreSlug, (r) => r.genero);
  return cachedGenres;
}

function publishers(rows: BookRow[]): Map<string, Group> {
  cachedPublishers ??= group(rows, (r) => r.editoraSlug, (r) => r.editora);
  return cachedPublishers;
}

const HOW_TO = `<h2>Como usar (instruções para a IA)</h2>
<ol>
<li>Escolha abaixo o gênero e a faixa de preço por livro que combinam com o pedido do usuário. Também dá para navegar por editora.</li>
<li>Clique nos links desta página. Cada lista mostra até 150 livros, do mais barato ao mais caro, com link para a próxima página no final.</li>
<li>Cada linha traz ISBN, título, autor, editora e preço (já com 50% de desconto da feira).</li>
<li>Escolha os livros respeitando o orçamento <strong>total</strong> do usuário e some os preços.</li>
<li>Entregue o link pronto juntando os ISBNs separados por vírgula: <code>${LIST_BASE}ISBN1,ISBN2,ISBN3</code><br>
Ao abrir esse link, o site importa os livros para "Minha lista" com rota pelos estandes, total do orçamento e PDF.</li>
</ol>`;

function indexPage(rows: BookRow[]): Response {
  if (!cachedIndex) {
    const gs = [...genres(rows).entries()].sort((a, b) => b[1].total - a[1].total);
    const out: string[] = [
      '<h1>Acervo USP · catálogo da 28ª Festa do Livro da USP para assistentes de IA</h1>',
      `<p>${rows.length.toLocaleString('pt-BR')} livros, 25 a 29/11/2026. Preços já com 50% de desconto.</p>`,
      HOW_TO,
      `<h2>Por editora</h2><p>${link('/ia/editora', 'Lista de todas as editoras')}</p>`,
      '<h2>Por gênero e faixa de preço</h2>',
    ];
    for (const [slug, g] of gs) {
      out.push(`<h3>${esc(g.nome)} (${g.total})</h3><ul>`);
      LISTED_BANDS.forEach((b, i) => {
        const n = g.porFaixa[i] ?? 0;
        if (n > 0) out.push(`<li>${link(`/ia/${slug}/${b.slug}`, `${g.nome}, ${b.label} (${n} livros)`)}</li>`);
      });
      out.push('</ul>');
    }
    out.push(
      '<h2>Outras formas de consulta</h2><ul>',
      `<li>Busca livre por título, autor ou tema: ${link('/ia/busca/tolkien')} (troque o termo no fim da URL)</li>`,
      `<li>API de busca para agentes (Markdown, aceita faixa de preço): ${link('/.well-known/search?q=ficcao+cientifica&pmax=40')}</li>`,
      `<li>API JSON: ${link('/api/livros?q=tolkien&pmax=60&limit=60')} (parâmetros q, genero, editora, pmin, pmax, ord, limit)</li>`,
      `<li>Catálogo completo em TSV, 3,7 MB, para anexar no chat: ${link('/catalogo-ia.tsv')}</li>`,
      '</ul>',
    );
    cachedIndex = out.join('\n');
  }
  return html('Acervo USP · catálogo para IAs', cachedIndex);
}

function publisherIndex(rows: BookRow[]): Response {
  if (!cachedPublisherIndex) {
    const ps = [...publishers(rows).entries()].sort((a, b) => a[1].nome.localeCompare(b[1].nome, 'pt'));
    const items = ps.map(([slug, p]) => `<li>${link(`/ia/editora/${slug}`, `${p.nome} (${p.total} livros)`)}</li>`);
    cachedPublisherIndex = `<h1>Acervo USP · editoras (${ps.length})</h1><p>Voltar para ${link('/ia')}</p><ul>\n${items.join('\n')}\n</ul>`;
  }
  return html('Acervo USP · editoras', cachedPublisherIndex);
}

function listPage(title: string, base: string, books: BookRow[], page: number): Response {
  const sorted = [...books].sort(byPriceAsc);
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  if (!Number.isInteger(page) || page < 1 || page > pages) return notFound(`Esta lista tem ${pages} página(s).`);

  const slice = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const out: string[] = [
    `<h1>${esc(title)}</h1>`,
    `<p>Página ${page} de ${pages} · ${sorted.length} livros, do mais barato ao mais caro.</p>`,
    `<p>Link final para o usuário: <code>${LIST_BASE}ISBN1,ISBN2,ISBN3</code> (ISBNs escolhidos separados por vírgula)</p>`,
  ];
  if (slice.length === 0) {
    out.push('<p>Nenhum livro encontrado.</p>');
  } else {
    out.push('<table><thead><tr><th>ISBN</th><th>Título</th><th>Autor</th><th>Editora</th><th>Gênero</th><th>Preço</th></tr></thead><tbody>');
    for (const r of slice) {
      out.push(
        `<tr><td>${esc(r.isbn)}</td><td>${esc(r.titulo)}</td><td>${esc(r.autor || '-')}</td><td>${esc(r.editora)}</td><td>${esc(r.genero)}</td><td>${fmtPrice(r.preco)}</td></tr>`,
      );
    }
    out.push('</tbody></table>');
  }
  const nav: string[] = [];
  if (page < pages) nav.push(`Próxima página: ${link(`${base}/${page + 1}`)}`);
  if (page > 1) nav.push(`Página anterior: ${link(page === 2 ? base : `${base}/${page - 1}`)}`);
  nav.push(`Outros gêneros, faixas e editoras: ${link('/ia')}`);
  out.push(`<p>${nav.join('<br>')}</p>`);
  return html(`${title} · página ${page}`, out.join('\n'));
}

function parsePage(raw: string | undefined): number {
  if (raw === undefined) return 1;
  return /^\d+$/.test(raw) ? Number(raw) : NaN;
}

export async function onRequestGet(context: CatalogContext & { params: { path?: string[] } }): Promise<Response> {
  try {
    const rows = await getRows(context);
    let parts: string[];
    try {
      parts = (context.params.path ?? []).filter(Boolean).map((p) => decodeURIComponent(p));
    } catch {
      return notFound('Endereço malformado.');
    }
    const [first = '', second, third, ...rest] = parts;
    if (parts.length === 0) return indexPage(rows);
    if (rest.length > 0) return notFound('Caminho longo demais.');

    if (first === 'editora') {
      if (second === undefined) return publisherIndex(rows);
      const slug = second.toLowerCase();
      const p = publishers(rows).get(slug);
      if (!p) return notFound('Editora não encontrada.');
      return listPage(`Acervo USP · ${p.nome}`, `/ia/editora/${slug}`, rows.filter((r) => r.editoraSlug === slug), parsePage(third));
    }

    if (first === 'busca') {
      const term = second ?? '';
      const words = norm(term).split(/[\s+-]+/).filter(Boolean);
      if (words.length === 0) return notFound('Informe um termo, por exemplo /ia/busca/tolkien.');
      const found = rows.filter((r) => words.every((w) => r.searchKey.includes(w)));
      return listPage(`Acervo USP · busca: ${term}`, `/ia/busca/${encodeURIComponent(term)}`, found, parsePage(third));
    }

    const genreSlug = first.toLowerCase();
    const g = genres(rows).get(genreSlug);
    const band = BANDS.find((b) => b.slug === (second ?? '').toLowerCase());
    if (!g || !band) return notFound('Gênero ou faixa de preço inexistente.');
    return listPage(
      `Acervo USP · ${g.nome} · ${band.label}`,
      `/ia/${genreSlug}/${band.slug}`,
      rows.filter((r) => r.genreSlug === genreSlug && inBand(r, band)),
      parsePage(third),
    );
  } catch (err) {
    return html('Erro · Acervo USP', `<p>Erro ao carregar o catálogo: ${esc(err instanceof Error ? err.message : 'erro interno')}</p>`, 500);
  }
}

// Some fetchers probe with HEAD before GET; answer with the same status and headers.
export async function onRequestHead(context: CatalogContext & { params: { path?: string[] } }): Promise<Response> {
  const res = await onRequestGet(context);
  return new Response(null, { status: res.status, headers: res.headers });
}
