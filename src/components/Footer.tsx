export function Footer() {
  return (
    <footer className="wrap foot">
      <div className="foot-atlas">
        <div>
          <h2>Conheça o ATLAS</h2>
          <p>
            Enciclopédia gratuita de história, política, economia e sociedade com verbetes,
            leituras, grafo de conexões e mapa-múndi histórico.
          </p>
        </div>
        <a
          className="btn ink"
          href="https://atlas.bellussi.dev/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Abrir atlas.bellussi.dev
        </a>
      </div>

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
        Confira o preço no estande antes de pagar. Capas carregadas por ISBN, quando disponíveis. Feito por{' '}
        <a href="https://bellussi.dev/" target="_blank" rel="noopener noreferrer">
          bellussi.dev
        </a>
        .
      </p>
    </footer>
  );
}
