import type { Book, FilterState, RawCatalog, SortKey } from '../types';
import { norm } from './format';
import { buildCatalogData, compareTitle, PT_COLLATOR, type CatalogWorkerPayload } from './catalogBuilder';
import type { WorkerResponse } from './catalog.worker';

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

function hydrateIndex(payload: CatalogWorkerPayload): CatalogIndex {
  const { books, sortedOrder } = payload;
  const len = books.length;
  const sortedByTitle = new Array<Book>(len);
  const byId = new Map<string, Book>();
  const indexById = new Map<string, number>();
  const editionsByTitle = new Map<string, Book[]>();

  for (let i = 0; i < len; i++) {
    sortedByTitle[i] = books[sortedOrder[i]];
    const book = books[i];
    if (!byId.has(book.id)) {
      byId.set(book.id, book);
      indexById.set(book.id, i);
    }
    if (book.core) {
      const list = editionsByTitle.get(book.core);
      if (list) list.push(book);
      else editionsByTitle.set(book.core, [book]);
    }
  }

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

  return {
    books,
    sortedByTitle,
    byId,
    indexById,
    editionsByTitle,
    genres: payload.genres,
    publishers: payload.publishers,
    publisherCount: payload.publisherCount,
  };
}

function loadViaWorker(url: string): Promise<CatalogWorkerPayload> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./catalog.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      worker.terminate();
      if (event.data.ok) resolve(event.data.payload);
      else reject(new Error(event.data.error));
    };
    worker.onerror = (err) => {
      worker.terminate();
      reject(err instanceof ErrorEvent ? new Error(err.message) : new Error('Worker failed'));
    };
    worker.postMessage({ url });
  });
}

async function loadInline(url: string): Promise<CatalogWorkerPayload> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const raw: RawCatalog = await res.json();
  return buildCatalogData(raw);
}

/** Yield one frame before loading the 5MB catalog so the LCP banner paints first. */
function nextPaint(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => window.setTimeout(resolve, 0));
    } else {
      setTimeout(resolve, 0);
    }
  });
}

const DATA_VERSION = '20261126-37197';

export async function loadCatalog(): Promise<CatalogIndex> {
  await nextPaint();
  const dataUrl =
    typeof window !== 'undefined'
      ? new URL(`./data.json?v=${DATA_VERSION}`, window.location.href).href
      : `./data.json?v=${DATA_VERSION}`;

  if (typeof Worker !== 'undefined') {
    try {
      const payload = await loadViaWorker(dataUrl);
      return hydrateIndex(payload);
    } catch {
      // Fallback to inline load if worker initialization fails
    }
  }
  return hydrateIndex(await loadInline(dataUrl));
}

const COMPARATORS: Record<SortKey, (a: Book, b: Book) => number> = {
  titulo: compareTitle,
  autor: (a, b) => Number(!a.na) - Number(!b.na) || PT_COLLATOR.compare(a.na, b.na) || compareTitle(a, b),
  editora: (a, b) => PT_COLLATOR.compare(a.ne, b.ne) || compareTitle(a, b),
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
