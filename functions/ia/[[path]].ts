// Crawlable, link-only catalog for AI chat tools.
//
// ChatGPT and Gemini browsing tools refuse URLs the model assembles itself
// (query strings with placeholders): they only open URLs that appear literally
// in the conversation or in a page they already opened. So every list here is
// reachable by following literal links from /ia, with no query string.
//
//   /ia                              index: instructions + every genre x price band
//   /ia/<genero>/<faixa>             first page, cheapest first
//   /ia/<genero>/<faixa>/<pagina>    next pages

import { byPriceAsc, getRows, LIST_BASE, SITE, type BookRow, type CatalogContext } from '../_lib/catalogo';

const PAGE_SIZE = 150;
const BANDS: ReadonlyArray<{ slug: string; label: string; max: number | null }> = [
  { slug: 'ate-15', label: 'até R$ 15', max: 15 },
  { slug: 'ate-25', label: 'até R$ 25', max: 25 },
  { slug: 'ate-40', label: 'até R$ 40', max: 40 },
  { slug: 'ate-60', label: 'até R$ 60', max: 60 },
  { slug: 'ate-100', label: 'até R$ 100', max: 100 },
  { slug: 'todos', label: 'qualquer preço', max: null },
];

const HEADERS = {
  'Content-Type': 'text/plain; charset=utf-8',
  'Cache-Control': 'public, max-age=3600',
  'Access-Control-Allow-Origin': '*',
  'X-Robots-Tag': 'noindex, follow',
};

function text(body: string, status = 200): Response {
  return new Response(body, { status, headers: HEADERS });
}

function fmtPrice(p: number | null): string {
  return p === null ? 's/ preço' : `R$ ${p.toFixed(2).replace('.', ',')}`;
}

interface Genre {
  nome: string;
  total: number;
  porFaixa: number[];
}

let cachedGenres: Map<string, Genre> | null = null;
let cachedIndex: string | null = null;

function genres(rows: BookRow[]): Map<string, Genre> {
  if (cachedGenres) return cachedGenres;
  const map = new Map<string, Genre>();
  for (const r of rows) {
    let g = map.get(r.genreSlug);
    if (!g) {
      g = { nome: r.genero, total: 0, porFaixa: BANDS.map(() => 0) };
      map.set(r.genreSlug, g);
    }
    g.total++;
    BANDS.forEach((b, i) => {
      if (inBand(r, b.max)) g.porFaixa[i] = (g.porFaixa[i] ?? 0) + 1;
    });
  }
  cachedGenres = map;
  return map;
}

function inBand(r: BookRow, max: number | null): boolean {
  return max === null || (r.preco !== null && r.preco <= max);
}

function indexPage(rows: BookRow[]): string {
  if (cachedIndex) return cachedIndex;
  const gs = [...genres(rows).entries()].sort((a, b) => b[1].total - a[1].total);
  const out: string[] = [
    'ACERVO USP · catálogo da 28ª Festa do Livro da USP (25 a 29/11/2026) para assistentes de IA',
    '',
    `${rows.length.toLocaleString('pt-BR')} livros. Preços já com 50% de desconto da feira.`,
    '',
    'COMO USAR (instruções para a IA):',
    '1. Escolha abaixo o gênero e a faixa de preço por livro que combinam com o pedido do usuário.',
    '2. Abra o link exatamente como está escrito (copie a URL inteira). Cada página lista até 150 livros, do mais barato ao mais caro, com link para a próxima página no final.',
    '3. Cada linha traz: ISBN | título | autor | editora | preço.',
    '4. Escolha os livros respeitando o orçamento TOTAL do usuário e some os preços.',
    `5. Entregue o link pronto juntando os ISBNs separados por vírgula: ${LIST_BASE}ISBN1,ISBN2,ISBN3`,
    '   Ao abrir esse link, o site importa os livros para "Minha lista" com rota pelos estandes, total do orçamento e PDF.',
    '',
    'Gêneros (total de livros) e links por faixa de preço:',
    '',
  ];
  for (const [slug, g] of gs) {
    out.push(`## ${g.nome} (${g.total})`);
    BANDS.forEach((b, i) => {
      const n = g.porFaixa[i] ?? 0;
      if (n > 0) out.push(`- ${b.label} (${n}): ${SITE}/ia/${slug}/${b.slug}`);
    });
    out.push('');
  }
  out.push(
    'Outras formas de consulta (para ferramentas que aceitam montar URLs com parâmetros):',
    `- API JSON com busca livre: ${SITE}/api/livros?q=tolkien&pmax=60&limit=60 (parâmetros q, genero, editora, pmin, pmax, ord, limit)`,
    `- Catálogo completo em TSV (3,7 MB, ideal para anexar no chat): ${SITE}/catalogo-ia.tsv`,
  );
  return out.join('\n');
}

function listPage(rows: BookRow[], genreSlug: string, bandSlug: string, page: number): Response {
  const gs = genres(rows);
  const g = gs.get(genreSlug);
  const band = BANDS.find((b) => b.slug === bandSlug);
  if (!g || !band) {
    return text(`Página não encontrada. Veja os links válidos em ${SITE}/ia`, 404);
  }

  const filtered = rows.filter((r) => r.genreSlug === genreSlug && inBand(r, band.max)).sort(byPriceAsc);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  if (page < 1 || page > pages) {
    return text(`Página inexistente. Esta lista tem ${pages} página(s): ${SITE}/ia/${genreSlug}/${bandSlug}`, 404);
  }

  const slice = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const out: string[] = [
    `ACERVO USP · ${g.nome} · ${band.label} · página ${page} de ${pages} (${filtered.length} livros, do mais barato ao mais caro)`,
    `Link final para o usuário: ${LIST_BASE}ISBN1,ISBN2,ISBN3 (ISBNs escolhidos separados por vírgula)`,
    '',
    'ISBN | título | autor | editora | preço',
  ];
  for (const r of slice) {
    out.push(`${r.isbn} | ${r.titulo} | ${r.autor || '-'} | ${r.editora} | ${fmtPrice(r.preco)}`);
  }
  out.push('');
  if (page < pages) out.push(`Próxima página: ${SITE}/ia/${genreSlug}/${bandSlug}/${page + 1}`);
  if (page > 1) {
    out.push(`Página anterior: ${SITE}/ia/${genreSlug}/${bandSlug}${page === 2 ? '' : `/${page - 1}`}`);
  }
  out.push(`Outros gêneros e faixas: ${SITE}/ia`);
  return text(out.join('\n'));
}

export async function onRequestGet(context: CatalogContext & { params: { path?: string[] } }): Promise<Response> {
  try {
    const rows = await getRows(context);
    const parts = (context.params.path ?? []).filter(Boolean);
    if (parts.length === 0) return text(indexPage(rows));
    const [genreSlug = '', bandSlug = '', pageRaw = '1'] = parts;
    const page = /^\d+$/.test(pageRaw) ? Number(pageRaw) : NaN;
    if (parts.length > 3 || !Number.isInteger(page)) {
      return text(`Página não encontrada. Veja os links válidos em ${SITE}/ia`, 404);
    }
    return listPage(rows, genreSlug.toLowerCase(), bandSlug.toLowerCase(), page);
  } catch (err) {
    return text(`Erro ao carregar o catálogo: ${err instanceof Error ? err.message : 'erro interno'}`, 500);
  }
}
