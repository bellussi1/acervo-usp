import type { WishItem, WishTotals } from '../types';
import { brl, escHtml, plural } from './format';

function groupWishlistByPublisher(wish: Map<string, WishItem>): [string, [string, WishItem][]][] {
  const byEd: Record<string, [string, WishItem][]> = {};
  wish.forEach((item, id) => {
    (byEd[item.e] ??= []).push([id, item]);
  });
  return Object.keys(byEd)
    .sort((a, b) => a.localeCompare(b, 'pt'))
    .map((ed) => [ed, byEd[ed].sort((a, b) => a[1].t.localeCompare(b[1].t, 'pt'))]);
}

export async function copyWishlistText(
  wish: Map<string, WishItem>,
  got: Set<string>,
  totals: WishTotals,
): Promise<boolean> {
  if (!wish.size) return false;
  const groups = groupWishlistByPublisher(wish);
  let text = 'Minha lista da Festa do Livro da USP 2026\n';
  for (const [ed, list] of groups) {
    text += `\n${ed}\n`;
    for (const [id, x] of list) {
      const mark = got.has(id) ? '[x] ' : '[ ] ';
      const author = x.a ? ` (${x.a})` : '';
      const price = x.p != null ? brl(x.p) : 'sem preço';
      text += `${mark}${x.t}${author} - ${price}\n`;
    }
  }
  text += `\nTotal: ${brl(totals.p)} (${plural(wish.size, 'livro', 'livros')})\n`;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export async function copyWishlistLink(wish: Map<string, WishItem>): Promise<boolean> {
  if (!wish.size) return false;
  const url = `${location.origin}${location.pathname}#lista=${encodeURIComponent([...wish.keys()].join(','))}`;
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    return false;
  }
}

export function exportWishlistPdf(
  wish: Map<string, WishItem>,
  got: Set<string>,
  totals: WishTotals,
  budget: number,
): boolean {
  if (!wish.size) return false;
  const groups = groupWishlistByPublisher(wish);
  const hoje = new Date().toLocaleDateString('pt-BR');

  let rows = '';
  for (const [ed, list] of groups) {
    const sub = list.reduce((sum, [, x]) => sum + (x.p || 0), 0);
    rows += `<section><h2>${escHtml(ed)}<span>${plural(list.length, 'livro', 'livros')}, ${brl(sub)}</span></h2><table>`;
    for (const [id, x] of list) {
      const checked = got.has(id);
      const oldPrice = x.c && x.p != null && x.c !== x.p ? `<s>${brl(x.c)}</s> ` : '';
      const finalPrice = x.p != null ? brl(x.p) : 'sem preço';
      rows += `<tr${checked ? ' class="got"' : ''}><td class="ck">${checked ? '✓' : ''}</td><td><b>${escHtml(x.t)}</b>${x.a ? `<br><small>${escHtml(x.a)}</small>` : ''}</td><td class="n">${oldPrice}<b>${finalPrice}</b></td></tr>`;
    }
    rows += '</table></section>';
  }

  const budNote =
    budget > 0
      ? ` Orçamento: ${brl(budget)}${totals.p > budget ? ` (passou ${brl(totals.p - budget)})` : ` (sobra ${brl(budget - totals.p)})`}.`
      : '';
  const unpricedNote = totals.np ? ` ${plural(totals.np, 'livro sem preço', 'livros sem preço')}.` : '';

  const html =
    '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Minha lista - Festa do Livro da USP 2026</title>' +
    '<link href="https://fonts.googleapis.com/css2?family=Zilla+Slab:wght@400;600;700&display=swap" rel="stylesheet">' +
    '<style>@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:11pt/1.35 system-ui,sans-serif;color:#2E1C17;margin:0}' +
    'h1{font:700 22pt/1.1 "Zilla Slab",Georgia,serif;margin:0}.sub{color:#63534C;margin:4px 0 12px}' +
    '.tot{display:flex;gap:16px;align-items:baseline;background:#FFF08A;padding:12px 16px;border-radius:4px;margin-bottom:16px}.tot b{font:700 20pt "Zilla Slab",Georgia,serif}' +
    'h2{font:700 13pt "Zilla Slab",Georgia,serif;margin:16px 0 4px;display:flex;justify-content:space-between;border-bottom:2px solid #2E1C17;padding-bottom:4px}h2 span{font:400 9.5pt system-ui,sans-serif;color:#63534C}' +
    'section{break-inside:avoid-page}table{width:100%;border-collapse:collapse}td{padding:6px 4px;border-bottom:1px solid #E5DCD4;vertical-align:top}tr{break-inside:avoid}' +
    'td.ck{width:20px;font-weight:700;text-align:center}tr:not(.got) td.ck:before{content:"";display:inline-block;width:12px;height:12px;border:1.5px solid #2E1C17;border-radius:2px;margin-top:2px}' +
    'tr.got td{opacity:.55}tr.got td b{text-decoration:line-through}' +
    'td b{font-family:"Zilla Slab",Georgia,serif;font-weight:600}small{color:#63534C}td.n{text-align:right;white-space:nowrap}s{color:#8C7C75;font-size:9pt}' +
    '.foot{margin-top:16px;color:#63534C;font-size:8.5pt}</style></head><body>' +
    `<h1>Minha lista da Festa do Livro da USP</h1><p class="sub">28ª edição, 25 a 29 de novembro de 2026. Gerada em ${hoje}.</p>` +
    `<div class="tot"><b>${brl(totals.p)}</b><span>${plural(wish.size, 'livro', 'livros')}. Sem desconto: ${brl(totals.c)}. Economia: ${brl(totals.c - totals.p)}.${unpricedNote}${budNote}</span></div>` +
    `${rows}<p class="foot">Projeto independente, sem vínculo com a USP/Edusp. Preços conforme as listas das editoras; confira no estande antes de pagar. acervousp.bellussi.dev</p></body></html>`;

  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(frame);

  const doc = frame.contentWindow?.document;
  if (!doc) {
    frame.remove();
    return false;
  }
  doc.open();
  doc.write(html);
  doc.close();

  const triggerPrint = () => {
    try {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
    } finally {
      window.setTimeout(() => frame.remove(), 60000);
    }
  };
  const ready = doc.fonts ? doc.fonts.ready : Promise.resolve();
  Promise.race([ready, new Promise((resolve) => window.setTimeout(resolve, 1500))]).then(() =>
    window.setTimeout(triggerPrint, 150),
  );
  return true;
}
