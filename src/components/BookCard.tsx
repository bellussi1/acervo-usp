import type { Book, ViewMode } from '../types';
import { brl } from '../lib/format';
import { CoverArt } from './CoverArt';

interface BookCardProps {
  book: Book;
  view: ViewMode;
  saved: boolean;
  onOpenBook: (id: string) => void;
  onToggleWish: (id: string) => void;
}

export function BookCard({ book, view, saved, onOpenBook, onToggleWish }: BookCardProps) {
  const saveLabel = `${saved ? 'Tirar da' : 'Pôr na'} minha lista: ${book.t}`;

  if (view === 'list') {
    return (
      <article className="list-card" data-id={book.id}>
        <div className="list-thumb" onClick={() => onOpenBook(book.id)}>
          <CoverArt isbn={book.isbn} title={book.t} showPlaceholder={false} />
        </div>
        <div className="meta">
          <h3 className="title">
            <button className="title-btn" type="button" onClick={() => onOpenBook(book.id)}>
              {book.t}
            </button>
          </h3>
          {book.a ? <p className="author">{book.a}</p> : null}
          <p className="pub">{book.e}</p>
        </div>
        <div className="list-actions">
          {book.p != null ? (
            <button
              type="button"
              className="list-price"
              onClick={() => onOpenBook(book.id)}
            >
              <b>{brl(book.p)}</b>
              {book.c != null && book.c !== book.p ? <s>{brl(book.c)}</s> : null}
            </button>
          ) : (
            <button
              type="button"
              className="list-price none"
              onClick={() => onOpenBook(book.id)}
            >
              <b>Sem preço</b>
            </button>
          )}
          <button
            className="save"
            type="button"
            aria-pressed={saved}
            aria-label={saveLabel}
            onClick={() => onToggleWish(book.id)}
          >
            {saved ? '✓' : '+'}
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="card" data-id={book.id}>
      <div className="cover">
        <div className="art" onClick={() => onOpenBook(book.id)}>
          <CoverArt isbn={book.isbn} title={book.t} publisher={book.e} />
        </div>
        {book.p != null ? (
          <div className="price" onClick={() => onOpenBook(book.id)}>
            <b>{brl(book.p)}</b>
            {book.c != null && book.c !== book.p ? <s>{brl(book.c)}</s> : null}
          </div>
        ) : (
          <div className="price none" onClick={() => onOpenBook(book.id)}>
            <b>Sem preço</b>
          </div>
        )}
        <button
          className="save"
          type="button"
          aria-pressed={saved}
          aria-label={saveLabel}
          onClick={() => onToggleWish(book.id)}
        >
          {saved ? '✓' : '+'}
        </button>
      </div>
      <div className="meta">
        <h3 className="title">
          <button className="title-btn" type="button" onClick={() => onOpenBook(book.id)}>
            {book.t}
          </button>
        </h3>
        {book.a ? <p className="author">{book.a}</p> : null}
        <p className="pub">{book.e}</p>
      </div>
    </article>
  );
}
