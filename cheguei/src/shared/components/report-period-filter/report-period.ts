import {AbstractControl, ValidationErrors, ValidatorFn, Validators} from '@angular/forms';

/** Data local no formato YYYY-MM-DD (toISOString usaria UTC e viraria o dia após as 21h em Brasília). */
export function toLocalIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Período padrão dos relatórios: do primeiro dia do mês até hoje. */
export function defaultPeriod(now: Date = new Date()): { start_date: string, end_date: string } {
  return {
    start_date: toLocalIsoDate(new Date(now.getFullYear(), now.getMonth(), 1)),
    end_date: toLocalIsoDate(now),
  };
}

/** Exige data inicial menor ou igual à final (valida o FormGroup que contém start_date/end_date). */
export const periodRangeValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  // O datepicker grava Date; o valor padrão do período é string YYYY-MM-DD.
  const asIso = (v: Date | string | null) => v instanceof Date ? toLocalIsoDate(v) : v;
  const start = asIso(group.get('start_date')?.value);
  const end = asIso(group.get('end_date')?.value);
  return start && end && start > end ? {periodRange: true} : null;
};

/** Controles de período (obrigatórios, já preenchidos com o padrão) para usar em `fb.group`. */
export function periodControls(now: Date = new Date()) {
  const period = defaultPeriod(now);
  return {
    start_date: [period.start_date, [Validators.required]],
    end_date: [period.end_date, [Validators.required]],
  };
}
