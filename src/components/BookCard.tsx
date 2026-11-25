import { memo } from 'react';
import type { Book, ViewMode } from '../types';
import { brl } from '../lib/format';
import { CoverArt } from './CoverArt';
import { IconCheck, IconLayers, IconPlus } from './Icons';

interface BookCardProps {
  book: Book;
  view: ViewMode;
  saved: boolean;
  editionCount?: number;
  onOpenBook: (id: string) => void;
  onToggleWish: (id: string) => void;
}

export const BookCard = memo(function BookCard({
  book,
  view,
  saved,
  editionCount = 1,
  onOpenBook,
  onToggleWish,
}: BookCardProps) {
  const saveLabel = `${saved ? 'Tirar da' : 'Pôr na'} minha lista: ${book.t}`;
  const edButton =
    editionCount > 1 ? (
      <button type="button" className="ed-pill" onClick={() => onOpenBook(book.id)}>
        <IconLayers size={13} />
        {editionCount} edições
      </button>
    ) : null;

  if (view === 'list') {
    return (
      <article className="list-card" data-id={book.id}>
        <div className="list-thumb" onClick={() => onOpenBook(book.id)}>
          <CoverArt isbn={book.isbn} title={book.t} img={book.img} showPlaceholder={false} />
        </div>
        <div className="meta">
          <h3 className="title">
            <button className="title-btn" type="button" onClick={() => onOpenBook(book.id)}>
              {book.t}
            </button>
          </h3>
          {book.a ? <p className="author">{book.a}</p> : null}
          <p className="pub">{book.e}</p>
          {edButton}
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
            {saved ? <IconCheck size={18} /> : <IconPlus size={18} />}
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="card" data-id={book.id}>
      <div className="cover">
        <div className="art" onClick={() => onOpenBook(book.id)}>
          <CoverArt isbn={book.isbn} title={book.t} publisher={book.e} img={book.img} />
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
          {saved ? <IconCheck size={18} /> : <IconPlus size={18} />}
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
        {edButton}
      </div>
    </article>
  );
});
