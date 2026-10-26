import {Injectable} from '@angular/core';
import {DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE, MatDateFormats, NativeDateAdapter} from '@angular/material/core';
import {MatDatepickerIntl} from '@angular/material/datepicker';
import {toLocalIsoDate} from '../components/report-period-filter/report-period';

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const BR_DATE = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;

/** Cria a data local validando dia/mês (evita 31/02 virar 03/03). */
function localDate(year: number, month: number, day: number): Date | null {
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

/**
 * NativeDateAdapter que entende datas digitadas como dd/mm/aaaa e lê YYYY-MM-DD
 * como data local (o adapter padrão usa UTC e mostraria o dia anterior em Brasília).
 */
@Injectable()
export class PtBrDateAdapter extends NativeDateAdapter {
  override parse(value: any, parseFormat?: any): Date | null {
    if (typeof value === 'string') {
      const text = value.trim();
      if (!text) return null;
      const br = BR_DATE.exec(text);
      if (br) return localDate(+br[3], +br[2], +br[1]) ?? this.invalid();
    }
    return super.parse(value, parseFormat);
  }

  override deserialize(value: any): Date | null {
    if (typeof value === 'string') {
      const iso = ISO_DATE.exec(value);
      if (iso) return localDate(+iso[1], +iso[2], +iso[3]) ?? this.invalid();
    }
    return super.deserialize(value);
  }
}

export const PT_BR_DATE_FORMATS: MatDateFormats = {
  parse: {dateInput: null},
  display: {
    dateInput: {day: '2-digit', month: '2-digit', year: 'numeric'},
    monthLabel: {month: 'short'},
    monthYearLabel: {year: 'numeric', month: 'short'},
    dateA11yLabel: {year: 'numeric', month: 'long', day: 'numeric'},
    monthYearA11yLabel: {year: 'numeric', month: 'long'},
  },
};

/** Textos do MatDatepicker em português do Brasil. */
@Injectable()
export class PtBrDatepickerIntl extends MatDatepickerIntl {
  override calendarLabel = 'Calendário';
  override openCalendarLabel = 'Abrir calendário';
  override closeCalendarLabel = 'Fechar calendário';
  override prevMonthLabel = 'Mês anterior';
  override nextMonthLabel = 'Próximo mês';
  override prevYearLabel = 'Ano anterior';
  override nextYearLabel = 'Próximo ano';
  override prevMultiYearLabel = '24 anos anteriores';
  override nextMultiYearLabel = 'Próximos 24 anos';
  override switchToMonthViewLabel = 'Escolher data';
  override switchToMultiYearViewLabel = 'Escolher mês e ano';
}

/**
 * Providers do datepicker em pt-BR. Ficam nos componentes que usam o calendário (não no app.config)
 * para o código do datepicker não entrar no bundle inicial.
 */
export const PT_BR_DATEPICKER_PROVIDERS = [
  {provide: MAT_DATE_LOCALE, useValue: 'pt-BR'},
  {provide: DateAdapter, useClass: PtBrDateAdapter},
  {provide: MAT_DATE_FORMATS, useValue: PT_BR_DATE_FORMATS},
  {provide: MatDatepickerIntl, useClass: PtBrDatepickerIntl},
];

/** Valor de um campo de data (Date do datepicker ou string já no formato da API) como YYYY-MM-DD. */
export function toApiDate(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  return value instanceof Date ? toLocalIsoDate(value) : value;
}
