import { useEffect, useMemo, useRef, useState } from 'react';
import type { FilterState, GroupKey } from '../types';
import { norm, plural } from '../lib/format';
import { IconTrash, IconX } from './Icons';

interface FilterDrawerProps {
  open: boolean;
  filters: FilterState;
  genres: [string, number][];
  publishers: [string, number][];
  resultCount: number;
  onClose: () => void;
  onToggleGenre: (genre: string) => void;
  onTogglePublisher: (publisher: string) => void;
  onPriceChange: (pmin: number | null, pmax: number | null) => void;
  onOnlyPricedChange: (onlyPriced: boolean) => void;
  onGroupChange: (grp: GroupKey) => void;
  onClearAll: () => void;
}

const PRICE_PRESETS = [20, 35, 50];

export function FilterDrawer({
  open,
  filters,
  genres,
  publishers,
  resultCount,
  onClose,
  onToggleGenre,
  onTogglePublisher,
  onPriceChange,
  onOnlyPricedChange,
  onGroupChange,
  onClearAll,
}: FilterDrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [edSearch, setEdSearch] = useState('');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    else if (!open && el.open) el.close();
  }, [open]);

  const visiblePublishers = useMemo(() => {
    const q = norm(edSearch);
    return q ? publishers.filter(([name]) => norm(name).includes(q)) : publishers;
  }, [edSearch, publishers]);

  const parseNum = (v: string): number | null => {
    if (v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };

  return (
    <dialog
      id="dF"
      ref={ref}
      aria-labelledby="tF"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="panel">
        <div className="sheet-handle" aria-hidden="true" />
        <div className="ph-head">
          <h2 id="tF">Filtros</h2>
          <button className="btn" type="button" onClick={onClose}>
            <IconX size={16} />
            Fechar
          </button>
        </div>
        <div className="ph-body">
          <fieldset>
            <legend>Gênero</legend>
            <div id="fG">
              {genres.map(([name, count]) => (
                <label className="opt" key={name}>
                  <input
                    type="checkbox"
                    checked={filters.gens.has(name)}
                    onChange={() => onToggleGenre(name)}
                  />
                  {name}
                  <small>{count.toLocaleString('pt-BR')}</small>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Editora</legend>
            <div className="field-group">
              <label className="field-label" htmlFor="edq">
                Buscar editora
              </label>
              <input
                className="field"
                id="edq"
                type="search"
                placeholder="Nome da editora"
                value={edSearch}
                onChange={(e) => setEdSearch(e.target.value)}
              />
            </div>
            <div className="box" id="fE">
              {visiblePublishers.length ? (
                visiblePublishers.map(([name, count]) => (
                  <label className="opt" key={name}>
                    <input
                      type="checkbox"
                      checked={filters.eds.has(name)}
                      onChange={() => onTogglePublisher(name)}
                    />
                    {name}
                    <small>{count.toLocaleString('pt-BR')}</small>
                  </label>
                ))
              ) : (
                <p className="opt">Nenhuma editora com esse nome.</p>
              )}
            </div>
          </fieldset>

          <fieldset>
            <legend>Preço com desconto</legend>
            <div className="presets">
              {PRICE_PRESETS.map((cap) => {
                const active = filters.pmin == null && filters.pmax === cap;
                return (
                  <button
                    key={cap}
                    type="button"
                    className="preset-btn"
                    aria-pressed={active}
                    onClick={() => onPriceChange(null, active ? null : cap)}
                  >
                    Até R$ {cap}
                  </button>
                );
              })}
            </div>
            <div className="two">
              <div className="field-group">
                <label className="field-label" htmlFor="pmin">
                  De (R$)
                </label>
                <input
                  className="field"
                  id="pmin"
                  type="number"
                  min="0"
                  inputMode="decimal"
                  placeholder="0"
                  value={filters.pmin ?? ''}
                  onChange={(e) => onPriceChange(parseNum(e.target.value), filters.pmax)}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="pmax">
                  Até (R$)
                </label>
                <input
                  className="field"
                  id="pmax"
                  type="number"
                  min="0"
                  inputMode="decimal"
                  placeholder="100"
                  value={filters.pmax ?? ''}
                  onChange={(e) => onPriceChange(filters.pmin, parseNum(e.target.value))}
                />
              </div>
            </div>
            <label className="opt">
              <input
                type="checkbox"
                id="onlyP"
                checked={filters.onlyPriced}
                onChange={(e) => onOnlyPricedChange(e.target.checked)}
              />
              Ocultar livros sem preço
            </label>
          </fieldset>

          <fieldset>
            <legend>Separar por</legend>
            <div id="fS">
              {(
                [
                  ['', 'Não separar'],
                  ['editora', 'Editora'],
                  ['genero', 'Gênero'],
                ] as [GroupKey, string][]
              ).map(([value, label]) => (
                <label className="opt" key={label}>
                  <input
                    type="radio"
                    name="grp"
                    value={value}
                    checked={filters.grp === value}
                    onChange={() => onGroupChange(value)}
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="ph-foot">
          <button
            className="btn"
            id="clear"
            type="button"
            onClick={() => {
              setEdSearch('');
              onClearAll();
            }}
          >
            <IconTrash size={16} />
            Limpar filtros
          </button>
          <button className="btn ink" id="seeN" type="button" onClick={onClose}>
            Ver {plural(resultCount, 'livro', 'livros')}
          </button>
        </div>
      </div>
    </dialog>
  );
}
