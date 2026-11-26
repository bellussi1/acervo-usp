import { Fragment, startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Book, FilterState, GroupKey, SortKey, ViewMode } from './types';
import { filterAndSortBooks, loadCatalog, type CatalogIndex } from './lib/catalog';
import { copyWishlistLink, copyWishlistText, exportWishlistPdf } from './lib/export';
import { trackEvent, trackVisit } from './lib/analytics';
import { brl, norm, plural } from './lib/format';
import { useWishlist } from './hooks/useWishlist';
import { Header } from './components/Header';
import { Toolbar } from './components/Toolbar';
import { BookCard } from './components/BookCard';
import { Pagination } from './components/Pagination';
import { FilterDrawer } from './components/FilterDrawer';
import { BookModal } from './components/BookModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { Footer } from './components/Footer';
import { InkBackdrop } from './components/InkBackdrop';
import { IconArrowRight, IconArrowUp, IconBookmark, IconX } from './components/Icons';

const PER_PAGE = 48;

const EMPTY_FILTERS: FilterState = {
  q: '',
  eds: new Set(),
  exEds: new Set(),
  gens: new Set(),
  exGens: new Set(),
  pmin: null,
  pmax: null,
  onlyPriced: false,
  ord: 'titulo',
  grp: '',
};

function cycleFacet(inc: Set<string>, exc: Set<string>, value: string): [Set<string>, Set<string>] {
  const nextInc = new Set(inc);
  const nextExc = new Set(exc);
  if (nextInc.has(value)) {
    nextInc.delete(value);
    nextExc.add(value);
  } else if (nextExc.has(value)) {
    nextExc.delete(value);
  } else {
    nextInc.add(value);
  }
  return [nextInc, nextExc];
}

