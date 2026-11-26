import type { Book, RawCatalog } from '../types';
import { coreTitle, norm } from './format';

export const PT_COLLATOR = new Intl.Collator('pt');

export interface CatalogWorkerPayload {
  books: Book[];
  sortedOrder: Int32Array;
  genres: [string, number][];
  publishers: [string, number][];
  publisherCount: number;
}

export function compareTitle(a: Book, b: Book): number {
  return a.nt < b.nt ? -1 : a.nt > b.nt ? 1 : 0;
}

/** Build indexed catalog arrays and transferable sort permutation from raw JSON rows. */
export function buildCatalogData(raw: RawCatalog): CatalogWorkerPayload {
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
    genreCounts[book.g] = (genreCounts[book.g] || 0) + 1;
    pubCounts[book.e] = (pubCounts[book.e] || 0) + 1;
    return book;
  });

  const genres = Object.entries(genreCounts).sort((a, b) =>
    a[0] === 'Sem classificação'
      ? 1
      : b[0] === 'Sem classificação'
        ? -1
        : PT_COLLATOR.compare(a[0], b[0]),
  );
  const publishers = Object.entries(pubCounts).sort((a, b) => PT_COLLATOR.compare(a[0], b[0]));

  const sortedOrder = new Int32Array(books.length);
  for (let i = 0; i < books.length; i++) {
    sortedOrder[i] = i;
  }
  sortedOrder.sort((ia, ib) => compareTitle(books[ia], books[ib]));

  return {
    books,
    sortedOrder,
    genres,
    publishers,
    publisherCount: publishers.length,
  };
}
