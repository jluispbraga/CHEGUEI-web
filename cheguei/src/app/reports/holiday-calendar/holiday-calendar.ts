import {Component, computed, inject, OnInit, signal} from '@angular/core';
import {FormControl, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {MatSlideToggleChange} from '@angular/material/slide-toggle';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {BaseService} from '../../../shared/baseService';
import {URLS} from '../../../URLS';
import {ToastService} from '../../../services/toast.service';
import {apiErrorMessage} from '../../../shared/http/api-error';
import {toLocalIsoDate} from '../../../shared/components/report-period-filter/report-period';
import {Enterprise} from '../../../models/enterprise';
import {BridgePermissionGroup, HOLIDAY_KIND_LABELS, HolidayAccess, NonWorkingDay} from '../../../models/holiday';

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const UPCOMING_LIMIT = 8;

export interface CalendarCell {
  date: Date;
  iso: string;
  inMonth: boolean;
  isWeekend: boolean;
  isToday: boolean;
  day?: NonWorkingDay;
  /** Dia útil "espremido" entre um feriado e o fim de semana: candidato natural a ponte. */
  suggestion?: string;
}

/**
 * Calendário de feriados e dias ponte: mostra os feriados do ano, sugere pontes e, para quem
 * tem permissão, permite marcar um dia como ponte e escolher os grupos que também podem.
 */
@Component({
  selector: 'app-holiday-calendar',
  imports: [...MATERIAL_MODULES],
  templateUrl: './holiday-calendar.html',
  styleUrl: './holiday-calendar.scss'
})
export class HolidayCalendar implements OnInit {
  public readonly weekdays = WEEKDAYS;
  public readonly kindLabels = HOLIDAY_KIND_LABELS;

  public year = signal(new Date().getFullYear());
  public month = signal(new Date().getMonth());
  public enterpriseId = signal<number | null>(null);
  public days = signal<Map<string, NonWorkingDay>>(new Map());
  public selected = signal<CalendarCell | null>(null);
  public access = signal<HolidayAccess>({can_manage_bridge_days: false, can_manage_holidays: false});
  public groups = signal<BridgePermissionGroup[]>([]);
  public enterprises = signal<Enterprise[]>([]);
  public saving = signal(false);
  public bridgeName = new FormControl<string>('', {nonNullable: true, validators: [Validators.required, Validators.maxLength(150)]});

  public monthLabel = computed(() => `${MONTHS[this.month()]} de ${this.year()}`);

  public cells = computed<CalendarCell[]>(() => {
    const first = new Date(this.year(), this.month(), 1);
    const start = new Date(first);
    start.setDate(1 - first.getDay());
    const todayIso = toLocalIsoDate(new Date());
    const suggestions = this.suggestions();
    return Array.from({length: 42}, (_, i) => {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const iso = toLocalIsoDate(date);
      return {
        date, iso,
        inMonth: date.getMonth() === this.month(),
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
        isToday: iso === todayIso,
        day: this.days().get(iso),
        suggestion: suggestions.get(iso),
      };
    });
  });

  /** Próximos dias sem expediente a partir de hoje (no ano exibido). */
  public upcoming = computed(() => {
    const todayIso = toLocalIsoDate(new Date());
    return [...this.days().values()].filter(d => d.date >= todayIso).slice(0, UPCOMING_LIMIT);
  });

  private readonly holidayApi = new BaseService<any>(URLS.HOLIDAY);
  private readonly enterpriseApi = new BaseService<any>(URLS.ENTERPRISE);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  public ngOnInit(): void {
    this.loadDays();
    this.holidayApi.getHttp({'id': 'access'}).subscribe((access: HolidayAccess) => {
      this.access.set(access);
      if (access.can_manage_bridge_days) this.loadGroups();
    });
    this.enterpriseApi.getHttp({'is_active': true, 'limit': 500, 'ordering': 'name'})
      .subscribe((r: any) => this.enterprises.set(r?.results ?? []));
  }

  public changeMonth(delta: number): void {
    const date = new Date(this.year(), this.month() + delta, 1);
    const yearChanged = date.getFullYear() !== this.year();
    this.year.set(date.getFullYear());
    this.month.set(date.getMonth());
    this.selected.set(null);
    if (yearChanged) this.loadDays();
  }

  public goToToday(): void {
    const today = new Date();
    const yearChanged = today.getFullYear() !== this.year();
    this.year.set(today.getFullYear());
    this.month.set(today.getMonth());
    if (yearChanged) this.loadDays();
  }

  public changeEnterprise(id: number | null): void {
    this.enterpriseId.set(id);
    this.selected.set(null);
    this.loadDays();
  }

  public select(cell: CalendarCell): void {
    this.selected.set(cell);
    this.bridgeName.setValue(cell.suggestion ? `Ponte - ${cell.suggestion}` : 'Dia ponte');
  }

  /** Dia útil sem feriado nem ponte: o único em que dá para marcar ponte. */
  public canBeBridge(cell: CalendarCell): boolean {
    return !cell.isWeekend && !cell.day;
  }

  public saveBridge(cell: CalendarCell): void {
    if (this.bridgeName.invalid || this.saving()) return;
    this.saving.set(true);
    const body = {date: cell.iso, name: this.bridgeName.value.trim(), kind: 'bridge', enterprise: this.enterpriseId()};
    this.holidayApi.postHttp({}, body).subscribe({
      next: () => {
        this.toast.showToast(`${this.formatDate(cell.date)} definido como dia ponte.`, 'success');
        this.saving.set(false);
        this.loadDays(cell.iso);
      },
      error: err => {
        this.saving.set(false);
        this.toast.showToast(apiErrorMessage(err, 'Erro ao definir dia ponte.'), 'error');
      },
    });
  }

  /** Remove a ponte desativando o cadastro (fica no histórico e pode ser reativado na lista). */
  public removeBridge(cell: CalendarCell): void {
    const id = cell.day?.holiday_id;
    if (!id || this.saving()) return;
    this.saving.set(true);
    this.holidayApi.patchHttp(id, {id}, {is_active: false}).subscribe({
      next: () => {
        this.toast.showToast('Dia ponte removido.', 'success');
        this.saving.set(false);
        this.loadDays(cell.iso);
      },
      error: err => {
        this.saving.set(false);
        this.toast.showToast(apiErrorMessage(err, 'Erro ao remover dia ponte.'), 'error');
      },
    });
  }

  public toggleGroup(group: BridgePermissionGroup, event: MatSlideToggleChange): void {
    this.holidayApi.postHttp({'id': 'bridge_permission_groups'}, {group_id: group.id, granted: event.checked}).subscribe({
      next: (groups: any) => {
        this.groups.set(groups);
        this.toast.showToast(`${group.name} ${event.checked ? 'agora pode' : 'não pode mais'} definir dias ponte.`, 'success');
      },
      error: err => {
        event.source.checked = !event.checked;
        this.toast.showToast(apiErrorMessage(err, 'Erro ao alterar a permissão do grupo.'), 'error');
      },
    });
  }

  public openList(): void {
    this.router.navigate(['/beat/holiday']).then();
  }

  public formatDate(date: Date): string {
    return `${WEEKDAYS[date.getDay()]}, ${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}`;
  }

  public formatIso(iso: string): string {
    const [y, m, d] = iso.split('-').map(Number);
    return this.formatDate(new Date(y, m - 1, d));
  }

  public enterpriseLabel(id: number | null): string {
    if (id === null) return 'Todas as empresas';
    return this.enterprises().find(e => Number(e.id) === id)?.name ?? `Empresa ${id}`;
  }

  private loadDays(keepSelectedIso?: string): void {
    const params: any = {'id': 'calendar', 'start_date': `${this.year()}-01-01`, 'end_date': `${this.year()}-12-31`};
    if (this.enterpriseId()) params['enterprise_id'] = this.enterpriseId();
    this.holidayApi.getHttp(params).subscribe((days: any) => {
      this.days.set(new Map((days as NonWorkingDay[] ?? []).map(d => [d.date, d])));
      if (keepSelectedIso) this.selected.set(this.cells().find(c => c.iso === keepSelectedIso) ?? null);
    });
  }

  private loadGroups(): void {
    this.holidayApi.getHttp({'id': 'bridge_permission_groups'}).subscribe((groups: any) => this.groups.set(groups ?? []));
  }

  /** Feriado na terça → sugere a segunda; feriado na quinta → sugere a sexta. */
  private suggestions(): Map<string, string> {
    const result = new Map<string, string>();
    for (const day of this.days().values()) {
      if (day.kind === 'bridge') continue;
      const [y, m, d] = day.date.split('-').map(Number);
      const date = new Date(y, m - 1, d);
      const offset = date.getDay() === 2 ? -1 : date.getDay() === 4 ? 1 : 0;
      if (!offset) continue;
      const candidate = toLocalIsoDate(new Date(y, m - 1, d + offset));
      if (!this.days().has(candidate)) result.set(candidate, day.name);
    }
    return result;
  }
}
