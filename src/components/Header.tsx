import { memo, useState } from 'react';
import { trackEvent } from '../lib/analytics';
import { IconSearch, IconX } from './Icons';

// The URL must stay literal: chat browsing tools (ChatGPT, Gemini) refuse URLs
// the model assembles from placeholders, but follow links found on /ia.
const AI_PROMPT = [
  'Abra https://acervousp.bellussi.dev/ia e siga as instruções da página (é o catálogo da 28ª Festa do Livro da USP).',
  'Monte uma lista de livros para mim com orçamento total de R$ [SEU ORÇAMENTO] e foco em [SEUS GÊNEROS, TEMAS OU AUTORES].',
  'Abra os links de gênero e faixa de preço que fizerem sentido, escolha os livros e some os preços.',
  'No final, me entregue o total gasto e o link pronto juntando os ISBNs separados por vírgula:',
  'https://acervousp.bellussi.dev/#lista=ISBN1,ISBN2,ISBN3',
].join('\n');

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
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const handleCopyPrompt = async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(AI_PROMPT);
        ok = true;
      }
    } catch {
      // Fallback below for restricted mobile webviews
    }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = AI_PROMPT;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ta.setSelectionRange(0, AI_PROMPT.length);
        ok = document.execCommand('copy');
        ta.remove();
      } catch {
        ok = false;
      }
    }
    if (ok) {
      trackEvent('copy_text', 'ai_prompt');
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 2000);
    }
  };

  const lead = loaded
    ? `${bookCount.toLocaleString('pt-BR')} livros de ${publisherCount} editoras participantes (25 a 29 de novembro de 2026). Preços com 50% de desconto.`
    : 'Listas de preço das editoras da 28ª edição (25 a 29 de novembro de 2026). Preços com 50% de desconto.';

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
        <details className="ai-tip">
          <summary className="ai-tip-summary">
            <span className="ai-tip-badge">IA</span>
            <span className="ai-tip-title">
              <strong>Monte sua lista com IA</strong>{' '}
              <span className="ai-tip-sub">(ChatGPT, Claude ou Gemini)</span>
            </span>
            <span className="ai-tip-chevron" aria-hidden="true">
              ▾
            </span>
          </summary>
          <div className="ai-tip-body">
            <p>
              Peça para a IA filtrar o catálogo pelo seu orçamento e devolver um link <code>#lista=</code> pronto
              com rota, estandes e PDF.
            </p>
            <div className="ai-tip-steps" aria-label="Como usar">
              <span>1. Copie o prompt</span>
              <span>2. Cole na sua IA</span>
              <span>3. Abra o link pronto</span>
            </div>
            <div className="ai-tip-actions">
              <button type="button" className="ai-tip-btn ai-tip-btn-primary" onClick={handleCopyPrompt}>
                {copiedPrompt ? '✓ Prompt copiado!' : 'Copiar prompt pronto'}
              </button>
              <a
                className="ai-tip-btn ai-tip-btn-sec"
                href="./catalogo-ia.tsv"
                download="catalogo-ia-acervo-usp-2026.tsv"
              >
                Baixar catálogo (.tsv)
              </a>
            </div>
          </div>
        </details>
      </div>
    </div>
    </header>
  );
});
