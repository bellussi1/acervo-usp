import { byPriceAsc, getRows, LIST_BASE, norm, type CatalogContext } from '../_lib/catalogo';

type EventContext = CatalogContext;

export async function onRequestHead(): Promise<Response> {
  return new Response(null, {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      'Access-Control-Max-Age': '86400',
    },
  });
}

export async function onRequestGet(context: EventContext): Promise<Response> {
  try {
    const url = new URL(context.request.url);
    const q = url.searchParams.get('q')?.trim() ?? '';
    const genero = norm(url.searchParams.get('genero')?.trim() ?? '');
    const editora = norm(url.searchParams.get('editora')?.trim() ?? '');
    const pminRaw = url.searchParams.get('pmin');
    const pmaxRaw = url.searchParams.get('pmax');
    const ord = url.searchParams.get('ord') ?? 'preco';
    const limitRaw = Number(url.searchParams.get('limit') ?? '60');

    const pmin = pminRaw !== null && pminRaw !== '' && Number.isFinite(Number(pminRaw)) ? Number(pminRaw) : null;
    const pmax = pmaxRaw !== null && pmaxRaw !== '' && Number.isFinite(Number(pmaxRaw)) ? Number(pmaxRaw) : null;
    const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(120, Math.round(limitRaw))) : 60;
    const words = q ? norm(q).split(/\s+/).filter(Boolean) : [];

    const rows = await getRows(context);
    const filtered = rows.filter((row) => {
      for (const w of words) {
        if (!row.searchKey.includes(w)) return false;
      }
      if (genero && !row.normGenero.includes(genero)) return false;
      if (editora && !row.normEditora.includes(editora)) return false;
      if (pmin !== null && (row.preco === null || row.preco < pmin)) return false;
      if (pmax !== null && (row.preco === null || row.preco > pmax)) return false;
      return true;
    });

    if (ord === 'titulo') {
      filtered.sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt'));
    } else if (ord === 'preco-d') {
      filtered.sort((a, b) => Number(a.preco === null) - Number(b.preco === null) || (b.preco ?? 0) - (a.preco ?? 0));
    } else {
      filtered.sort(byPriceAsc);
    }

    const sliced = filtered.slice(0, limit).map(({ isbn, titulo, autor, editora: ed, preco, genero: gen }) => ({
      isbn,
      titulo,
      autor,
      editora: ed,
      preco,
      genero: gen,
    }));

    return new Response(
      JSON.stringify({
        total_encontrado: filtered.length,
        exibindo: sliced.length,
        link_base: LIST_BASE,
        dica: 'Junte os ISBNs escolhidos separados por virgula apos link_base.',
        livros: sliced,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          'Access-Control-Allow-Origin': '*',
        },
      },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Internal error' }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
        },
      },
    );
  }
}
