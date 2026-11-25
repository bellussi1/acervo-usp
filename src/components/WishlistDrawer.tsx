import { useEffect, useMemo, useRef, useState } from 'react';
import type { WishItem, WishTotals } from '../types';
import { brl, plural } from '../lib/format';
import { trackEvent } from '../lib/analytics';
import { CoverArt } from './CoverArt';
import { IconArrowRight, IconCopy, IconDownload, IconLink, IconShield, IconTrash, IconX } from './Icons';

interface WishlistDrawerProps {
  open: boolean;
  wish: Map<string, WishItem>;
  got: Set<string>;
  budget: number;
  totals: WishTotals;
  pendingShare: string[] | null;
  exportingPdf?: boolean;
  justSaved?: boolean;
  onClose: () => void;
  onToggleWish: (id: string) => void;
  onToggleGot: (id: string, checked: boolean) => void;
  onBudgetChange: (budget: number) => void;
  onShareAction: (action: 'merge' | 'replace' | 'ignore') => void;
  onCopyText: () => void;
  onCopyLink: () => void;
  onExportPdf: () => void;
  onClearWish: () => void;
}

export function WishlistDrawer({
  open,
  wish,
  got,
  budget,
  totals,
  pendingShare,
  exportingPdf = false,
  justSaved = false,
  onClose,
  onToggleWish,
  onToggleGot,
  onBudgetChange,
  onShareAction,
  onCopyText,
  onCopyLink,
  onExportPdf,
  onClearWish,
}: WishlistDrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [onlyPending, setOnlyPending] = useState(false);
  const [hideAtlasWish, setHideAtlasWish] = useState(() => {
    try {
      return window.localStorage.getItem('hide-atlas-wish') === '1';
    } catch {
      return false;
    }
  });

  const dismissAtlasWish = () => {
    try {
      window.localStorage.setItem('hide-atlas-wish', '1');
    } catch {
      // ignore storage failure
    }
    setHideAtlasWish(true);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    else if (!open && el.open) el.close();
  }, [open]);

  const groups = useMemo(() => {
    const byEd: Record<string, [string, WishItem][]> = {};
    wish.forEach((item, id) => {
      if (onlyPending && got.has(id)) return;
      (byEd[item.e] ??= []).push([id, item]);
    });
    return Object.keys(byEd)
      .sort((a, b) => a.localeCompare(b, 'pt'))
      .map((ed) => [ed, byEd[ed].sort((a, b) => a[1].t.localeCompare(b[1].t, 'pt'))] as const);
  }, [wish, got, onlyPending]);

  const pct = budget > 0 ? Math.min(100, Math.round((totals.p / budget) * 100)) : 0;
  const over = budget > 0 && totals.p > budget;
  const pendingCount = Math.max(0, wish.size - totals.gn);

  return (
    <dialog
      id="dW"
      ref={ref}
      aria-labelledby="tW"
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
          <h2 id="tW">Minha lista</h2>
          <button className="btn" type="button" onClick={onClose}>
            <IconX size={16} />
            Fechar
          </button>
        </div>
        <div className="ph-body" id="wBody">
          {pendingShare && pendingShare.length ? (
            <div className="share-box">
              <p>Lista compartilhada com {plural(pendingShare.length, 'livro', 'livros')}.</p>
              <div className="share-btns">
                <button
                  className="btn ink"
                  type="button"
                  data-share="merge"
                  onClick={() => onShareAction('merge')}
                >
                  Juntar à minha
                </button>
                <button
                  className="btn"
                  type="button"
                  data-share="replace"
                  onClick={() => onShareAction('replace')}
                >
                  Substituir
                </button>
                <button
                  className="btn"
                  type="button"
                  data-share="ignore"
                  onClick={() => onShareAction('ignore')}
                >
                  Ignorar
                </button>
              </div>
            </div>
          ) : null}

          {!wish.size ? (
            <div className="empty">
              Sua lista está vazia.
              <br />
              Toque no + de um livro para guardá-lo aqui.
              <p className="w-empty-note">Seus itens ficam salvos só neste dispositivo, sem cadastro.</p>
            </div>
          ) : (
            <>
              <div className="sum" id="wSum">
                <div className="big">{brl(totals.p)}</div>
                <p>
                  {plural(wish.size, 'livro', 'livros')}. Sem desconto seria {brl(totals.c)}, você
                  economiza {brl(totals.c - totals.p)}.
                  {totals.np
                    ? ` ${plural(totals.np, 'livro está', 'livros estão')} sem preço na lista da editora.`
                    : ''}
                </p>
                {totals.gn > 0 ? (
                  <p>
                    {totals.gn} de {wish.size} pegos ({brl(totals.gp)}). Falta gastar{' '}
                    {brl(Math.max(0, totals.p - totals.gp))}.
                  </p>
                ) : null}
                {budget > 0 ? (
                  <>
                    <p>
                      {over
                        ? `Passou ${brl(totals.p - budget)} do orçamento de ${brl(budget)}.`
                        : `Sobra ${brl(budget - totals.p)} do orçamento de ${brl(budget)}.`}
                    </p>
                    <div className="pbar">
                      <div className={`pfill${over ? ' over' : ''}`} style={{ width: `${pct}%` }} />
                    </div>
                  </>
                ) : null}
              </div>

              {justSaved && !hideAtlasWish ? (
                <div className="w-atlas" role="note">
                  <button
                    type="button"
                    className="w-atlas-close"
                    aria-label="Fechar sugestão do ATLAS"
                    onClick={dismissAtlasWish}
                  >
                    <IconX size={15} />
                  </button>
                  <strong>Lista pronta! Conheça também o ATLAS</strong>
                  <p>
                    Se o catálogo te ajudou na feira, dê uma olhada na minha enciclopédia gratuita de história,
                    política e sociedade.
                  </p>
                  <a
                    className="w-atlas-link"
                    href="https://atlas.bellussi.dev/?utm_source=acervousp&utm_medium=referral&utm_campaign=festa_livro_2026&utm_content=wishlist_post_pdf"
                    target="_blank"
                    rel="noopener"
                    onClick={() => trackEvent('promo', 'atlas_pdf')}
                  >
                    Explorar o ATLAS
                    <IconArrowRight size={14} />
                  </a>
                </div>
              ) : null}

              <div className="w-notice" role="note">
                <IconShield size={18} className="w-notice-ico" />
                <div>
                  <strong>Sua lista fica salva só neste dispositivo.</strong>
                  <p>
                    Não guardamos dados em servidor. Recomendamos salvar o link da sua lista para não
                    perdê-la se limpar o navegador ou trocar de aparelho.
                  </p>
                  <button type="button" className="w-notice-link" onClick={onCopyLink}>
                    <IconLink size={14} />
                    Copiar link de backup
                  </button>
                </div>
              </div>

              <div className="budget-row">
                <label htmlFor="wBudget">Orçamento (R$)</label>
                <input
                  id="wBudget"
                  type="number"
                  min="0"
                  step="10"
                  inputMode="decimal"
                  placeholder="Ex.: 300"
                  value={budget || ''}
                  onChange={(e) => onBudgetChange(parseFloat(e.target.value) || 0)}
                />
              </div>

              <div className="seg w-filter" role="group" aria-label="Filtrar itens na feira">
                <button
                  type="button"
                  aria-pressed={!onlyPending}
                  onClick={() => setOnlyPending(false)}
                >
                  Todos ({wish.size})
                </button>
                <button
                  type="button"
                  aria-pressed={onlyPending}
                  onClick={() => setOnlyPending(true)}
                >
                  Faltam pegar ({pendingCount})
                </button>
              </div>

              {onlyPending && groups.length === 0 ? (
                <div className="empty w-done">Todos os livros da lista já foram pegos.</div>
              ) : (
                groups.map(([ed, list]) => {
                  const sub = list.reduce((sum, [, x]) => sum + (x.p || 0), 0);
                  return (
                    <div key={ed}>
                      <h3 className="w-ed">
                        {ed}
                        <span>
                          {plural(list.length, 'livro', 'livros')}, {brl(sub)}
                        </span>
                      </h3>
                      {list.map(([id, x]) => {
                        const checked = got.has(id);
                        return (
                          <div className={`wi${checked ? ' got' : ''}`} key={id}>
                            <input
                              type="checkbox"
                              className="wck"
                              checked={checked}
                              aria-label={`Marcar como pego: ${x.t}`}
                              onChange={(e) => onToggleGot(id, e.target.checked)}
                            />
                            <div className="c">
                              <CoverArt isbn={x.isbn} title={x.t} img={x.img} showPlaceholder={false} />
                            </div>
                            <div>
                              <h4>{x.t}</h4>
                              {x.a ? <p>{x.a}</p> : null}
                            </div>
                            <div className="r">
                              <b>{x.p != null ? brl(x.p) : 'Sem preço'}</b>
                              <button type="button" onClick={() => onToggleWish(id)}>
                                Tirar
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })
              )}
              {!justSaved && !hideAtlasWish && wish.size >= 2 ? (
                <p className="w-atlas-foot">
                  Feito por Enzo Bellussi · Depois da feira, conheça o{' '}
                  <a
                    href="https://atlas.bellussi.dev/?utm_source=acervousp&utm_medium=referral&utm_campaign=festa_livro_2026&utm_content=wishlist_bottom"
                    target="_blank"
                    rel="noopener"
                    onClick={() => trackEvent('promo', 'atlas_wish')}
                  >
                    ATLAS (enciclopédia gratuita)
                  </a>
                  .
                </p>
              ) : null}
            </>
          )}
        </div>
        <div className="ph-foot wfoot">
          <button className="btn" id="wCopy" type="button" disabled={!wish.size} onClick={onCopyText}>
            <IconCopy size={16} />
            Copiar texto
          </button>
          <button className="btn" id="wLink" type="button" disabled={!wish.size} onClick={onCopyLink}>
            <IconLink size={16} />
            Copiar link
          </button>
          <button
            className="btn ink"
            id="wPdf"
            type="button"
            disabled={!wish.size || exportingPdf}
            onClick={onExportPdf}
          >
            <IconDownload size={18} />
            {exportingPdf ? 'Gerando PDF...' : 'Baixar PDF'}
          </button>
          <button className="btn" id="wClear" type="button" disabled={!wish.size} onClick={onClearWish}>
            <IconTrash size={16} />
            Esvaziar
          </button>
        </div>
          </>
        ) : null}
      </div>
    </dialog>
  );
}
