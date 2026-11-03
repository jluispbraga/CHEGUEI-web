import {BaseModel} from './base_model';
import {Enterprise} from './enterprise';

export type HolidayKind = 'holiday' | 'bridge';

export const HOLIDAY_KIND_LABELS: Record<HolidayKind | 'national', string> = {
  national: 'Feriado nacional',
  holiday: 'Feriado',
  bridge: 'Dia ponte',
};

/** Feriado local ou dia ponte cadastrado (os nacionais são automáticos na API). */
export class Holiday extends BaseModel {
  date: string;
  name: string;
  kind: HolidayKind;
  enterprise?: Enterprise | number | null;
}

/** Dia sem expediente devolvido por /beat/holiday/calendar/. */
export interface NonWorkingDay {
  date: string;
  name: string;
  kind: HolidayKind | 'national';
}
