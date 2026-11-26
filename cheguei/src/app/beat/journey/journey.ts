import {Component, inject, OnInit} from '@angular/core';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {LoadError} from '../../../shared/components/load-error/load-error';
import {ListToolbar} from '../../../shared/components/list-toolbar/list-toolbar';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {URLS} from '../../../URLS';
import {MatDialog} from '@angular/material/dialog';
import {ConfirmDialog} from '../../../shared/components/confirm-dialog/confirm-dialog';
import {BaseService} from '../../../shared/baseService';

const confComponent: OPTIONS = {
  endpoint: URLS.JOURNEY,
  getOnInit: true,
  params: {'expand': 'employee.user'}
}

@Component({
  selector: 'app-journey',
  imports: [
    ...MATERIAL_MODULES,
    LoadError,
    ListToolbar,
  ],
  templateUrl: './journey.html',
  styleUrl: './journey.scss'
})
export class Journey extends BaseDirective implements OnInit {
  public displayedColumns: string[] = ['id', 'employee', 'scale', 'start_time', 'end_time', 'status', 'actions'];

  private dialog = inject(MatDialog);
  private service = new BaseService(URLS.JOURNEY);

  constructor() {
    super(confComponent);
  }

  public onToggleActive(journey: any): void {
    const action = journey.is_active ? 'Desativar' : 'Reativar';
    const color = journey.is_active ? 'warn' : 'primary';

    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '400px',
      data: {
        title: `${action} Jornada`,
        message: `Deseja realmente ${action.toLowerCase()} esta jornada do funcionário "${journey.employee.user.name}"?`,
        confirmText: action,
        cancelText: 'Cancelar',
        color: color
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && journey.id) {
        this.service.patchHttp(journey.id, {id: journey.id}, {is_active: !journey.is_active}).subscribe({
          next: () => {
            this.toastService.showToast(`Jornada ${action.toLowerCase()}ada com sucesso.`, 'success');
            this.reload();
          },
          error: () => this.toastService.showToast(`Erro ao ${action.toLowerCase()} jornada.`, 'error')
        });
      }
    });
  }
}
