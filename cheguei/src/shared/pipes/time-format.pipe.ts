import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formata strings de tempo para exibição amigável.
 * Aceita: 'HH:MM:SS', 'HH:MM' (string) ou número de minutos (number).
 * Exemplos:
 *   '08:30:00' → '08:30'
 *   '08:30'    → '08:30'
 *   75         → '01:15'
 */
@Pipe({
  name: 'timeFormat',
  standalone: true,
})
export class TimeFormatPipe implements PipeTransform {
  transform(value: string | number | null | undefined, showSeconds = false): string {
    if (value === null || value === undefined || value === '') return '-';

    if (typeof value === 'number') {
      return this.minutesToHHMM(value, showSeconds);
    }

    // Remove segundos se não precisar exibir
    const parts = value.split(':');
    if (parts.length >= 2) {
      const hh = parts[0].padStart(2, '0');
      const mm = parts[1].padStart(2, '0');
      if (showSeconds && parts[2]) {
        const ss = parts[2].padStart(2, '0');
        return `${hh}:${mm}:${ss}`;
      }
      return `${hh}:${mm}`;
    }

    return value;
  }

  private minutesToHHMM(totalMinutes: number, showSeconds = false): string {
    if (totalMinutes < 0) return '-';
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    const hh = String(h).padStart(2, '0');
    const mm = String(m).padStart(2, '0');
    return showSeconds ? `${hh}:${mm}:00` : `${hh}:${mm}`;
  }
}