function slugifyPublisher(name: string): string {
  return norm(name)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function App() {
  const [catalog, setCatalog] = useState<CatalogIndex | null>(null);
  const [loadError, setLoadError] = useState(false);

  const [initialQuery] = useState(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('q')?.trim() ?? '';
  });
  const [initialEditora] = useState(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('editora')?.trim() ?? '';
  });
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [filters, setFilters] = useState<FilterState>(() => ({
    ...EMPTY_FILTERS,
    q: initialQuery,
    eds: new Set(),
    exEds: new Set(),
    gens: new Set(),
    exGens: new Set(),
  }));
  const [page, setPage] = useState(1);
  const [view, setView] = useState<ViewMode>(
    () => (localStorage.getItem('g-view') === 'list' ? 'list' : 'grid'),
  );

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [wishOpen, setWishOpen] = useState(false);
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [showTop, setShowTop] = useState(false);

  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [justSavedList, setJustSavedList] = useState(false);
  const [hideInlineAtlas, setHideInlineAtlas] = useState(() => {
    try {
      return window.localStorage.getItem('hide-atlas-inline') === '1';
    } catch {
      return false;
    }
  });
  const toastTimer = useRef<number | null>(null);
  const lastTrackedQuery = useRef('');

  useEffect(() => {
    trackVisit();
  }, []);

  useEffect(() => {
    const q = filters.q.trim();
    if (q.length < 2 || q === lastTrackedQuery.current) return;
    const timer = window.setTimeout(() => {
      lastTrackedQuery.current = q;
      trackEvent('search', q);
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [filters.q]);

  useEffect(() => {
    if (!activeBookId || !catalog) return;
    const book = catalog.byId.get(activeBookId);
    if (!book) return;
    trackEvent(
      'book_open',
      `${book.t.slice(0, 50)} | ${book.e}`.slice(0, 80),
      Math.round((book.p ?? 0) * 100),
    );
  }, [activeBookId, catalog]);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimer.current != null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastVisible(false), 1600);
  }, []);

  useEffect(() => {
    let alive = true;
    loadCatalog()
      .then((idx) => {
        if (!alive) return;
        setCatalog(idx);
        if (initialEditora) {
          const slug = (s: string) => norm(s).replace(/[^a-z0-9]+/g, '');
          const slugWithE = (s: string) => norm(s).replace(/&/g, ' e ').replace(/[^a-z0-9]+/g, '');
          const wanted = new Set(
            initialEditora
              .split(',')
              .flatMap((v) => [slug(v), slugWithE(v)])
              .filter(Boolean),
          );
          const matched = idx.publishers
            .map(([name]) => name)
            .filter((name) => wanted.has(slug(name)) || wanted.has(slugWithE(name)));
          if (matched.length > 0) {
            setFilters((prev) => ({ ...prev, eds: new Set(matched) }));
          }
        }
      })
      .catch(() => {
        if (alive) setLoadError(true);
      });
    return () => {
      alive = false;
    };
  }, [initialEditora]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      startTransition(() => {
        setFilters((prev) => (prev.q === queryInput ? prev : { ...prev, q: queryInput }));
        setPage(1);
      });
    }, 180);
    return () => window.clearTimeout(t);
  }, [queryInput]);

  useEffect(() => {
    if (!catalog) return;
    const params = new URLSearchParams(window.location.search);
    const q = filters.q.trim();
    if (q) params.set('q', q);
    else params.delete('q');

    if (filters.eds.size > 0) {
      params.set('editora', Array.from(filters.eds).map(slugifyPublisher).join(','));
    } else {
      params.delete('editora');
    }

    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
    const curUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== curUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [catalog, filters.q, filters.eds]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const byId = useMemo(() => catalog?.byId ?? new Map<string, Book>(), [catalog]);

  const {
    wish,
    got,
    budget,
    pendingShare,
    totals,
    toggleWish,
    toggleGot,
    clearWish,
    setBudget,
    handleShareAction,
  } = useWishlist(byId, catalog?.books ?? [], notify, () => setWishOpen(true));

  const filtered = useMemo(
    () => (catalog ? filterAndSortBooks(catalog.sortedByTitle, filters, true) : []),
    [catalog, filters],
  );

  useEffect(() => {
    if (!catalog) return;
    const baseTitle = `Festa do Livro da USP 2026: Catálogo com ${catalog.books.length.toLocaleString('pt-BR')} livros`;
    const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (filters.eds.size === 1 && !filters.q.trim()) {
      const ed = Array.from(filters.eds)[0];
      const countLabel = `${filtered.length.toLocaleString('pt-BR')} ${filtered.length === 1 ? 'livro' : 'livros'}`;
      document.title = `${ed} na Festa do Livro da USP 2026 (${countLabel}) | Acervo USP`;
      if (canonicalEl) {
        canonicalEl.href = `https://acervousp.bellussi.dev/?editora=${slugifyPublisher(ed)}`;
      }
    } else {
      document.title = baseTitle;
      if (canonicalEl) {
        canonicalEl.href = 'https://acervousp.bellussi.dev/';
      }
    }
  }, [catalog, filters.eds, filters.q, filtered.length]);

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, pages);
  const slice = useMemo(
    () => filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE),
    [filtered, safePage],
  );

  const groupTotals = useMemo(() => {
    const counts: Record<string, number> = {};
    if (!filters.grp) return counts;
    for (const x of filtered) {
      const k = filters.grp === 'editora' ? x.e : x.g;
      counts[k] = (counts[k] || 0) + 1;
    }
    return counts;
  }, [filtered, filters.grp]);

  const sections = useMemo(() => {
    if (!filters.grp) return [{ key: '', items: slice }];
    const out: { key: string; items: Book[] }[] = [];
    for (const x of slice) {
      const key = filters.grp === 'editora' ? x.e : x.g;
      const tail = out[out.length - 1];
      if (!tail || tail.key !== key) out.push({ key, items: [x] });
      else tail.items.push(x);
    }
    return out;
  }, [filters.grp, slice]);

  const activeBook = activeBookId ? byId.get(activeBookId) ?? null : null;
  const activeEditions = useMemo(() => {
    if (!activeBook || !activeBook.core || !catalog) return [];
    return catalog.editionsByTitle.get(activeBook.core) ?? [];
  }, [activeBook, catalog]);

  const handleViewChange = (next: ViewMode) => {
    setView(next);
    localStorage.setItem('g-view', next);
  };

  const cycleGenre = (g: string) => {
    startTransition(() => {
      setFilters((prev) => {
        const [gens, exGens] = cycleFacet(prev.gens, prev.exGens, g);
        return { ...prev, gens, exGens };
      });
      setPage(1);
    });
  };

  const cyclePublisher = (ed: string) => {
    if (!filters.eds.has(ed) && !filters.exEds.has(ed)) {
      trackEvent('publisher', ed);
    }
    startTransition(() => {
      setFilters((prev) => {
        const [eds, exEds] = cycleFacet(prev.eds, prev.exEds, ed);
        return { ...prev, eds, exEds };
      });
      setPage(1);
    });
  };

  const toggleQuickGenre = (g: string) => {
    startTransition(() => {
      setFilters((prev) => {
        const gens = new Set(prev.gens);
        const exGens = new Set(prev.exGens);
        if (exGens.has(g)) exGens.delete(g);
        else if (gens.has(g)) gens.delete(g);
        else gens.add(g);
        return { ...prev, gens, exGens };
      });
      setPage(1);
    });
  };

  const toggleQuickPrice = (cap: number) => {
    startTransition(() => {
      setFilters((prev) => {
        const active = prev.pmin == null && prev.pmax === cap;
        return { ...prev, pmin: null, pmax: active ? null : cap };
      });
      setPage(1);
    });
  };

  const clearFilters = (clearQuery: boolean) => {
    if (clearQuery) setQueryInput('');
    startTransition(() => {
      setFilters((prev) => ({
        ...EMPTY_FILTERS,
        q: clearQuery ? '' : prev.q,
        ord: prev.ord,
        eds: new Set(),
        exEds: new Set(),
        gens: new Set(),
        exGens: new Set(),
      }));
      setPage(1);
    });
  };

  const handleRemoveChip = (key: string, value: string) => {
    if (key === 'q') setQueryInput('');
    startTransition(() => {
      if (key === 'q') {
        setFilters((prev) => ({ ...prev, q: '' }));
      } else if (key === 'g') {
        setFilters((prev) => {
          const gens = new Set(prev.gens);
          gens.delete(value);
          return { ...prev, gens };
        });
      } else if (key === 'xg') {
        setFilters((prev) => {
          const exGens = new Set(prev.exGens);
          exGens.delete(value);
          return { ...prev, exGens };
        });
      } else if (key === 'e') {
        setFilters((prev) => {
          const eds = new Set(prev.eds);
          eds.delete(value);
          return { ...prev, eds };
        });
      } else if (key === 'xe') {
        setFilters((prev) => {
          const exEds = new Set(prev.exEds);
          exEds.delete(value);
          return { ...prev, exEds };
        });
      } else if (key === 'p') {
        setFilters((prev) => ({ ...prev, pmin: null, pmax: null }));
      } else if (key === 'op') {
        setFilters((prev) => ({ ...prev, onlyPriced: false }));
      } else if (key === 's') {
        setFilters((prev) => ({ ...prev, grp: '' }));
      }
      setPage(1);
    });
  };

  const handleOpenBook = useCallback((id: string) => {
    setActiveBookId(id);
  }, []);

  const handlePageChange = (nextPage: number) => {
    startTransition(() => {
      setPage(nextPage);
    });
    const mainEl = document.getElementById('main');
    if (mainEl) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const top = Math.max(0, mainEl.getBoundingClientRect().top + window.scrollY - 76);
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  const handleRandomBook = () => {
    if (!filtered.length) return;
    const pick = filtered[Math.floor(Math.random() * filtered.length)];
    if (pick) setActiveBookId(pick.id);
  };

  const scrollToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  const showInlineAtlas = !hideInlineAtlas;

  const dismissInlineAtlas = () => {
    try {
      window.localStorage.setItem('hide-atlas-inline', '1');
    } catch {
      // ignore storage failure
    }
    setHideInlineAtlas(true);
  };

  const inlineAtlasBanner = showInlineAtlas ? (
    <aside className="atlas-inline" role="note" aria-label="Conheça o ATLAS">
      <div className="atlas-inline-copy">
        <span className="promo-tag promo-tag-hot">Nota do criador</span>
        <p>
          Curtiu o Acervo USP? Também criei o <strong>ATLAS</strong>, minha enciclopédia gratuita de história, política,
          economia e sociedade.
        </p>
      </div>
      <a
        className="atlas-inline-cta"
        href="https://atlas.bellussi.dev/?utm_source=acervousp&utm_medium=referral&utm_campaign=festa_livro_2026&utm_content=inline_feed"
        target="_blank"
        rel="noopener"
        onClick={() => trackEvent('promo', 'atlas_inline')}
      >
        Conhecer o ATLAS
        <IconArrowRight size={15} className="promo-arrow" />
      </a>
      <button
        type="button"
        className="atlas-inline-close"
        aria-label="Dispensar aviso do ATLAS"
        onClick={dismissInlineAtlas}
      >
        <IconX size={16} />
      </button>
    </aside>
  ) : null;

  const hasDock = wish.size > 0;

  return (
    <div className={hasDock ? 'has-dock' : undefined}>
      <InkBackdrop />
      <div className="app-layer">
        <a className="skip-link" href="#main">
          Pular para o catálogo
        </a>
        <Header
        bookCount={catalog?.books.length ?? 0}
        publisherCount={catalog?.publisherCount ?? 0}
        loaded={catalog !== null}
        query={queryInput}
        onQueryChange={setQueryInput}
      />

      <Toolbar
        queryText={queryInput}
        filters={filters}
        view={view}
        resultCount={filtered.length}
        wishCount={wish.size}
        wishTotal={totals.p}
        onOpenFilters={() => setFiltersOpen(true)}
        onSortChange={(ord: SortKey) => {
          startTransition(() => {
            setFilters((prev) => ({ ...prev, ord }));
            setPage(1);
          });
        }}
        onViewChange={handleViewChange}
        onRandomBook={handleRandomBook}
        onOpenWishlist={() => setWishOpen(true)}
        onQuickPrice={toggleQuickPrice}
        onQuickGenre={toggleQuickGenre}
        onRemoveChip={handleRemoveChip}
        onClearAll={() => clearFilters(true)}
      />

      <div className="wrap">
        <div className="pager-slot">
          {!loadError && catalog && filtered.length > 0 ? (
            <Pagination
              position="top"
              page={safePage}
              pages={pages}
              onPageChange={(p) => startTransition(() => setPage(p))}
            />
          ) : null}
        </div>

        <main id="main" className={view === 'list' ? 'list' : undefined} aria-labelledby="catalog-heading" tabIndex={-1}>
          <h2 id="catalog-heading" className="sr-only">
            Resultados do catálogo
          </h2>
          {loadError ? (
            <div className="empty">Não deu para carregar os livros. Recarregue a página.</div>
          ) : !catalog ? (
            <div className="grid skel-grid" aria-busy="true" aria-label="Carregando catálogo">
              {Array.from({ length: 12 }, (_, idx) => (
                <div className="skel-card" aria-hidden="true" key={idx}>
                  <div className="skel-cover" />
                  <div className="skel-line" />
                  <div className="skel-line short" />
                </div>
              ))}
            </div>
          ) : !filtered.length ? (
            <div className="empty">
              Nenhum livro com esses filtros.
              <br />
              <button className="btn" type="button" onClick={() => clearFilters(true)}>
                Limpar busca e filtros
              </button>
            </div>
          ) : (
            sections.map((sec, secIdx) => {
              const splitFeed = showInlineAtlas && !filters.grp && sec.items.length > 12;
              const firstPart = splitFeed ? sec.items.slice(0, 12) : sec.items;
              const secondPart = splitFeed ? sec.items.slice(12) : [];
              const afterGrid =
                showInlineAtlas &&
                ((!filters.grp && sec.items.length <= 12) || (Boolean(filters.grp) && secIdx === 0));
              const renderCard = (book: Book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  view={view}
                  saved={wish.has(book.id)}
                  editionCount={book.core ? catalog?.editionsByTitle.get(book.core)?.length ?? 1 : 1}
                  onOpenBook={handleOpenBook}
                  onToggleWish={toggleWish}
                />
              );

              return (
                <Fragment key={sec.key || 'all'}>
                  {filters.grp ? (
                    <h2 className="group">
                      {sec.key}
                      <span>{plural(groupTotals[sec.key] || 0, 'livro', 'livros')}</span>
                    </h2>
                  ) : null}
                  <div className="grid">{firstPart.map(renderCard)}</div>
                  {splitFeed ? inlineAtlasBanner : null}
                  {secondPart.length ? <div className="grid">{secondPart.map(renderCard)}</div> : null}
                  {afterGrid ? inlineAtlasBanner : null}
                </Fragment>
              );
            })
          )}
        </main>

        <Pagination page={safePage} pages={pages} onPageChange={handlePageChange} />
      </div>

      <Footer />

      <FilterDrawer
        open={filtersOpen}
        filters={filters}
        genres={catalog?.genres ?? []}
        publishers={catalog?.publishers ?? []}
        resultCount={filtered.length}
        onClose={() => setFiltersOpen(false)}
        onToggleGenre={cycleGenre}
        onTogglePublisher={cyclePublisher}
        onPriceChange={(pmin, pmax) => {
          setFilters((prev) => ({ ...prev, pmin, pmax }));
          setPage(1);
        }}
        onOnlyPricedChange={(onlyPriced) => {
          setFilters((prev) => ({ ...prev, onlyPriced }));
          setPage(1);
        }}
        onGroupChange={(grp: GroupKey) => {
          setFilters((prev) => ({ ...prev, grp }));
          setPage(1);
        }}
        onClearAll={() => clearFilters(false)}
      />

      <BookModal
        book={activeBook}
        editions={activeEditions}
        saved={activeBook ? wish.has(activeBook.id) : false}
        onClose={() => setActiveBookId(null)}
        onToggleWish={toggleWish}
        onFilterAuthor={(author) => {
          setActiveBookId(null);
          setQueryInput(author);
          setFilters({
            ...EMPTY_FILTERS,
            q: author,
            eds: new Set(),
            exEds: new Set(),
            gens: new Set(),
            exGens: new Set(),
          });
          setPage(1);
        }}
        onFilterPublisher={(publisher) => {
          trackEvent('publisher', publisher);
          setActiveBookId(null);
          setQueryInput('');
          setFilters({
            ...EMPTY_FILTERS,
            eds: new Set([publisher]),
            exEds: new Set(),
            gens: new Set(),
            exGens: new Set(),
          });
          setPage(1);
        }}
        onSelectBook={setActiveBookId}
      />

      <WishlistDrawer
        open={wishOpen}
        wish={wish}
        got={got}
        budget={budget}
        totals={totals}
        pendingShare={pendingShare}
        exportingPdf={exportingPdf}
        justSaved={justSavedList}
        onClose={() => setWishOpen(false)}
        onOpenBook={(id) => {
          if (!byId.has(id)) return;
          setWishOpen(false);
          setActiveBookId(id);
        }}
        onToggleWish={toggleWish}
        onToggleGot={toggleGot}
        onBudgetChange={setBudget}
        onShareAction={handleShareAction}
        onCopyText={async (order, entrance) => {
          if (!wish.size) return;
          const ok = await copyWishlistText(wish, got, totals, order, entrance);
          if (ok) trackEvent('copy_text', order, wish.size);
          notify(ok ? 'Lista copiada' : 'Não deu para copiar');
        }}
        onCopyLink={async () => {
          if (!wish.size) return;
          const ok = await copyWishlistLink(wish, catalog?.indexById);
          if (ok) {
            trackEvent('share_link', '', wish.size);
            setJustSavedList(true);
          }
          notify(ok ? 'Link da lista copiado' : 'Não deu para copiar o link');
        }}
        onExportPdf={async (order, entrance) => {
          if (!wish.size) {
            notify('Sua lista está vazia');
            return;
          }
          if (exportingPdf) return;
          setExportingPdf(true);
          try {
            const ok = await exportWishlistPdf(wish, got, totals, budget, order, entrance);
            if (ok) {
              trackEvent('pdf', `${order}:${entrance}`, wish.size);
              setJustSavedList(true);
            }
            notify(ok ? 'PDF baixado.' : 'Não deu para gerar o PDF.');
          } finally {
            setExportingPdf(false);
          }
        }}
        onClearWish={() => {
          if (!wish.size) return;
          if (window.confirm('Esvaziar a lista inteira?')) {
            clearWish();
          }
        }}
      />

      {showTop ? (
        <button
          type="button"
          className="to-top"
          aria-label="Voltar ao topo"
          onClick={scrollToTop}
        >
          <IconArrowUp size={16} />
          Topo
        </button>
      ) : null}

      {hasDock ? (
        <button
          type="button"
          className="mobile-dock"
          onClick={() => setWishOpen(true)}
        >
          <span className="dock-left">
            <IconBookmark size={16} />
            Minha lista <span className="badge">{wish.size}</span>
          </span>
          <strong className="dock-total">{brl(totals.p)}</strong>
        </button>
      ) : null}

      <div className={`toast${toastVisible ? ' on' : ''}`} id="toast" role="status">
        {toastMsg}
      </div>
      </div>
    </div>
  );
}
