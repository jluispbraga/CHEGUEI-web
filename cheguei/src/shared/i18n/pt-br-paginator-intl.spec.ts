import {PtBrPaginatorIntl} from './pt-br-paginator-intl';

describe('PtBrPaginatorIntl', () => {
  const intl = new PtBrPaginatorIntl();

  it('traduz os rótulos do paginador', () => {
    expect(intl.itemsPerPageLabel).toBe('Itens por página');
    expect(intl.nextPageLabel).toBe('Próxima página');
    expect(intl.previousPageLabel).toBe('Página anterior');
  });

  it('formata o intervalo em português', () => {
    expect(intl.getRangeLabel(1, 10, 25)).toBe('11 – 20 de 25');
    expect(intl.getRangeLabel(2, 10, 25)).toBe('21 – 25 de 25');
    expect(intl.getRangeLabel(0, 10, 0)).toBe('0 de 0');
  });
});
