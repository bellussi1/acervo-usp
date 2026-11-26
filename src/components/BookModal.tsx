import { useEffect, useRef } from 'react';
import type { Book } from '../types';
import { getStand } from '../data/stands';
import { brl, norm } from '../lib/format';
import { CoverArt } from './CoverArt';
import { IconBook, IconCheck, IconLayers, IconPlus, IconUser, IconX } from './Icons';

interface BookModalProps {
  book: Book | null;
  editions: Book[];
  saved: boolean;
  onClose: () => void;
  onToggleWish: (id: string) => void;
  onFilterAuthor: (author: string) => void;
  onFilterPublisher: (publisher: string) => void;
  onSelectBook: (id: string) => void;
}

export function BookModal({
  book,
  editions,
  saved,
  onClose,
  onToggleWish,
  onFilterAuthor,
  onFilterPublisher,
  onSelectBook,
}: BookModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (book && !el.open) el.showModal();
    else if (!book && el.open) el.close();
  }, [book]);

  const pct =
    book && book.c && book.p != null && book.c > book.p
      ? Math.round((1 - book.p / book.c) * 100)
      : 0;

  const pricedEds = editions.map((e) => e.p).filter((p): p is number => p != null);
  const minPrice = pricedEds.length ? Math.min(...pricedEds) : null;
  const maxPrice = pricedEds.length ? Math.max(...pricedEds) : null;
  const hasPriceSpread = editions.length > 1 && minPrice != null && maxPrice != null && maxPrice > minPrice;
  const stand = book ? getStand(book.e) : null;

  return (
    <dialog
      id="dB"
      ref={ref}
      className="modal"
      aria-labelledby="tB"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="panel">
        <div className="sheet-handle" aria-hidden="true" />
        <div className="ph-head">
          <h2 id="tB">Ficha do livro</h2>
          <button className="btn" type="button" onClick={onClose}>
            <IconX size={16} />
            Fechar
          </button>
        </div>
        <div className="ph-body" id="bBody">
          {book ? (
            <>
              <div className="db-top">
                <div className="db-cover">
                  <CoverArt isbn={book.isbn} title={book.t} publisher={book.e} img={book.img} />
                </div>
                <div>
                  <h3 className="db-title">{book.t}</h3>
                  {book.a ? <p className="db-author">{book.a}</p> : null}
                  <p className="db-pub">
                    {book.e}
                    {stand ? (
                      <span className={`stand-badge stand-${stand.space}`}>{stand.label}</span>
                    ) : null}
                  </p>
                </div>
              </div>

              <dl className="db-meta">
                {book.selo && norm(book.selo) !== norm(book.e) ? (
                  <>
                    <dt>Selo</dt>
                    <dd>{book.selo}</dd>
                  </>
                ) : null}
                <dt>Gênero</dt>
                <dd>{book.g}</dd>
                {book.sub ? (
                  <>
                    <dt>Assunto</dt>
                    <dd>{book.sub}</dd>
                  </>
                ) : null}
                {book.isbn ? (
                  <>
                    <dt>ISBN</dt>
                    <dd>{book.isbn}</dd>
                  </>
                ) : null}
                {book.c != null ? (
                  <>
                    <dt>Preço de capa</dt>
                    <dd>{brl(book.c)}</dd>
                  </>
                ) : null}
                <dt>Na feira</dt>
                <dd>
                  {book.p != null
                    ? `${brl(book.p)}${pct ? ` (${pct}% de desconto)` : ''}`
                    : 'Sem preço'}
                </dd>
              </dl>

              <p className="db-stock-note">
                A presença na lista da editora não garante disponibilidade física no estande.
              </p>

              <div className="db-actions">
                {book.a ? (
                  <button
                    className="btn"
                    type="button"
                    id="dbAuthor"
                    onClick={() => onFilterAuthor(book.a)}
                  >
                    <IconUser size={16} />
                    Mais deste autor
                  </button>
                ) : null}
                <button
                  className="btn"
                  type="button"
                  id="dbEd"
                  onClick={() => onFilterPublisher(book.e)}
                >
                  <IconBook size={16} />
                  Catálogo da editora
                </button>
              </div>

              {editions.length > 1 ? (
                <div className="editions">
                  <h4>
                    <IconLayers size={16} />
                    Outras edições na feira ({editions.length})
                  </h4>
                  <div className="ed-list">
                    {editions.map((ed) => {
                      const isBest = hasPriceSpread && ed.p === minPrice;
                      return (
                        <button
                          key={ed.id}
                          type="button"
                          className="ed-item"
                          aria-current={ed.id === book.id ? 'true' : undefined}
                          onClick={() => onSelectBook(ed.id)}
                        >
                          <span>
                            {ed.e}
                            {ed.selo && norm(ed.selo) !== norm(ed.e) ? ` (${ed.selo})` : ''}
                            {ed.a ? ` - ${ed.a}` : ''}
                          </span>
                          <span className="ed-right">
                            {isBest ? <span className="ed-best">Menor preço</span> : null}
                            <b>{ed.p != null ? brl(ed.p) : 'Sem preço'}</b>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </>
          ) : null}
        </div>
        <div className="ph-foot">
          <button
            className="btn ink"
            id="dbToggle"
            type="button"
            onClick={() => book && onToggleWish(book.id)}
          >
            {saved ? <IconCheck size={16} /> : <IconPlus size={16} />}
            {saved ? 'Tirar da minha lista' : 'Pôr na minha lista'}
          </button>
        </div>
      </div>
    </dialog>
  );
}
