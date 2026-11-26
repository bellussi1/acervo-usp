import { useEffect, useMemo, useRef, useState } from 'react';
import type { FilterState, GroupKey, TriState } from '../types';
import { norm, plural } from '../lib/format';
import { IconCheck, IconTrash, IconX } from './Icons';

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

function TriFacetOption({
  name,
  count,
  inc,
  exc,
  onToggle,
}: {
  name: string;
  count: number;
  inc: Set<string>;
  exc: Set<string>;
  onToggle: (value: string) => void;
}) {
  const state: TriState = inc.has(name) ? 'include' : exc.has(name) ? 'exclude' : 'none';
  const stateText =
    state === 'include' ? 'incluído' : state === 'exclude' ? 'excluído' : 'não filtrado';
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={state === 'include' ? 'true' : state === 'exclude' ? 'mixed' : 'false'}
      aria-label={`${name}: ${stateText}`}
      className="opt opt-tri"
      data-state={state}
      onClick={() => onToggle(name)}
    >
      <span className="tri-box" aria-hidden="true">
        {state === 'include' ? (
          <IconCheck size={14} strokeWidth={2.75} />
        ) : state === 'exclude' ? (
          <IconX size={14} strokeWidth={2.75} />
        ) : null}
      </span>
      <span className="tri-label">{name}</span>
      <small>{count.toLocaleString('pt-BR')}</small>
    </button>
  );
}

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
    if (!q) return publishers;
    return publishers.filter(
      ([name]) => norm(name).includes(q) || norm(name.replace(/&/g, ' e ')).includes(q),
    );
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
        {open ? (
          <>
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
            <p className="tri-hint">1 clique inclui · 2 cliques exclui · 3º limpa</p>
            <div id="fG">
              {genres.map(([name, count]) => (
                <TriFacetOption
                  key={name}
                  name={name}
                  count={count}
                  inc={filters.gens}
                  exc={filters.exGens}
                  onToggle={onToggleGenre}
                />
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Editora</legend>
            <p className="tri-hint">1 clique inclui · 2 cliques exclui · 3º limpa</p>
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
                  <TriFacetOption
                    key={name}
                    name={name}
                    count={count}
                    inc={filters.eds}
                    exc={filters.exEds}
                    onToggle={onTogglePublisher}
                  />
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
          </>
        ) : null}
      </div>
    </dialog>
  );
}
