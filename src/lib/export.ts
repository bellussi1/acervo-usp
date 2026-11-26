import type { Book, WishItem, WishTotals } from '../types';
import {
  comparePublishersByRoute,
  getStand,
  ISLAND_GEOM,
  SPACE_META,
  type FairSpace,
  type RouteEntrance,
  type RouteOrder,
} from '../data/stands';
import { brl, plural } from './format';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function groupWishlistByPublisher(
  wish: Map<string, WishItem>,
  order: RouteOrder = 'route',
  entrance: RouteEntrance = 'relogio',
): [string, [string, WishItem][]][] {
  const byEd: Record<string, [string, WishItem][]> = {};
  wish.forEach((item, id) => {
    (byEd[item.e] ??= []).push([id, item]);
  });
  return Object.keys(byEd)
    .sort((a, b) =>
      order === 'route' ? comparePublishersByRoute(a, b, entrance) : a.localeCompare(b, 'pt'),
    )
    .map((ed) => [ed, byEd[ed].sort((a, b) => a[1].t.localeCompare(b[1].t, 'pt'))]);
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted mobile webviews
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export async function copyWishlistText(
  wish: Map<string, WishItem>,
  got: Set<string>,
  totals: WishTotals,
  order: RouteOrder = 'route',
  entrance: RouteEntrance = 'relogio',
): Promise<boolean> {
  if (!wish.size) return false;
  const groups = groupWishlistByPublisher(wish, order, entrance);
  const routeNote =
    order === 'route'
      ? ` · Rota: ${entrance === 'relogio' ? 'Relógio Solar (01 → 60)' : 'Raia Olímpica (60 → 01)'}`
      : '';
  let text = `Minha lista da Festa do Livro da USP 2026${routeNote}\n`;
  for (const [ed, list] of groups) {
    const stand = getStand(ed);
    text += stand ? `\n${ed} [${stand.label}]\n` : `\n${ed}\n`;
    for (const [id, x] of list) {
      const mark = got.has(id) ? '[x] ' : '[ ] ';
      const author = x.a ? ` (${x.a})` : '';
      const price = x.p != null ? brl(x.p) : 'sem preço';
      text += `${mark}${x.t}${author} - ${price}\n`;
    }
  }
  text += `\nTotal: ${brl(totals.p)} (${plural(wish.size, 'livro', 'livros')})\n`;
  return copyToClipboard(text);
}

export function encodeCompactList(ids: Iterable<string>, indexById: Map<string, number>): string {
  const indices = new Set<number>();
  for (const id of ids) {
    const idx = indexById.get(id);
    if (idx == null || idx < 0) return '';
    indices.add(idx);
  }
  if (!indices.size) return '';
  const sorted = [...indices].sort((a, b) => a - b);
  const bytes: number[] = [];
  let prev = 0;
  for (const idx of sorted) {
    let delta = idx - prev;
    prev = idx;
    while (delta >= 0x80) {
      bytes.push((delta & 0x7f) | 0x80);
      delta >>>= 7;
    }
    bytes.push(delta);
  }
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeCompactList(encoded: string, books: Book[]): string[] {
  if (!encoded || !books.length) return [];
  try {
    const b64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const bin = atob(padded);
    const out: string[] = [];
    let prev = 0;
    let acc = 0;
    let shift = 0;
    for (let i = 0; i < bin.length; i++) {
      const byte = bin.charCodeAt(i);
      acc |= (byte & 0x7f) << shift;
      if ((byte & 0x80) === 0) {
        const idx = prev + acc;
        if (idx < 0 || idx >= books.length) return [];
        out.push(books[idx].id);
        prev = idx;
        acc = 0;
        shift = 0;
      } else {
        shift += 7;
        if (shift > 28) return [];
      }
    }
    return shift === 0 ? out : [];
  } catch {
    return [];
  }
}

export async function copyWishlistLink(
  wish: Map<string, WishItem>,
  indexById?: Map<string, number>,
): Promise<boolean> {
  if (!wish.size) return false;
  const compact = indexById?.size ? encodeCompactList(wish.keys(), indexById) : '';
  const hash = compact ? `#l=${compact}` : `#lista=${encodeURIComponent([...wish.keys()].join(','))}`;
  const url = `${location.origin}${location.pathname}${hash}`;
  return copyToClipboard(url);
}

export async function exportWishlistPdf(
  wish: Map<string, WishItem>,
  got: Set<string>,
  totals: WishTotals,
  budget: number,
  order: RouteOrder = 'route',
  entrance: RouteEntrance = 'relogio',
): Promise<boolean> {
  if (!wish.size) return false;
  try {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    const pageW = 210;
    const margin = 14;
    const contentW = pageW - margin * 2;
    const groups = groupWishlistByPublisher(wish, order, entrance);
    const hoje = new Date().toLocaleDateString('pt-BR');

    const drawPageChrome = (pageNum: number) => {
      // Top 3-color Festa strip
      const segW = pageW / 3;
      doc.setFillColor(216, 0, 115);
      doc.rect(0, 0, segW, 3, 'F');
      doc.setFillColor(217, 85, 0);
      doc.rect(segW, 0, segW, 3, 'F');
      doc.setFillColor(255, 240, 138);
      doc.rect(segW * 2, 0, segW + 1, 3, 'F');

      // Footer on every page
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(99, 83, 76);
      doc.text(
        'acervousp.bellussi.dev - Projeto independente, sem vínculo com a USP/Edusp. Confira o preço no estande.',
        margin,
        288,
      );
      doc.text(`Pág. ${pageNum}`, pageW - margin, 288, { align: 'right' });
    };

    let pageNum = 1;
    drawPageChrome(pageNum);
    let y = 14;

    const ensureSpace = (neededMm: number) => {
      if (y + neededMm <= 272) return;
      doc.addPage();
      pageNum += 1;
      drawPageChrome(pageNum);
      y = 14;
    };

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(19);
    doc.setTextColor(46, 28, 23);
    doc.text('Minha lista - 28ª Festa do Livro da USP', margin, y);
    y += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(99, 83, 76);
    const routeLabel =
      order === 'route'
        ? ` · Rota: ${entrance === 'relogio' ? 'Relógio Solar (01 -> 60)' : 'Raia Olímpica (60 -> 01)'}`
        : '';
    doc.text(`25 a 29 de novembro de 2026 · Gerada em ${hoje}${routeLabel}`, margin, y);
    y += 6;

    // Summary banner
    const budNote =
      budget > 0
        ? ` Orçamento: ${brl(budget)}${
            totals.p > budget
              ? ` (passou ${brl(totals.p - budget)})`
              : ` (sobra ${brl(budget - totals.p)})`
          }.`
        : '';
    const unpricedNote = totals.np ? ` ${plural(totals.np, 'livro sem preço', 'livros sem preço')}.` : '';
    const sumDetail = `${plural(wish.size, 'livro', 'livros')}. Sem desconto: ${brl(totals.c)}. Economia: ${brl(totals.c - totals.p)}.${unpricedNote}${budNote}`;
    const detailLines = doc.splitTextToSize(sumDetail, contentW - 50) as string[];
    const boxH = Math.max(14, 7 + detailLines.length * 4.5);

    doc.setFillColor(255, 240, 138);
    doc.roundedRect(margin, y, contentW, boxH, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(46, 28, 23);
    doc.text(brl(totals.p), margin + 4, y + 9.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(detailLines, margin + 44, y + 6.5);
    y += boxH + 7;

    // Groups by publisher
    for (const [ed, list] of groups) {
      const sub = list.reduce((sum, [, x]) => sum + (x.p || 0), 0);
      const stand = getStand(ed);
      const edHeader = stand ? `${ed} [${stand.label}]` : ed;
      ensureSpace(16);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(46, 28, 23);
      doc.text(edHeader, margin, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(99, 83, 76);
      doc.text(`${plural(list.length, 'livro', 'livros')}, ${brl(sub)}`, pageW - margin, y, {
        align: 'right',
      });
      y += 2;
      doc.setDrawColor(46, 28, 23);
      doc.setLineWidth(0.5);
      doc.line(margin, y, pageW - margin, y);
      y += 4.5;

      for (const [id, x] of list) {
        const checked = got.has(id);
        const titleW = contentW - 36;
        const titleLines = doc.splitTextToSize(x.t, titleW) as string[];
        const authorLines = x.a ? (doc.splitTextToSize(x.a, titleW) as string[]) : [];
        const rowH = Math.max(8, titleLines.length * 4.3 + authorLines.length * 3.8 + 2.5);
        ensureSpace(rowH + 2);

        // Vector checkbox square
        doc.setDrawColor(46, 28, 23);
        doc.setLineWidth(0.4);
        doc.rect(margin, y - 3.2, 3.6, 3.6);
        if (checked) {
          doc.setLineWidth(0.55);
          doc.line(margin + 0.7, y - 1.4, margin + 1.5, y - 0.3);
          doc.line(margin + 1.5, y - 0.3, margin + 3.0, y - 2.6);
        }

        // Title + Author
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        if (checked) doc.setTextColor(140, 124, 117);
        else doc.setTextColor(46, 28, 23);
        doc.text(titleLines, margin + 6.5, y);

        let textBottom = y + (titleLines.length - 1) * 4.3;
        if (authorLines.length) {
          textBottom += 4.0;
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(99, 83, 76);
          doc.text(authorLines, margin + 6.5, textBottom);
        }

        // Price column
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        if (checked) doc.setTextColor(140, 124, 117);
        else doc.setTextColor(46, 28, 23);
        doc.text(x.p != null ? brl(x.p) : 'Sem preço', pageW - margin, y, { align: 'right' });

        if (x.c != null && x.p != null && x.c !== x.p) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(140, 124, 117);
          doc.text(`de ${brl(x.c)}`, pageW - margin, y + 3.8, { align: 'right' });
        }

        const lineY = Math.max(textBottom, y + (x.c != null && x.p != null && x.c !== x.p ? 4 : 0)) + 2.5;
        doc.setDrawColor(229, 220, 212);
        doc.setLineWidth(0.25);
        doc.line(margin, lineY, pageW - margin, lineY);
        y = lineY + 4.2;
      }
      y += 2;
    }

    // Dedicated vector map page with user's islands highlighted
    doc.addPage();
    pageNum += 1;
    drawPageChrome(pageNum);

    interface PdfIslandBucket {
      space: FairSpace;
      island: number;
      total: number;
      pending: number;
      publishers: Map<string, number>;
    }
    const islandBuckets = new Map<number, PdfIslandBucket>();
    const unmappedEds = new Map<string, number>();

    wish.forEach((item, id) => {
      const stand = getStand(item.e);
      if (!stand) {
        unmappedEds.set(item.e, (unmappedEds.get(item.e) ?? 0) + 1);
        return;
      }
      let bucket = islandBuckets.get(stand.island);
      if (!bucket) {
        bucket = {
          space: stand.space,
          island: stand.island,
          total: 0,
          pending: 0,
          publishers: new Map(),
        };
        islandBuckets.set(stand.island, bucket);
      }
      bucket.total += 1;
      if (!got.has(id)) bucket.pending += 1;
      bucket.publishers.set(item.e, (bucket.publishers.get(item.e) ?? 0) + 1);
    });

    y = 14;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(46, 28, 23);
    doc.text('Mapa da sua rota - 28ª Festa do Livro da USP', margin, y);
    y += 5.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(99, 83, 76);
    const dirLabel =
      entrance === 'relogio'
        ? 'Sentido: Praça do Relógio Solar (Ilha 01 -> 60)'
        : 'Sentido: Raia Olímpica (Ilha 60 -> 01)';
    doc.text(`${dirLabel} · ${plural(islandBuckets.size, 'ilha na lista', 'ilhas na lista')}`, margin, y);
    y += 5.5;

    // Legend row
    doc.setFillColor(46, 28, 23);
    doc.rect(margin, y - 2.6, 3, 3, 'F');
    doc.setFontSize(8.5);
    doc.text('Com livros seus (nº pendente)', margin + 4.5, y);

    doc.setFillColor(230, 245, 238);
    doc.setDrawColor(22, 101, 62);
    doc.rect(margin + 56, y - 2.6, 3, 3, 'FD');
    doc.text('Tudo pego (ok)', margin + 60.5, y);

    doc.setFillColor(246, 207, 213);
    doc.setDrawColor(227, 82, 98);
    doc.rect(margin + 90, y - 2.6, 3, 3, 'FD');
    doc.text('Demais ilhas', margin + 94.5, y);
    y += 6;

    // 3 sector maps side-by-side (walking order left -> right)
    const zoneOrder: FairSpace[] =
      entrance === 'relogio' ? ['verde', 'rosa', 'marrom'] : ['marrom', 'rosa', 'verde'];
    const colW = 58;
    const colGap = 4;
    const svgScale = 54 / 216; // 0.25mm per SVG unit
    const mapStartY = y;
    const flipY = entrance === 'raia';
    let maxMapBottom = mapStartY;

    zoneOrder.forEach((space, idx) => {
      const meta = SPACE_META[space];
      const x0 = margin + idx * (colW + colGap);
      const mapBodyH = meta.height * svgScale;
      const boxH = 7 + mapBodyH + 2;
      maxMapBottom = Math.max(maxMapBottom, mapStartY + boxH);

      // Card border & cream floor
      doc.setFillColor(252, 245, 214);
      doc.setDrawColor(210, 200, 190);
      doc.setLineWidth(0.3);
      doc.roundedRect(x0, mapStartY, colW, boxH, 1.5, 1.5, 'FD');

      // Colored header strip
      const [hr, hg, hb] = hexToRgb(meta.headerBg);
      doc.setFillColor(hr, hg, hb);
      doc.rect(x0, mapStartY, colW, 7, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(255, 255, 255);
      doc.text(meta.fullName.toUpperCase(), x0 + 2.5, mapStartY + 4.7);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.text(meta.range.replace('Ilhas ', ''), x0 + colW - 2.5, mapStartY + 4.7, { align: 'right' });

      const floorTop = mapStartY + 7.5;
      const rects = ISLAND_GEOM.filter((r) => r.space === space);
      const [ar, ag, ab] = hexToRgb(meta.color);
      const [ir, ig, ib] = hexToRgb(meta.inactiveFill);
      const [sr, sg, sb] = hexToRgb(meta.inactiveStroke);
      const [br, bg, bb] = hexToRgb(meta.bg);

      for (const r of rects) {
        const ySvg = flipY ? meta.height - r.y - r.h : r.y;
        const rx = x0 + 2 + r.x * svgScale;
        const ry = floorTop + ySvg * svgScale;
        const rw = r.w * svgScale;
        const rh = r.h * svgScale;
        const bucket = islandBuckets.get(r.id);
        const hasItems = Boolean(bucket && bucket.total > 0);
        const allDone = Boolean(bucket && bucket.total > 0 && bucket.pending === 0);

        if (!hasItems) {
          doc.setFillColor(ir, ig, ib);
          doc.setDrawColor(sr, sg, sb);
          doc.setLineWidth(0.2);
        } else if (allDone) {
          doc.setFillColor(br, bg, bb);
          doc.setDrawColor(ar, ag, ab);
          doc.setLineWidth(0.4);
        } else {
          doc.setFillColor(ar, ag, ab);
          doc.setDrawColor(46, 28, 23);
          doc.setLineWidth(0.45);
        }
        doc.roundedRect(rx, ry, rw, rh, 0.8, 0.8, 'FD');

        const num = String(r.id).padStart(2, '0');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(hasItems ? 7 : 6.2);
        if (!hasItems) doc.setTextColor(46, 28, 23);
        else if (allDone) doc.setTextColor(ar, ag, ab);
        else doc.setTextColor(255, 255, 255);
        doc.text(allDone ? `${num} ok` : num, rx + rw / 2, ry + rh / 2 + 1.1, { align: 'center' });

        if (bucket && bucket.pending > 0) {
          const cx = rx + rw - 1.4;
          const cy = ry + 1.4;
          doc.setFillColor(255, 240, 138);
          doc.setDrawColor(46, 28, 23);
          doc.setLineWidth(0.25);
          doc.circle(cx, cy, 1.85, 'FD');
          doc.setFontSize(5.5);
          doc.setTextColor(46, 28, 23);
          doc.text(String(bucket.pending), cx, cy + 0.75, { align: 'center' });
        }
      }
    });

    y = maxMapBottom + 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(99, 83, 76);
    const landmarkLegend =
      entrance === 'relogio'
        ? 'Praça do Relógio Solar (Posto Médico)  |  Centro: Info, Água, Alimentação e Banheiros  |  Raia Olímpica (Água)'
        : 'Raia Olímpica (Água)  |  Centro: Info, Água, Alimentação e Banheiros  |  Praça do Relógio Solar (Posto Médico)';
    doc.text(landmarkLegend, margin + contentW / 2, y, { align: 'center' });

    y += 6.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(46, 28, 23);
    doc.text('Resumo das suas paradas (ordem da rota)', margin, y);
    y += 2;
    doc.setDrawColor(46, 28, 23);
    doc.setLineWidth(0.4);
    doc.line(margin, y, pageW - margin, y);
    y += 5;

    const orderedStops = [...islandBuckets.values()].sort((a, b) =>
      entrance === 'relogio' ? a.island - b.island : b.island - a.island,
    );
    const stopColW = (contentW - 6) / 2;
    const stopLines: string[] = orderedStops.map((b, idx) => {
      const pubsText = [...b.publishers.entries()]
        .sort((a, c) => a[0].localeCompare(c[0], 'pt'))
        .map(([ed, count]) => `${ed} (${count})`)
        .join(', ');
      const spaceLabel = SPACE_META[b.space].name;
      return `${idx + 1}. [${spaceLabel} · Ilha ${String(b.island).padStart(2, '0')}] ${pubsText}`;
    });
    if (unmappedEds.size > 0) {
      const extra = [...unmappedEds.entries()]
        .map(([ed, count]) => `${ed} (${count})`)
        .join(', ');
      stopLines.push(`Sem estande mapeado: ${extra}`);
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(46, 28, 23);

    const stopStartY = y;
    let col = 0;
    let colY = stopStartY;
    for (const entry of stopLines) {
      const wrapped = doc.splitTextToSize(entry, stopColW) as string[];
      const needH = wrapped.length * 3.8 + 1.8;
      if (colY + needH > 274) {
        if (col === 0) {
          col = 1;
          colY = stopStartY;
        } else {
          doc.addPage();
          pageNum += 1;
          drawPageChrome(pageNum);
          col = 0;
          colY = 14;
        }
      }
      const cx = margin + col * (stopColW + 6);
      doc.text(wrapped, cx, colY);
      colY += needH;
    }

    doc.save('lista-festa-do-livro-usp-2026.pdf');
    return true;
  } catch {
    return false;
  }
}
