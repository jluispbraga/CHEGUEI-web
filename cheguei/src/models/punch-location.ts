/** Local de uma marcação, como gravado pela API a partir do GPS do app. */
export interface PunchLocation {
  latitude: number;
  longitude: number;
  /** Raio de incerteza do GPS em metros, quando o aparelho informa. */
  accuracy?: number | null;
}

export type PunchKey = 'check_in' | 'lunch_start' | 'lunch_end' | 'check_out';

/** Marcações na ordem do dia, com a cor do chip usada nos relatórios. */
export const PUNCHES: {key: PunchKey, label: string, color: string}[] = [
  {key: 'check_in', label: 'Entrada', color: '#10b981'},
  {key: 'lunch_start', label: 'Saída para almoço', color: '#e65100'},
  {key: 'lunch_end', label: 'Retorno do almoço', color: '#00695c'},
  {key: 'check_out', label: 'Saída', color: '#056793'},
];

/** Registro de jornada com horários e locais das marcações. */
export interface LocatedRecord {
  date?: string | Date;
  check_in?: string | null;
  lunch_start?: string | null;
  lunch_end?: string | null;
  check_out?: string | null;
  locations?: Partial<Record<PunchKey, PunchLocation>>;
}

export function hasLocations(record: LocatedRecord | null | undefined): boolean {
  return !!record?.locations && Object.keys(record.locations).length > 0;
}

export function mapsUrl(location: PunchLocation): string {
  return `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
}
