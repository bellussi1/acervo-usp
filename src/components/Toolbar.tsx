import type { FilterState, SortKey, ViewMode } from '../types';
import { brl, plural } from '../lib/format';
import { IconBookmark, IconGrid, IconList, IconShuffle, IconSliders, IconTrash, IconX } from './Icons';

interface Chip {
  key: string;
  value: string;
  label: string;
  exclude?: boolean;
}

interface ToolbarProps {
  queryText: string;
  filters: FilterState;
  view: ViewMode;
  resultCount: number;
  wishCount: number;
  wishTotal: number;
  onOpenFilters: () => void;
  onSortChange: (ord: SortKey) => void;
  onViewChange: (view: ViewMode) => void;
  onRandomBook: () => void;
  onOpenWishlist: () => void;
  onQuickPrice: (cap: number) => void;
  onQuickGenre: (genre: string) => void;
  onRemoveChip: (key: string, value: string) => void;
  onClearAll: () => void;
}

const QUICK_PRICES = [20, 35];
const QUICK_GENRES = [
  'Literatura',
  'Política',
  'História',
  'Filosofia',
  'Economia e Negócios',
  'Infantil e Juvenil',
  'Quadrinhos e HQ',
];

export function Toolbar({
  queryText,
  filters,
  view,
  resultCount,
  wishCount,
  wishTotal,
  onOpenFilters,
  onSortChange,
  onViewChange,
  onRandomBook,
  onOpenWishlist,
  onQuickPrice,
  onQuickGenre,
  onRemoveChip,
  onClearAll,
}: ToolbarProps) {
  const activeCount =
    filters.eds.size +
    filters.exEds.size +
    filters.gens.size +
    filters.exGens.size +
    (filters.pmin != null || filters.pmax != null ? 1 : 0) +
    (filters.onlyPriced ? 1 : 0) +
    (filters.grp ? 1 : 0);

  const chips: Chip[] = [];
  if (queryText.trim()) {
    chips.push({ key: 'q', value: '', label: `Busca: ${queryText.trim()}` });
  }
  filters.gens.forEach((g) => chips.push({ key: 'g', value: g, label: g }));
  filters.exGens.forEach((g) => chips.push({ key: 'xg', value: g, label: `Sem: ${g}`, exclude: true }));
  filters.eds.forEach((e) => chips.push({ key: 'e', value: e, label: e }));
  filters.exEds.forEach((e) => chips.push({ key: 'xe', value: e, label: `Sem: ${e}`, exclude: true }));
  if (filters.pmin != null || filters.pmax != null) {
    const parts = [
      filters.pmin != null ? `De R$ ${filters.pmin}` : '',
      filters.pmax != null ? `até R$ ${filters.pmax}` : '',
    ].filter(Boolean);
    chips.push({ key: 'p', value: '', label: parts.join(' ') });
  }
  if (filters.onlyPriced) {
    chips.push({ key: 'op', value: '', label: 'Com preço' });
  }
  if (filters.grp) {
    chips.push({
      key: 's',
      value: '',
      label: `Separado por ${filters.grp === 'editora' ? 'editora' : 'gênero'}`,
    });
  }

  return (
    <div className="bar">
      <div className="wrap">
        <button className="btn accent" id="openF" type="button" onClick={onOpenFilters}>
          <IconSliders size={16} />
          Filtros
          {activeCount > 0 ? (
            <span className="badge" id="nf">
              {activeCount}
            </span>
          ) : null}
        </button>
        <select
          className="sel"
          id="ord"
          aria-label="Ordenar"
          value={filters.ord}
          onChange={(e) => onSortChange(e.target.value as SortKey)}
        >
          <option value="titulo">Título de A a Z</option>
          <option value="autor">Autor de A a Z</option>
          <option value="editora">Editora de A a Z</option>
          <option value="preco">Menor preço</option>
          <option value="preco-d">Maior preço</option>
          <option value="desc">Maior desconto</option>
        </select>
        <div className="seg" role="group" aria-label="Visualização">
          <button
            id="vg"
            type="button"
            aria-pressed={view === 'grid'}
            onClick={() => onViewChange('grid')}
          >
            <IconGrid size={16} />
            Capas
          </button>
          <button
            id="vl"
            type="button"
            aria-pressed={view === 'list'}
            onClick={() => onViewChange('list')}
          >
            <IconList size={16} />
            Lista
          </button>
        </div>
        <button
          className="btn"
          id="randomBook"
          type="button"
          disabled={resultCount === 0}
          onClick={onRandomBook}
        >
          <IconShuffle size={16} />
          Aleatório
        </button>
        <span className="count" id="cnt" aria-live="polite">
          {plural(resultCount, 'livro', 'livros')}
        </span>
        <button className="btn wl" id="openW" type="button" onClick={onOpenWishlist}>
          <IconBookmark size={16} />
          Minha lista
          {wishCount > 0 ? (
            <>
              <span className="badge" id="wn">
                {wishCount}
              </span>
              <strong id="wt">{brl(wishTotal)}</strong>
            </>
          ) : null}
        </button>
      </div>

      <div className="wrap">
        <div className="quick-strip" role="group" aria-label="Atalhos de filtro">
          {QUICK_PRICES.map((cap) => {
            const on = filters.pmin == null && filters.pmax === cap;
            return (
              <button
                key={cap}
                type="button"
                className="qpill"
                aria-pressed={on}
                onClick={() => onQuickPrice(cap)}
              >
                Até R$ {cap}
              </button>
            );
          })}
          {QUICK_GENRES.map((genre) => {
            const on = filters.gens.has(genre);
            const excluded = filters.exGens.has(genre);
            return (
              <button
                key={genre}
                type="button"
                className={`qpill${excluded ? ' excluded' : ''}`}
                aria-pressed={on || excluded}
                onClick={() => onQuickGenre(genre)}
              >
                {excluded ? <IconX size={12} /> : null}
                {genre}
              </button>
            );
          })}
        </div>
      </div>

      <div className="wrap">
        <div className="chips" id="chips">
          {chips.map((c) => (
            <span className={`chip${c.exclude ? ' exclude' : ''}`} key={`${c.key}:${c.value}`}>
              {c.label}
              <button
                type="button"
                aria-label={`Tirar filtro ${c.label}`}
                onClick={() => onRemoveChip(c.key, c.value)}
              >
                <IconX size={14} />
              </button>
            </span>
          ))}
          {chips.length > 0 ? (
            <button type="button" className="chip-clear" onClick={onClearAll}>
              <IconTrash size={14} />
              Limpar filtros
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
