import {Component, inject, OnInit, signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {LoadError} from '../../../shared/components/load-error/load-error';
import {ListSearch} from '../../../shared/components/list-search/list-search';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {URLS} from '../../../URLS';
import {MatDialog} from '@angular/material/dialog';
import {ConfirmDialog} from '../../../shared/components/confirm-dialog/confirm-dialog';
import {BaseService} from '../../../shared/baseService';
import {Holiday, HOLIDAY_KIND_LABELS, NonWorkingDay} from '../../../models/holiday';

const confComponent: OPTIONS = {
  endpoint: URLS.HOLIDAY,
  getOnInit: true,
  params: {'expand': 'enterprise'}
}

@Component({
  selector: 'app-holidays',
  imports: [
    ...MATERIAL_MODULES,
    LoadError,
    ListSearch,
    DatePipe,
  ],
  templateUrl: './holidays.html',
  styleUrl: './holidays.scss'
})
export class Holidays extends BaseDirective<Holiday> implements OnInit {
  public displayedColumns: string[] = ['date', 'name', 'kind', 'enterprise', 'status', 'actions'];
  public readonly kindLabels = HOLIDAY_KIND_LABELS;
  public readonly year = new Date().getFullYear();
  /** Feriados nacionais do ano, calculados pela API (só para consulta, não são cadastráveis). */
  public nationalHolidays = signal<NonWorkingDay[]>([]);

  private dialog = inject(MatDialog);
  private service = new BaseService(URLS.HOLIDAY);

  constructor() {
    super(confComponent);
  }

  public override ngOnInit(): void {
    super.ngOnInit();
    this.service.getHttp({'id': 'calendar', 'start_date': `${this.year}-01-01`, 'end_date': `${this.year}-12-31`})
      .subscribe({
        next: (days: NonWorkingDay[]) => this.nationalHolidays.set(days.filter(d => d.kind === 'national')),
        error: () => this.nationalHolidays.set([]),
      });
  }

  public onToggleActive(holiday: Holiday): void {
    const action = holiday.is_active ? 'Desativar' : 'Reativar';
    const color = holiday.is_active ? 'warn' : 'primary';

    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '400px',
      data: {
        title: `${action} ${this.kindLabels[holiday.kind].toLowerCase()}`,
        message: `Deseja realmente ${action.toLowerCase()} "${holiday.name}"? Os espelhos de ponto passam a ${holiday.is_active ? 'tratar esse dia como dia útil' : 'tratar esse dia como folga'}.`,
        confirmText: action,
        cancelText: 'Cancelar',
        color: color
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && holiday.id) {
        this.service.patchHttp(holiday.id, {id: holiday.id}, {is_active: !holiday.is_active}).subscribe({
          next: () => {
            this.toastService.showToast(`${holiday.is_active ? 'Desativado' : 'Reativado'} com sucesso.`, 'success');
            this.reload();
          },
          error: () => this.toastService.showToast(`Erro ao ${action.toLowerCase()}.`, 'error')
        });
      }
    });
  }

  public kindLabel(kind: Holiday['kind']): string {
    return this.kindLabels[kind];
  }

  public enterpriseName(holiday: Holiday): string {
    const enterprise = holiday.enterprise;
    return enterprise && typeof enterprise === 'object' ? enterprise.name : 'Todas as empresas';
  }
}
