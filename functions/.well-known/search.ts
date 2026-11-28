// Agent search endpoint, following the Cloudflare "Search for Agents" convention
// (GET /.well-known/search?q=..., or QUERY with a text or JSON body). Pages
// advertise it with <meta name="agent:*"> tags. Returns Markdown with ISBN and
// price, so an agent can build the #lista= link without crawling /ia.
//
// Accepts natural language: "fantasia e ficção científica até R$ 40" extracts the
// price ceiling and ranks books by how many query words they match.

import { byPriceAsc, getRows, LIST_BASE, norm, SITE, type BookRow, type CatalogContext } from '../_lib/catalogo';

const DEFAULT_LIMIT = 60;
const MAX_LIMIT = 150;

const STOPWORDS = new Set([
  'a', 'o', 'as', 'os', 'de', 'da', 'do', 'das', 'dos', 'e', 'ou', 'em', 'no', 'na', 'nos', 'nas', 'um', 'uma',
  'para', 'pra', 'por', 'com', 'sem', 'sobre', 'que', 'ate', 'r', 'reais', 'real', 'livro', 'livros', 'quero',
  'busco', 'procuro', 'algum', 'alguns', 'bom', 'bons', 'barato', 'baratos', 'acima', 'abaixo', 'menos', 'mais',
  'maximo', 'minimo', 'preco', 'entre', 'partir', 'custando', 'custa', 'the', 'of', 'and', 'books', 'book',
]);

const BASE_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, QUERY, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

interface Params {
  q: string;
  pmin: number | null;
  pmax: number | null;
  limit: number;
}

function toNumber(raw: unknown): number | null {
  if (raw === null || raw === undefined || raw === '') return null;
  const n = Number(String(raw).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function clampLimit(raw: unknown): number {
  const n = toNumber(raw);
  return n === null ? DEFAULT_LIMIT : Math.max(1, Math.min(MAX_LIMIT, Math.round(n)));
}

async function readParams(request: Request): Promise<Params> {
  const url = new URL(request.url);
  const sp = url.searchParams;
  let q = sp.get('q') ?? '';
  let pmin = toNumber(sp.get('pmin'));
  let pmax = toNumber(sp.get('pmax'));
  let limit = clampLimit(sp.get('limit'));

  if (request.method === 'QUERY' || request.method === 'POST') {
    const body = (await request.text()).trim();
    const type = request.headers.get('Content-Type') ?? '';
    if (type.includes('json') || body.startsWith('{')) {
      try {
        const data = JSON.parse(body) as Record<string, unknown>;
        q = typeof data.q === 'string' ? data.q : typeof data.query === 'string' ? data.query : q;
        pmin = toNumber(data.pmin) ?? pmin;
        pmax = toNumber(data.pmax) ?? pmax;
        if (data.limit !== undefined) limit = clampLimit(data.limit);
      } catch {
        q = body;
      }
    } else if (body) {
      q = body;
    }
  }

  return { q: q.trim().slice(0, 300), pmin, pmax, limit };
}

// Pulls "até R$ 40", "abaixo de 30", "acima de 100", "R$ 20 a 50" out of free text.
function priceHints(text: string): { pmin: number | null; pmax: number | null } {
  const t = norm(text).replace(/r\$\s*/g, '');
  const range = t.match(/(?:entre|de)\s+(\d+(?:[.,]\d+)?)\s+(?:a|e|ate)\s+(\d+(?:[.,]\d+)?)/);
  if (range) return { pmin: toNumber(range[1]), pmax: toNumber(range[2]) };
  const max = t.match(/(?:ate|abaixo de|menos de|no maximo|maximo|max|<=?)\s*(\d+(?:[.,]\d+)?)/);
  const min = t.match(/(?:acima de|mais de|a partir de|minimo|>=?)\s*(\d+(?:[.,]\d+)?)/);
  return { pmin: min ? toNumber(min[1]) : null, pmax: max ? toNumber(max[1]) : null };
}

function keywords(text: string): string[] {
  return norm(text)
    .replace(/r\$\s*\d+(?:[.,]\d+)?/g, ' ')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w) && !/^\d{1,4}$/.test(w));
}

function fmtPrice(p: number | null): string {
  return p === null ? 's/ preço' : `R$ ${p.toFixed(2).replace('.', ',')}`;
}

