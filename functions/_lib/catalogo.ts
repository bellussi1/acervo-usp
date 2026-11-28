// Shared catalog loader for Pages Functions. Folder starts with "_" and has no
// onRequest* exports, so it is bundled as a module and never becomes a route.

export interface AssetsEnv {
  ASSETS: {
    fetch(input: RequestInfo | URL): Promise<Response>;
  };
}

export interface CatalogContext {
  request: Request;
  env: AssetsEnv;
}

export interface BookRow {
  isbn: string;
  titulo: string;
  autor: string;
  editora: string;
  preco: number | null;
  genero: string;
  searchKey: string;
  normGenero: string;
  normEditora: string;
  genreSlug: string;
  editoraSlug: string;
}

export const SITE = 'https://acervousp.bellussi.dev';
export const LIST_BASE = `${SITE}/#lista=`;

let cachedRows: BookRow[] | null = null;

export function norm(s: string): string {
  return (s || '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();
}

export function slugify(s: string): string {
  return norm(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function getRows(context: CatalogContext): Promise<BookRow[]> {
  if (cachedRows) return cachedRows;

  const res = await context.env.ASSETS.fetch(new URL('/catalogo-ia.tsv', context.request.url));
  if (!res.ok) {
    throw new Error(`Failed to load catalogo-ia.tsv: ${res.status}`);
  }

  const text = await res.text();
  const lines = text.split('\n');
  const rows: BookRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]?.replace(/\r$/, '');
    if (!line) continue;
    const cols = line.split('\t');
    const isbn = cols[0] ?? '';
    const titulo = cols[1] ?? '';
    const autor = cols[2] ?? '';
    const editora = cols[3] ?? '';
    const rawPrice = cols[4] ?? '';
    const genero = (cols[5] ?? '').trim() || 'Sem classificação';
    const parsed = rawPrice ? Number(rawPrice) : NaN;
    const preco = Number.isFinite(parsed) ? parsed : null;

    rows.push({
      isbn,
      titulo,
      autor,
      editora,
      preco,
      genero,
      searchKey: norm(`${titulo} ${autor} ${editora} ${genero} ${isbn}`),
      normGenero: norm(genero),
      normEditora: norm(editora),
      genreSlug: slugify(genero),
      editoraSlug: slugify(editora),
    });
  }

  cachedRows = rows;
  return rows;
}

export function byPriceAsc(a: BookRow, b: BookRow): number {
  return Number(a.preco === null) - Number(b.preco === null) || (a.preco ?? 0) - (b.preco ?? 0);
}
