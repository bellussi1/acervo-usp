import { useMemo, useState } from 'react';
import type { WishItem } from '../types';
import {
  getIslandPublishers,
  getIslandSpace,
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
  onOpenBook: (id: string) => void;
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
  onOpenBook,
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
    return (islands.find((x) => x.pending > 0) ?? islands[0])?.island ?? 1;
  }, [buckets, entrance]);

  const [selectedIsland, setSelectedIsland] = useState<number>(defaultSelected);
  const activeIsland = selectedIsland;
  const activeSpace = getIslandSpace(activeIsland);
  const activeBucket = buckets.get(activeIsland) ?? null;

  const zoneOrder: FairSpace[] =
    entrance === 'relogio' ? ['verde', 'rosa', 'marrom'] : ['marrom', 'rosa', 'verde'];

  const renderDetailCard = (islandNum: number, space: FairSpace, bucket: IslandBucket | null) => {
    const meta = SPACE_META[space];
    const allIslandPubs = getIslandPublishers(islandNum);
    const wishPubs = bucket
      ? [...bucket.publishers.entries()].sort((a, b) => a[0].localeCompare(b[0], 'pt'))
      : [];
    const wishPubSet = new Set(wishPubs.map(([ed]) => ed.toLowerCase()));
    const extraPubs = allIslandPubs.filter((p) => !wishPubSet.has(p.toLowerCase()));

    return (
      <div className="fair-map-detail" aria-live="polite">
        <div className="fair-map-detail-head">
          <span className={`stand-badge stand-${space}`}>
            {meta.name} · Ilha {String(islandNum).padStart(2, '0')}
          </span>
          <small>
            {bucket
              ? bucket.pending > 0
                ? `${plural(bucket.pending, 'falta pegar', 'faltam pegar')} de ${bucket.total}`
                : `${plural(bucket.total, 'livro já pego', 'livros já pegos')}`
              : `${allIslandPubs.length} editoras nesta ilha`}
          </small>
        </div>
        {wishPubs.map(([ed, list]) => (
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
                    <button
                      type="button"
                      className="wi-info-btn"
                      aria-label={`Ver detalhes de ${x.t}`}
                      onClick={() => onOpenBook(id)}
                    >
                      <h4>{x.t}</h4>
                    </button>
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
        {extraPubs.length > 0 ? (
          <p className="fair-map-others">
            {bucket ? 'Também nesta ilha: ' : 'Editoras desta ilha: '}
            {extraPubs.join(', ')}.
          </p>
        ) : null}
      </div>
    );
  };

  return (
    <div className="fair-map">
      <div className="fair-map-top">
        <div className="fair-map-legend" aria-hidden="true">
          <span>
            <i className="leg-dot leg-todo" /> Com livros seus
          </span>
          <span>
            <i className="leg-dot leg-done" /> Tudo pego
          </span>
          <span>
            <i className="leg-dot leg-empty" /> Outras ilhas (toque p/ ver editoras)
          </span>
        </div>
      </div>

      <div className="fair-map-gate">
        ↓{' '}
        {entrance === 'relogio'
          ? 'Entrada Praça do Relógio Solar · Posto Médico (Ilha 01)'
          : 'Entrada Raia Olímpica · Água (Ilha 60)'}
      </div>

      {zoneOrder.map((space, zIdx) => {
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
        const showDetailHere = activeSpace === space;
        const flipY = entrance === 'raia';

        return (
          <div key={space} id={`map-zone-${space}`}>
            <section className="fair-map-zone">
              <header className="fair-map-zhead" style={{ backgroundColor: meta.headerBg }}>
                <span>{meta.fullName}</span>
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
                <rect x="0" y="0" width="216" height={meta.height} rx="8" fill="#FCF5D6" />
                {rects.map((rect) => {
                  const yPos = flipY ? meta.height - rect.y - rect.h : rect.y;
                  const bucket = buckets.get(rect.id);
                  const hasItems = Boolean(bucket && bucket.total > 0);
                  const allDone = Boolean(bucket && bucket.total > 0 && bucket.pending === 0);
                  const isSelected = activeIsland === rect.id;
                  const fill = !hasItems ? meta.inactiveFill : allDone ? meta.bg : meta.color;
                  const stroke = isSelected
                    ? '#2E1C17'
                    : hasItems
                      ? meta.color
                      : meta.inactiveStroke;
                  const textColor = !hasItems ? '#2E1C17' : allDone ? meta.color : '#FFFFFF';
                  const numLabel = String(rect.id).padStart(2, '0');

                  return (
                    <g
                      key={rect.id}
                      className={`fair-island${hasItems ? ' has-items' : ''}${isSelected ? ' is-selected' : ''}`}
                      role="button"
                      tabIndex={0}
                      aria-label={
                        bucket
                          ? `Ilha ${numLabel}: ${bucket.pending} pendentes de ${bucket.total}`
                          : `Ilha ${numLabel}: ver editoras`
                      }
                      onClick={() => setSelectedIsland(rect.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedIsland(rect.id);
                        }
                      }}
                    >
                      <rect
                        x={rect.x}
                        y={yPos}
                        width={rect.w}
                        height={rect.h}
                        rx="4"
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={isSelected ? 2.8 : hasItems ? 1.5 : 1}
                      />
                      <text
                        x={rect.x + rect.w / 2}
                        y={yPos + rect.h / 2 + 4}
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight="700"
                        fill={textColor}
                      >
                        {allDone ? `${numLabel} ✓` : numLabel}
                      </text>
                      {bucket && bucket.pending > 0 ? (
                        <>
                          <circle
                            cx={rect.x + rect.w - 7}
                            cy={yPos + 7}
                            r="7.5"
                            fill="#FFF08A"
                            stroke="#2E1C17"
                            strokeWidth="1.1"
                          />
                          <text
                            x={rect.x + rect.w - 7}
                            y={yPos + 10.5}
                            textAnchor="middle"
                            fontSize="8.5"
                            fontWeight="800"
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

              {showDetailHere ? renderDetailCard(activeIsland, activeSpace, activeBucket) : null}
            </section>

            {((entrance === 'relogio' && space === 'verde') ||
              (entrance === 'raia' && space === 'rosa')) &&
            zIdx < zoneOrder.length - 1 ? (
              <div className="fair-map-services" aria-hidden="true">
                Info · Água · Alimentação · Banheiros
              </div>
            ) : null}
          </div>
        );
      })}

      <div className="fair-map-gate fair-map-gate-end">
        {entrance === 'relogio'
          ? 'Saída / Entrada Raia Olímpica · Água (Ilha 60)'
          : 'Saída / Entrada Praça do Relógio Solar · Posto Médico (Ilha 01)'}
      </div>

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
