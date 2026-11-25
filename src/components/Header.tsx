import { memo } from 'react';
import { trackEvent } from '../lib/analytics';
import { IconSearch, IconX } from './Icons';

interface HeaderProps {
  bookCount: number;
  publisherCount: number;
  loaded: boolean;
  query: string;
  onQueryChange: (value: string) => void;
}

export const Header = memo(function Header({
  bookCount,
  publisherCount,
  loaded,
  query,
  onQueryChange,
}: HeaderProps) {
  const lead = loaded
    ? `${bookCount.toLocaleString('pt-BR')} livros de ${publisherCount} editoras participantes (25 a 29 de novembro de 2026). Preços com 50% de desconto.`
    : 'Carregando catálogo completo da 28ª edição (25 a 29 de novembro de 2026). Preços com 50% de desconto.';

  return (
    <header className="site-header">
      <div className="wrap">
        <div className="top">
          <picture>
            <source
              type="image/webp"
              srcSet="./banner-28-festa-640.webp 640w, ./banner-28-festa.webp 1024w"
              sizes="(max-width: 640px) 100vw, 1024px"
            />
            <img
              className="banner"
              src="./banner-28-festa.webp"
              alt="28ª Festa do Livro da USP, 25 a 29 de novembro de 2026"
              width={1024}
              height={219}
              fetchPriority="high"
              decoding="sync"
            />
          </picture>
          <h1>Catálogo da 28ª Festa do Livro da USP</h1>
          <p id="lead">{lead}</p>
          <p className="byline">
            Projeto gratuito por{' '}
            <a
              href="https://bellussi.dev/?utm_source=acervousp&utm_medium=referral&utm_campaign=festa_livro_2026&utm_content=header_byline"
              target="_blank"
              rel="noopener"
              onClick={() => trackEvent('promo', 'portfolio_header')}
            >
              Enzo Bellussi
            </a>{' '}
            · Conheça o{' '}
            <a
              href="https://atlas.bellussi.dev/?utm_source=acervousp&utm_medium=referral&utm_campaign=festa_livro_2026&utm_content=header_byline"
              target="_blank"
              rel="noopener"
              onClick={() => trackEvent('promo', 'atlas_header')}
            >
              ATLAS
            </a>
          </p>
          <div className="searchrow" role="search" aria-label="Buscar no catálogo">
          <div className="search-wrap">
            <IconSearch size={18} className="search-ico" />
            <input
              className="search"
              id="q"
              type="search"
              placeholder="Título, autor, editora, selo ou ISBN"
              aria-label="Buscar livros"
              autoComplete="off"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
            />
            {query ? (
              <button
                type="button"
                className="search-clear"
                aria-label="Limpar busca"
                onClick={() => onQueryChange('')}
              >
                <IconX size={18} />
              </button>
            ) : null}
          </div>
        </div>
        <p className="stock-notice" role="note">
          <strong>Aviso de estoque:</strong> algumas editoras publicam o catálogo inteiro na lista da
          feira, e nem todos os títulos estão disponíveis fisicamente no estande.
        </p>
      </div>
    </div>
    </header>
  );
});
