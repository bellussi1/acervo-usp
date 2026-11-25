import type { Book } from '../types';
import { brl } from '../lib/format';
import { CoverArt } from './CoverArt';

interface BookCardProps {
  book: Book;
  saved: boolean;
  onOpenBook: (id: string) => void;
  onToggleWish: (id: string) => void;
}

export function BookCard({ book, saved, onOpenBook, onToggleWish }: BookCardProps) {
  return (
    <article className="card" data-id={book.id}>
      <div className="cover">
        <div className="art" onClick={() => onOpenBook(book.id)}>
          <CoverArt isbn={book.isbn} title={book.t} />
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
          aria-label={`${saved ? 'Tirar da' : 'Pôr na'} minha lista: ${book.t}`}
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
