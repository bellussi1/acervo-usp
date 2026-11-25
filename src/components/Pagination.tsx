import { IconChevronLeft, IconChevronRight } from './Icons';

interface PaginationProps {
  page: number;
  pages: number;
  position?: 'top' | 'bottom';
  onPageChange: (nextPage: number) => void;
}

export function Pagination({ page, pages, position = 'bottom', onPageChange }: PaginationProps) {
  if (pages <= 1) return null;

  const visible = [...new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages))].sort(
    (a, b) => a - b,
  );

  const items: (number | 'gap-left' | 'gap-right')[] = [];
  let last = 0;
  for (const p of visible) {
    if (p - last > 1) items.push(last === 1 ? 'gap-left' : 'gap-right');
    items.push(p);
    last = p;
  }

  return (
    <nav
      className={position === 'top' ? 'pager pager-top' : 'pager'}
      id={position === 'top' ? 'pagerTop' : 'pager'}
      aria-label={position === 'top' ? 'Paginação superior' : 'Paginação inferior'}
    >
      <button
        type="button"
        aria-label="Página anterior"
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
      >
        <IconChevronLeft size={18} />
      </button>
      {items.map((item) =>
        typeof item === 'number' ? (
          <button
            key={item}
            type="button"
            data-p={item}
            aria-current={item === page ? 'page' : undefined}
            aria-label={`Página ${item}`}
            onClick={() => onPageChange(item)}
          >
            {item}
          </button>
        ) : (
          <span className="gap" key={item}>
            …
          </span>
        ),
      )}
      <button
        type="button"
        aria-label="Próxima página"
        disabled={page === pages}
        onClick={() => onPageChange(page + 1)}
      >
        <IconChevronRight size={18} />
      </button>
    </nav>
  );
}
