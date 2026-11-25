export function Footer() {
  return (
    <footer className="wrap foot">
      <div className="foot-cards">
        <a
          className="promo-card"
          href="https://atlas.bellussi.dev/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            className="promo-img"
            src="./promo-atlas.png"
            alt="ATLAS - Enciclopédia de história, política, economia e sociedade"
            width={1200}
            height={630}
            loading="lazy"
          />
          <div className="promo-body">
            <h2>ATLAS</h2>
            <p>
              Enciclopédia gratuita de história, política, economia e sociedade com verbetes,
              leituras, grafo de conexões e mapa-múndi histórico.
            </p>
            <span className="promo-link">Abrir atlas.bellussi.dev →</span>
          </div>
        </a>

        <a
          className="promo-card"
          href="https://bellussi.dev/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            className="promo-img"
            src="./promo-portfolio.png"
            alt="Enzo Bellussi - Portfólio de engenharia front-end"
            width={1200}
            height={630}
            loading="lazy"
          />
          <div className="promo-body">
            <h2>Enzo Bellussi</h2>
            <p>
              Outros projetos abertos, ferramentas para leitura e portfólio de engenharia front-end.
            </p>
            <span className="promo-link">Ver bellussi.dev →</span>
          </div>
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
        <p>Confira o preço no estande antes de pagar. Capas carregadas por ISBN, quando disponíveis.</p>
      </div>
    </footer>
  );
}
