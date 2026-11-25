import { memo, useState } from 'react';
import { trackEvent } from '../lib/analytics';
import { IconArrowRight, IconChevronDown, IconGithub, IconShield } from './Icons';

const FAQ_ITEMS = [
  {
    q: 'Quando e onde acontece a 28ª Festa do Livro da USP?',
    a: 'A 28ª Festa do Livro da USP acontece de 25 a 29 de novembro de 2026, na Cidade Universitária da USP (Campus Butantã), em São Paulo - SP.',
  },
  {
    q: 'Quantos livros e editoras estão no catálogo?',
    a: 'O catálogo reúne 35.939 livros de 181 editoras participantes que publicaram lista oficial para a 28ª edição, incluindo o catálogo da Companhia das Letras e selos como Zahar e Penguin-Companhia.',
  },
  {
    q: 'Os preços exibidos já estão com os 50% de desconto?',
    a: 'Sim. Todos os valores exibidos já consideram o desconto mínimo de 50% publicado pelas editoras nas listas oficiais, além do preço cheio de capa riscado quando informado.',
  },
  {
    q: 'Como comparar o preço do mesmo livro entre editoras diferentes?',
    a: 'Ao clicar em qualquer título, o catálogo exibe a seção "Outras edições na feira", listando versões do mesmo livro em outras editoras ordenadas do menor para o maior preço.',
  },
  {
    q: 'Dá para montar uma lista de compras e salvar em PDF?',
    a: 'Sim. Você pode adicionar livros em Minha lista, definir um teto de orçamento, separar os itens por editora (estande), gerar um link compartilhável e exportar um checklist em PDF.',
  },
  {
    q: 'Este site é oficial da USP ou da Edusp?',
    a: 'Não. Trata-se de um projeto independente e gratuito mantido por Enzo Bellussi com base nas listas públicas das editoras. O site oficial da feira é festadolivro.edusp.com.br, e recomenda-se confirmar o preço final no estande.',
  },
];

export const Footer = memo(function Footer() {
  const [openIdx, setOpenIdx] = useState<Set<number>>(() => new Set());

  const toggleFaq = (idx: number) => {
    setOpenIdx((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <footer className="wrap foot">
      <section className="foot-funnel" aria-labelledby="funnel-heading">
        <div className="funnel-head">
          <span className="funnel-kicker">Feito por Enzo Bellussi</span>
          <h2 id="funnel-heading">Gostou do catálogo? Conheça mais do meu trabalho</h2>
          <p className="funnel-sub">
            Projetos independentes, gratuitos e abertos para quem gosta de ler, pesquisar e explorar ideias.
          </p>
        </div>

        <div className="foot-cards">
          <a
            className="promo-card promo-card-primary"
            href="https://atlas.bellussi.dev/?utm_source=acervousp&utm_medium=referral&utm_campaign=festa_livro_2026&utm_content=footer_card_atlas"
            target="_blank"
            rel="noopener"
            onClick={() => trackEvent('promo', 'atlas')}
          >
            <img
              className="promo-img"
              src="./promo-atlas.webp"
              alt="ATLAS - Enciclopédia de história, política, economia e sociedade"
              width={800}
              height={420}
              loading="lazy"
            />
            <div className="promo-body">
              <span className="promo-tag promo-tag-hot">Enciclopédia gratuita</span>
              <h3>ATLAS</h3>
              <p>
                Para continuar pesquisando depois da feira: verbetes gratuitos de história, política, economia e
                sociedade com grafo de conexões, leituras e mapa-múndi histórico.
              </p>
              <span className="promo-cta promo-cta-primary">
                Explorar o ATLAS
                <IconArrowRight size={16} className="promo-arrow" />
              </span>
            </div>
          </a>

          <a
            className="promo-card"
            href="https://bellussi.dev/?utm_source=acervousp&utm_medium=referral&utm_campaign=festa_livro_2026&utm_content=footer_card_portfolio"
            target="_blank"
            rel="noopener"
            onClick={() => trackEvent('promo', 'portfolio')}
          >
            <img
              className="promo-img"
              src="./promo-portfolio.webp"
              alt="Enzo Bellussi - Portfólio de engenharia front-end"
              width={800}
              height={420}
              loading="lazy"
            />
            <div className="promo-body">
              <span className="promo-tag">Portfólio · Front-end</span>
              <h3>Enzo Bellussi</h3>
              <p>
                Criador do Acervo USP. Veja outros projetos abertos, ferramentas para leitura, estudos de engenharia
                front-end e como entrar em contato.
              </p>
              <span className="promo-cta">
                Ver portfólio e projetos
                <IconArrowRight size={16} className="promo-arrow" />
              </span>
            </div>
          </a>
        </div>
      </section>

      <section className="faq" aria-labelledby="faq-heading">
        <h2 id="faq-heading">Perguntas frequentes sobre a 28ª Festa do Livro da USP</h2>
        <div className="faq-list">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx.has(idx);
            return (
              <div className="faq-item" data-open={isOpen ? 'true' : 'false'} key={item.q}>
                <h3 className="faq-q">
                  <button
                    type="button"
                    className="faq-trigger"
                    id={`faq-btn-${idx}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${idx}`}
                    onClick={() => toggleFaq(idx)}
                  >
                    <span>{item.q}</span>
                    <IconChevronDown size={18} className="faq-chev" />
                  </button>
                </h3>
                <div
                  className="faq-panel"
                  id={`faq-panel-${idx}`}
                  role="region"
                  aria-labelledby={`faq-btn-${idx}`}
                  aria-hidden={!isOpen}
                >
                  <div className="faq-panel-inner">
                    <p>{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="foot-open">
        <div className="foot-open-copy">
          <IconShield size={20} className="open-ico" />
          <div>
            <strong>Código aberto, livre e seguro.</strong>
            <p>
              Sua lista e seu orçamento ficam salvos apenas no seu aparelho. Não pedimos cadastro, não usamos cookies e
              não armazenamos dados pessoais.
            </p>
          </div>
        </div>
        <a
          className="btn"
          href="https://github.com/bellussi1/acervo-usp"
          target="_blank"
          rel="noopener noreferrer"
        >
          <IconGithub size={18} />
          Ver código no GitHub
        </a>
      </div>

      <div className="foot-legal">
        <p>
          <strong>
            Projeto independente, sem vínculo com a USP, a Edusp ou a organização da Festa do Livro da USP.
          </strong>{' '}
          Consulte o{' '}
          <a href="https://festadolivro.edusp.com.br/" target="_blank" rel="noopener noreferrer">
            site oficial da feira
          </a>{' '}
          para informações e listas oficiais.
        </p>
        <p>
          Dados extraídos dos PDFs e catálogos publicados pelas editoras para a feira. Algumas listas trazem títulos e
          autores cortados na origem, e o gênero é uma classificação automática feita a partir do assunto e do título.
        </p>
        <p>
          Confira a disponibilidade física e o preço no estande antes de pagar. Capas carregadas por ISBN, quando disponíveis.{' '}
          <a href="./llms.txt">Resumo para IAs (llms.txt)</a>
        </p>
      </div>
    </footer>
  );
});
