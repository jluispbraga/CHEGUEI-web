import {TestBed} from '@angular/core/testing';
import {MAT_DATE_LOCALE} from '@angular/material/core';
import {PT_BR_DATE_FORMATS, PtBrDateAdapter, toApiDate} from './pt-br-date-adapter';

describe('PtBrDateAdapter', () => {
  let adapter: PtBrDateAdapter;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PtBrDateAdapter, {provide: MAT_DATE_LOCALE, useValue: 'pt-BR'}],
    });
    adapter = TestBed.inject(PtBrDateAdapter);
  });

  it('interpreta datas digitadas como dd/mm/aaaa', () => {
    const date = adapter.parse('04/10/2026', null)!;
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 9, 4]);
  });

  it('marca como inválida uma data inexistente', () => {
    expect(adapter.isValid(adapter.parse('31/02/2026', null)!)).toBeFalse();
  });

  it('campo vazio vira null', () => {
    expect(adapter.parse('  ', null)).toBeNull();
  });

  it('lê YYYY-MM-DD como data local (não UTC)', () => {
    const date = adapter.deserialize('2026-10-01')!;
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 9, 1]);
  });

  it('exibe no formato dd/mm/aaaa', () => {
    expect(adapter.format(new Date(2026, 9, 4), PT_BR_DATE_FORMATS.display.dateInput)).toBe('04/10/2026');
  });
});

describe('toApiDate', () => {
  it('converte Date para YYYY-MM-DD local e mantém strings', () => {
    expect(toApiDate(new Date(2026, 9, 7, 23, 30))).toBe('2026-10-07');
    expect(toApiDate('2026-10-07')).toBe('2026-10-07');
    expect(toApiDate(null)).toBeNull();
  });
});