function cell(s: string): string {
  return s.replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
}

function markdown(status: number, text: string): Response {
  return new Response(text, {
    status,
    headers: {
      ...BASE_HEADERS,
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': status === 200 ? 'public, max-age=3600' : 'no-store',
    },
  });
}

function usage(): string {
  return [
    '# Busca do Acervo USP para agentes',
    '',
    'Catálogo da 28ª Festa do Livro da USP (2026), com preços da feira já com desconto.',
    '',
    `- GET \`${SITE}/.well-known/search?q=tolkien\``,
    `- GET \`${SITE}/.well-known/search?q=ficcao+cientifica&pmax=40\` (pmin, pmax em reais; limit até ${MAX_LIMIT})`,
    `- QUERY \`${SITE}/.well-known/search\` com corpo em texto ("fantasia até R$ 30") ou JSON \`{"q":"...","pmax":40}\``,
    '',
    `Para entregar uma lista ao usuário, junte os ISBNs escolhidos com vírgula: \`${LIST_BASE}ISBN1,ISBN2\``,
    '',
    `Catálogo navegável por links: ${SITE}/ia`,
  ].join('\n');
}

export async function onRequest(context: CatalogContext): Promise<Response> {
  const { method } = context.request;
  if (method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...BASE_HEADERS, 'Access-Control-Max-Age': '86400' } });
  if (!['GET', 'HEAD', 'QUERY', 'POST'].includes(method)) {
    return new Response('Method not allowed', { status: 405, headers: { ...BASE_HEADERS, Allow: 'GET, HEAD, QUERY, POST, OPTIONS' } });
  }

  try {
    const params = await readParams(context.request);
    if (!params.q && params.pmin === null && params.pmax === null) {
      const res = markdown(200, usage());
      return method === 'HEAD' ? new Response(null, { status: 200, headers: res.headers }) : res;
    }

    const hints = priceHints(params.q);
    const pmin = params.pmin ?? hints.pmin;
    const pmax = params.pmax ?? hints.pmax;
    const words = keywords(params.q);

    const rows = await getRows(context);
    const scored: Array<{ row: BookRow; score: number }> = [];
    for (const row of rows) {
      if (pmin !== null && (row.preco === null || row.preco < pmin)) continue;
      if (pmax !== null && (row.preco === null || row.preco > pmax)) continue;
      let score = 0;
      for (const w of words) if (row.searchKey.includes(w)) score++;
      if (words.length > 0 && score === 0) continue;
      scored.push({ row, score });
    }
    scored.sort((a, b) => b.score - a.score || byPriceAsc(a.row, b.row));

    const top = scored.slice(0, params.limit);
    const full = top.filter((s) => s.score === words.length).length;
    const filtros = [
      words.length ? `palavras: ${words.join(', ')}` : null,
      pmin !== null ? `preço ≥ R$ ${pmin}` : null,
      pmax !== null ? `preço ≤ R$ ${pmax}` : null,
    ].filter(Boolean).join(' · ');

    const lines = [
      `# Resultados para: "${cell(params.q || '(só filtro de preço)')}"`,
      '',
      `${scored.length} livros encontrados (${filtros}). Exibindo ${top.length}, primeiro os que casam mais palavras, depois do mais barato.` +
        (words.length > 1 ? ` ${full} dos exibidos contêm todas as palavras.` : ''),
      '',
      '| ISBN | Título | Autor | Editora | Preço | Gênero |',
      '| --- | --- | --- | --- | --- | --- |',
      ...top.map(({ row: r }) => `| ${r.isbn} | ${cell(r.titulo)} | ${cell(r.autor)} | ${cell(r.editora)} | ${fmtPrice(r.preco)} | ${cell(r.genero)} |`),
      '',
      `Lista pronta: junte os ISBNs escolhidos com vírgula em \`${LIST_BASE}ISBN1,ISBN2\`. Some os preços para respeitar o orçamento do usuário.`,
      `Refine com outra busca (pmin/pmax/limit) ou navegue por gênero e faixa de preço em ${SITE}/ia`,
    ];

    const res = markdown(200, lines.join('\n'));
    return method === 'HEAD' ? new Response(null, { status: 200, headers: res.headers }) : res;
  } catch (err) {
    return markdown(500, `# Erro\n\n${err instanceof Error ? err.message : 'Internal error'}`);
  }
}
