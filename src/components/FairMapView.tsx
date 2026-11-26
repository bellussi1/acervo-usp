import { useMemo, useState } from 'react';
import type { WishItem } from '../types';
import {
  getStand,
  ISLAND_GEOM,
  SPACE_META,
  type FairSpace,
  type RouteEntrance,
} from '../data/stands';
import { brl, plural } from '../lib/format';
import { IconArrowUp, IconList } from './Icons';

interface FairMapViewProps {
  wish: Map<string, WishItem>;
  got: Set<string>;
  entrance: RouteEntrance;
  onToggleGot: (id: string, checked: boolean) => void;
  onToggleWish: (id: string) => void;
  onBackToList: () => void;
}

interface IslandBucket {
  space: FairSpace;
  island: number;
  total: number;
  pending: number;
  publishers: Map<string, [string, WishItem][]>;
}

export function FairMapView({
  wish,
  got,
  entrance,
  onToggleGot,
  onToggleWish,
  onBackToList,
}: FairMapViewProps) {
  const { buckets, unmapped } = useMemo(() => {
    const map = new Map<number, IslandBucket>();
    const other = new Map<string, [string, WishItem][]>();

    wish.forEach((item, id) => {
      const stand = getStand(item.e);
      if (!stand) {
        const list = other.get(item.e) ?? [];
        list.push([id, item]);
        other.set(item.e, list);
        return;
      }
      let bucket = map.get(stand.island);
      if (!bucket) {
        bucket = {
          space: stand.space,
          island: stand.island,
          total: 0,
          pending: 0,
          publishers: new Map(),
        };
        map.set(stand.island, bucket);
      }
      bucket.total += 1;
      if (!got.has(id)) bucket.pending += 1;
      const list = bucket.publishers.get(item.e) ?? [];
      list.push([id, item]);
      bucket.publishers.set(item.e, list);
    });

    for (const bucket of map.values()) {
      for (const list of bucket.publishers.values()) {
        list.sort((a, b) => a[1].t.localeCompare(b[1].t, 'pt'));
      }
    }

    return { buckets: map, unmapped: [...other.entries()] };
  }, [wish, got]);

  const defaultSelected = useMemo(() => {
    const islands = [...buckets.values()].sort((a, b) =>
      entrance === 'relogio' ? a.island - b.island : b.island - a.island,
    );
    return (islands.find((x) => x.pending > 0) ?? islands[0])?.island ?? null;
  }, [buckets, entrance]);

  const [selectedIsland, setSelectedIsland] = useState<number | null>(defaultSelected);
  const activeIsland =
    selectedIsland != null && buckets.has(selectedIsland) ? selectedIsland : defaultSelected;
  const activeBucket = activeIsland != null ? buckets.get(activeIsland) ?? null : null;

  const zoneOrder: FairSpace[] =
    entrance === 'relogio' ? ['verde', 'rosa', 'marrom'] : ['marrom', 'rosa', 'verde'];

  const renderDetailCard = (bucket: IslandBucket) => {
    const meta = SPACE_META[bucket.space];
    const pubEntries = [...bucket.publishers.entries()].sort((a, b) =>
      a[0].localeCompare(b[0], 'pt'),
    );
    return (
      <div className="fair-map-detail" aria-live="polite">
        <div className="fair-map-detail-head">
          <span className={`stand-badge stand-${bucket.space}`}>
            {meta.name} · Ilha {String(bucket.island).padStart(2, '0')}
          </span>
          <small>
            {bucket.pending > 0
              ? `${plural(bucket.pending, 'falta pegar', 'faltam pegar')} de ${bucket.total}`
              : `${plural(bucket.total, 'livro já pego', 'livros já pegos')}`}
          </small>
        </div>
        {pubEntries.map(([ed, list]) => (
          <div key={ed} className="fair-map-pub">
            <strong>{ed}</strong>
            {list.map(([id, x]) => {
              const checked = got.has(id);
              return (
                <div className={`wi fair-map-wi${checked ? ' got' : ''}`} key={id}>
                  <input
                    type="checkbox"
                    className="wck"
                    checked={checked}
                    aria-label={`Marcar como pego: ${x.t}`}
                    onChange={(e) => onToggleGot(id, e.target.checked)}
                  />
                  <div className="fair-map-title">
                    <h4>{x.t}</h4>
                  </div>
                  <div className="r">
                    <b>{x.p != null ? brl(x.p) : 'Sem preço'}</b>
                    <button type="button" onClick={() => onToggleWish(id)}>
                      Tirar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="fair-map">
      <div className="fair-map-top">
        <p className="fair-map-hint">
          {entrance === 'relogio'
            ? 'Sentido: Praça do Relógio Solar (01 → 60)'
            : 'Sentido: Raia Olímpica (60 → 01)'}
        </p>
        <div className="fair-map-legend" aria-hidden="true">
          <span>
            <i className="leg-dot leg-todo" /> Com livros
          </span>
          <span>
            <i className="leg-dot leg-done" /> Tudo pego
          </span>
        </div>
      </div>

      {zoneOrder.map((space) => {
        const meta = SPACE_META[space];
        const rects = ISLAND_GEOM.filter((r) => r.space === space);
        let zoneTotal = 0;
        let zonePending = 0;
        for (const r of rects) {
          const b = buckets.get(r.id);
          if (b) {
            zoneTotal += b.total;
            zonePending += b.pending;
          }
        }
        const showDetailHere = activeBucket?.space === space;

        return (
          <section key={space} className="fair-map-zone">
            <header className="fair-map-zhead">
              <span className={`stand-badge stand-${space}`}>{meta.fullName}</span>
              <small>
                {meta.range}
                {zoneTotal > 0 ? ` · ${zoneTotal - zonePending}/${zoneTotal} pegos` : ''}
              </small>
            </header>

            <svg
              className="fair-map-svg"
              viewBox={`0 0 216 ${meta.height}`}
              role="img"
              aria-label={`${meta.fullName} (${meta.range})`}
            >
              <rect x="0" y="0" width="216" height={meta.height} rx="8" fill="#FAF6EE" />
              {rects.map((rect) => {
                const bucket = buckets.get(rect.id);
                const hasItems = Boolean(bucket && bucket.total > 0);
                const allDone = Boolean(bucket && bucket.total > 0 && bucket.pending === 0);
                const isSelected = activeIsland === rect.id;
                const fill = !hasItems ? '#EFE9E3' : allDone ? meta.bg : meta.color;
                const stroke = isSelected
                  ? '#2E1C17'
                  : hasItems
                    ? meta.color
                    : '#C9BEB4';
                const textColor = !hasItems ? '#8C7C75' : allDone ? meta.color : '#FFFFFF';
                const numLabel = String(rect.id).padStart(2, '0');

                return (
                  <g
                    key={rect.id}
                    className={`fair-island${hasItems ? ' has-items' : ''}${isSelected ? ' is-selected' : ''}`}
                    role={hasItems ? 'button' : undefined}
                    tabIndex={hasItems ? 0 : undefined}
                    aria-label={
                      bucket
                        ? `Ilha ${numLabel}: ${bucket.pending} pendentes de ${bucket.total}`
                        : undefined
                    }
                    onClick={hasItems ? () => setSelectedIsland(rect.id) : undefined}
                    onKeyDown={
                      hasItems
                        ? (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedIsland(rect.id);
                            }
                          }
                        : undefined
                    }
                  >
                    <rect
                      x={rect.x}
                      y={rect.y}
                      width={rect.w}
                      height={rect.h}
                      rx="4"
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isSelected ? 2.6 : 1.2}
                    />
                    <text
                      x={rect.x + rect.w / 2}
                      y={rect.y + rect.h / 2 + 4}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill={textColor}
                    >
                      {allDone ? `${numLabel} ✓` : numLabel}
                    </text>
                    {bucket && bucket.pending > 0 ? (
                      <>
                        <circle
                          cx={rect.x + rect.w - 6}
                          cy={rect.y + 6}
                          r="7"
                          fill="#FFF08A"
                          stroke="#2E1C17"
                          strokeWidth="1"
                        />
                        <text
                          x={rect.x + rect.w - 6}
                          y={rect.y + 9}
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight="700"
                          fill="#2E1C17"
                        >
                          {bucket.pending}
                        </text>
                      </>
                    ) : null}
                  </g>
                );
              })}
            </svg>

            {showDetailHere && activeBucket ? renderDetailCard(activeBucket) : null}
          </section>
        );
      })}

      {unmapped.length > 0 ? (
        <p className="fair-map-note">
          Sem estande mapeado: {unmapped.map(([ed]) => ed).join(', ')}.
        </p>
      ) : null}

      <button type="button" className="btn fair-map-back" onClick={onBackToList}>
        <IconList size={15} />
        <IconArrowUp size={14} />
        Voltar para a lista em texto
      </button>
    </div>
  );
}
