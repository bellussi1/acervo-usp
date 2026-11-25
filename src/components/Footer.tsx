export function Footer() {
  return (
    <footer className="wrap foot">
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
    </footer>
  );
}
