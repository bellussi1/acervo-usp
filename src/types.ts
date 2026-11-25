export type RawBookRow = [
  isbn: string,
  titulo: string,
  autor: string,
  editora: string,
  selo: string,
  capa: number | null,
  preco: number | null,
  genero: string,
  assunto: string,
  img?: string,
];

export interface RawCatalog {
  cols: string[];
  rows: RawBookRow[];
}

export interface Book {
  id: string;
  isbn: string;
  t: string;
  a: string;
  e: string;
  selo: string;
  c: number | null;
  p: number | null;
  g: string;
  sub: string;
  k: string;
  nt: string;
  na: string;
  ne: string;
  off: number;
  core: string;
  img?: string;
}

export interface WishItem {
  t: string;
  a: string;
  e: string;
  c: number | null;
  p: number | null;
  isbn: string;
  img?: string;
}

export type SortKey = 'titulo' | 'autor' | 'editora' | 'preco' | 'preco-d' | 'desc';
export type GroupKey = '' | 'editora' | 'genero';
export type ViewMode = 'grid' | 'list';
export type TriState = 'none' | 'include' | 'exclude';

export interface FilterState {
  q: string;
  eds: Set<string>;
  exEds: Set<string>;
  gens: Set<string>;
  exGens: Set<string>;
  pmin: number | null;
  pmax: number | null;
  onlyPriced: boolean;
  ord: SortKey;
  grp: GroupKey;
}

export interface WishTotals {
  p: number;
  c: number;
  np: number;
  gp: number;
  gn: number;
}
