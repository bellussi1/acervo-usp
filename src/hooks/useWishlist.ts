import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Book, WishItem, WishTotals } from '../types';
import { trackEvent } from '../lib/analytics';
import { decodeCompactList } from '../lib/export';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function toWishItem(book: Book): WishItem {
  return book.img
    ? { t: book.t, a: book.a, e: book.e, c: book.c, p: book.p, isbn: book.isbn, img: book.img }
    : { t: book.t, a: book.a, e: book.e, c: book.c, p: book.p, isbn: book.isbn };
}

function clearHash() {
  history.replaceState(null, '', location.pathname + location.search);
}

export function useWishlist(
  byId: Map<string, Book>,
  books: Book[],
  onNotify: (msg: string) => void,
  onOpenDrawer: () => void,
) {
  const [wish, setWish] = useState<Map<string, WishItem>>(
    () => new Map(readJson<[string, WishItem][]>('g-wish', [])),
  );
  const [got, setGot] = useState<Set<string>>(() => new Set(readJson<string[]>('g-got', [])));
  const [budget, setBudgetState] = useState<number>(
    () => parseFloat(localStorage.getItem('g-budget') || '') || 0,
  );
  const [pendingShare, setPendingShare] = useState<string[] | null>(null);
  const [hashChecked, setHashChecked] = useState(false);

  const persistWish = useCallback((next: Map<string, WishItem>) => {
    localStorage.setItem('g-wish', JSON.stringify([...next]));
  }, []);

  const persistGot = useCallback((next: Set<string>) => {
    localStorage.setItem('g-got', JSON.stringify([...next]));
  }, []);

  useEffect(() => {
    if (hashChecked || !byId.size) return;
    setHashChecked(true);
    let ids: string[] = [];
    if (location.hash.startsWith('#l=')) {
      ids = decodeCompactList(location.hash.slice(3), books);
    } else if (location.hash.startsWith('#lista=')) {
      const raw = decodeURIComponent(location.hash.slice(7));
      ids = raw.split(',').map((s) => s.trim());
    } else {
      return;
    }
    const uniq = [...new Set(ids.filter((id) => byId.has(id)))];
    if (!uniq.length) return;

    if (!wish.size) {
      const next = new Map(wish);
      for (const id of uniq) {
        const book = byId.get(id);
        if (book) next.set(id, toWishItem(book));
      }
      setWish(next);
      persistWish(next);
      clearHash();
      onOpenDrawer();
      onNotify('Lista compartilhada carregada');
    } else {
      setPendingShare(uniq);
      onOpenDrawer();
    }
  }, [books, byId, hashChecked, onNotify, onOpenDrawer, persistWish, wish]);

  const toggleWish = useCallback(
    (id: string) => {
      const next = new Map(wish);
      if (next.has(id)) {
        next.delete(id);
        if (got.has(id)) {
          const nextGot = new Set(got);
          nextGot.delete(id);
          setGot(nextGot);
          persistGot(nextGot);
        }
        onNotify('Tirado da sua lista');
      } else {
        const book = byId.get(id);
        if (!book) return;
        next.set(id, toWishItem(book));
        trackEvent('wish_add', `${book.t.slice(0, 50)} | ${book.e}`.slice(0, 80), Math.round((book.p ?? 0) * 100));
        onNotify('Na sua lista');
      }
      setWish(next);
      persistWish(next);
    },
    [byId, got, onNotify, persistGot, persistWish, wish],
  );

  const toggleGot = useCallback(
    (id: string, checked: boolean) => {
      const next = new Set(got);
      if (checked) next.add(id);
      else next.delete(id);
      setGot(next);
      persistGot(next);
    },
    [got, persistGot],
  );

  const clearWish = useCallback(() => {
    const emptyWish = new Map<string, WishItem>();
    const emptyGot = new Set<string>();
    setWish(emptyWish);
    setGot(emptyGot);
    persistWish(emptyWish);
    persistGot(emptyGot);
  }, [persistGot, persistWish]);

  const setBudget = useCallback((value: number) => {
    const clean = value > 0 ? value : 0;
    setBudgetState(clean);
    localStorage.setItem('g-budget', clean ? String(clean) : '');
  }, []);

  const handleShareAction = useCallback(
    (action: 'merge' | 'replace' | 'ignore') => {
      if (!pendingShare) return;
      if (action === 'merge' || action === 'replace') {
        const next = action === 'replace' ? new Map<string, WishItem>() : new Map(wish);
        if (action === 'replace') {
          const emptyGot = new Set<string>();
          setGot(emptyGot);
          persistGot(emptyGot);
        }
        for (const id of pendingShare) {
          const book = byId.get(id);
          if (book) next.set(id, toWishItem(book));
        }
        setWish(next);
        persistWish(next);
        onNotify(action === 'merge' ? 'Livros adicionados à sua lista' : 'Lista substituída');
      }
      setPendingShare(null);
      clearHash();
    },
    [byId, onNotify, pendingShare, persistGot, persistWish, wish],
  );

  const totals = useMemo<WishTotals>(() => {
    let p = 0;
    let c = 0;
    let np = 0;
    let gp = 0;
    let gn = 0;
    wish.forEach((x, id) => {
      if (x.p != null) {
        p += x.p;
        c += x.c || x.p;
        if (got.has(id)) gp += x.p;
      } else {
        np++;
      }
      if (got.has(id)) gn++;
    });
    return { p, c, np, gp, gn };
  }, [got, wish]);

  return {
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
  };
}
