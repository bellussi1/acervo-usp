import type { Book, FilterState, RawCatalog, SortKey } from '../types';
import { coreTitle, norm } from './format';

const PT_COLLATOR = new Intl.Collator('pt');

export interface CatalogIndex {
  books: Book[];
  sortedByTitle: Book[];
  byId: Map<string, Book>;
  indexById: Map<string, number>;
  editionsByTitle: Map<string, Book[]>;
  genres: [string, number][];
  publishers: [string, number][];
  publisherCount: number;
}

export async function loadCatalog(): Promise<CatalogIndex> {
  const res = await fetch('./data.json');
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const raw: RawCatalog = await res.json();

  const byId = new Map<string, Book>();
  const indexById = new Map<string, number>();
  const editionsByTitle = new Map<string, Book[]>();
  const genreCounts: Record<string, number> = {};
  const pubCounts: Record<string, number> = {};

  const books: Book[] = raw.rows.map((r, i) => {
    const id = r[0] || `t${i}`;
    const core = coreTitle(r[1]);
    const book: Book = {
      id,
      isbn: r[0],
      t: r[1],
      a: r[2],
      e: r[3],
      selo: r[4] || '',
      c: r[5],
      p: r[6],
      g: r[7],
      sub: r[8] || '',
      k: norm([r[1], r[2], r[0], r[3], r[4], r[8]].join(' ')),
      nt: norm(r[1]).replace(/^[^a-z0-9]+/, ''),
      na: norm(r[2]),
      ne: norm(r[3]),
      off: r[5] && r[6] != null ? 1 - r[6] / r[5] : -1,
      core,
      img: r[9] || undefined,
    };
    if (!byId.has(id)) {
      byId.set(id, book);
      indexById.set(id, i);
    }
    if (core) {
      const list = editionsByTitle.get(core);
      if (list) list.push(book);
      else editionsByTitle.set(core, [book]);
    }
    genreCounts[book.g] = (genreCounts[book.g] || 0) + 1;
    pubCounts[book.e] = (pubCounts[book.e] || 0) + 1;
    return book;
  });

  for (const list of editionsByTitle.values()) {
    if (list.length > 1) {
      list.sort(
        (a, b) =>
          Number(a.p == null) - Number(b.p == null) ||
          (a.p ?? 0) - (b.p ?? 0) ||
          PT_COLLATOR.compare(a.ne, b.ne),
      );
    }
  }

  const genres = Object.entries(genreCounts).sort((a, b) =>
    a[0] === 'Sem classificação'
      ? 1
      : b[0] === 'Sem classificação'
        ? -1
        : PT_COLLATOR.compare(a[0], b[0]),
  );
  const publishers = Object.entries(pubCounts).sort((a, b) => PT_COLLATOR.compare(a[0], b[0]));
  const sortedByTitle = [...books].sort(COMPARATORS.titulo);

  return {
    books,
    sortedByTitle,
    byId,
    indexById,
    editionsByTitle,
    genres,
    publishers,
    publisherCount: publishers.length,
  };
}

const COMPARATORS: Record<SortKey, (a: Book, b: Book) => number> = {
  titulo: (a, b) => PT_COLLATOR.compare(a.nt, b.nt),
  autor: (a, b) => Number(!a.na) - Number(!b.na) || PT_COLLATOR.compare(a.na, b.na) || PT_COLLATOR.compare(a.nt, b.nt),
  editora: (a, b) => PT_COLLATOR.compare(a.ne, b.ne) || PT_COLLATOR.compare(a.nt, b.nt),
  preco: (a, b) => Number(a.p == null) - Number(b.p == null) || (a.p ?? 0) - (b.p ?? 0),
  'preco-d': (a, b) => Number(a.p == null) - Number(b.p == null) || (b.p ?? 0) - (a.p ?? 0),
  desc: (a, b) => b.off - a.off,
};

export function filterAndSortBooks(
  books: Book[],
  st: FilterState,
  preSortedByTitle = false,
): Book[] {
  const words = st.q ? norm(st.q.trim()).split(/\s+/).filter(Boolean) : [];
  const hasFacet =
    words.length > 0 ||
    st.eds.size > 0 ||
    st.exEds.size > 0 ||
    st.gens.size > 0 ||
    st.exGens.size > 0 ||
    st.onlyPriced ||
    st.pmin != null ||
    st.pmax != null;

  const filtered = hasFacet
    ? books.filter((x) => {
        for (const w of words) {
          if (!x.k.includes(w)) return false;
        }
        if (st.eds.size && !st.eds.has(x.e)) return false;
        if (st.exEds.size && st.exEds.has(x.e)) return false;
        if (st.gens.size && !st.gens.has(x.g)) return false;
        if (st.exGens.size && st.exGens.has(x.g)) return false;
        if (st.onlyPriced && x.p == null) return false;
        if (st.pmin != null && (x.p == null || x.p < st.pmin)) return false;
        if (st.pmax != null && (x.p == null || x.p > st.pmax)) return false;
        return true;
      })
    : books.slice();

  if (preSortedByTitle && st.ord === 'titulo' && !st.grp) {
    return filtered;
  }

  const cmp = COMPARATORS[st.ord];
  const gk = st.grp === 'editora' ? 'ne' : st.grp === 'genero' ? 'g' : null;
  filtered.sort(gk ? (a, b) => PT_COLLATOR.compare(a[gk], b[gk]) || cmp(a, b) : cmp);
  return filtered;
}
