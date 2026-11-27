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
  /** Cadastro em Holiday (null para feriado nacional). */
  holiday_id: number | null;
  /** null = vale para todas as empresas. */
  enterprise_id: number | null;
}

/** O que o usuário logado pode fazer no calendário (/beat/holiday/access/). */
export interface HolidayAccess {
  can_manage_bridge_days: boolean;
  can_manage_holidays: boolean;
}

/** Grupo e se ele pode definir dias ponte (/beat/holiday/bridge_permission_groups/). */
export interface BridgePermissionGroup {
  id: number;
  name: string;
  has_permission: boolean;
}
