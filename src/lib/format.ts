export function brl(n: number): string {
  return 'R$ ' + n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+,)/g, '.');
}

export function norm(s: string): string {
  return (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function escHtml(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

export function plural(n: number, singular: string, pluralWord: string): string {
  return n.toLocaleString('pt-BR') + ' ' + (n === 1 ? singular : pluralWord);
}

export function toIsbn10(isbn13: string): string | null {
  if (!/^978\d{10}$/.test(isbn13)) return null;
  const digits = isbn13.slice(3, 12).split('').map(Number);
  let sum = 0;
  digits.forEach((d, idx) => {
    sum += d * (10 - idx);
  });
  const check = (11 - (sum % 11)) % 11;
  return isbn13.slice(3, 12) + (check === 10 ? 'X' : String(check));
}

export function coverUrl(isbn: string): string {
  const isbn10 = toIsbn10(isbn);
  return isbn10 ? `https://m.media-amazon.com/images/P/${isbn10}.01.L.jpg` : '';
}

export function coreTitle(title: string): string {
  const cleaned = norm(title)
    .replace(/\((?:nova\s+edicao|edicao[^)]*|capa\s+(?:dura|comum)|reimpressao|bolso)[^)]*\)/g, ' ')
    .replace(/\s*-\s*(?:capa\s+(?:dura|comum)|edicao\s+de\s+bolso)\s*$/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  return cleaned.length >= 3 ? cleaned : '';
}
