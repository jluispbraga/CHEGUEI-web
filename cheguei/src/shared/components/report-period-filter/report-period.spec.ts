import {FormBuilder} from '@angular/forms';
import {defaultPeriod, periodControls, periodRangeValidator, toLocalIsoDate} from './report-period';

describe('report-period', () => {
  it('usa a data local (não UTC) às 23h', () => {
    expect(toLocalIsoDate(new Date(2026, 9, 7, 23, 30))).toBe('2026-10-07');
  });

  it('período padrão: primeiro dia do mês até hoje', () => {
    expect(defaultPeriod(new Date(2026, 9, 24, 10, 0))).toEqual({start_date: '2026-10-01', end_date: '2026-10-24'});
  });

  it('invalida início depois do fim e exige as duas datas', () => {
    const form = new FormBuilder().group(periodControls(new Date(2026, 9, 24)), {validators: periodRangeValidator});
    expect(form.valid).toBeTrue();
    form.patchValue({start_date: '2026-10-25'});
    expect(form.hasError('periodRange')).toBeTrue();
    form.patchValue({start_date: null});
    expect(form.get('start_date')?.hasError('required')).toBeTrue();
  });
});
