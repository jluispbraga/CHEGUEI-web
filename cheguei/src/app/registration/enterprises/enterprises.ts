import {Component, inject, OnInit} from '@angular/core';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {LoadError} from '../../../shared/components/load-error/load-error';
import {ListToolbar} from '../../../shared/components/list-toolbar/list-toolbar';
import {URLS} from '../../../URLS';
import {Enterprise} from '../../../models/enterprise';
import {MatDialog} from '@angular/material/dialog';
import {ConfirmDialog} from '../../../shared/components/confirm-dialog/confirm-dialog';
import {BaseService} from '../../../shared/baseService';

const confComponent: OPTIONS = {
  endpoint:  URLS.ENTERPRISE,
  getOnInit: true,
}

@Component({
  selector: 'app-enterprises',
  imports: [
    ...MATERIAL_MODULES,
    LoadError,
    ListToolbar,
  ],
  templateUrl: './enterprises.html',
  styleUrl: './enterprises.scss'
})
export class Enterprises extends BaseDirective<Enterprise> implements OnInit {
  public displayedColumns: string[] = ['id', 'name', 'status', 'actions'];

  private dialog = inject(MatDialog);
  private service = new BaseService(URLS.ENTERPRISE);

  constructor() {
    super(confComponent);
  }

  public onToggleActive(enterprise: any): void {
    const action = enterprise.is_active ? 'Desativar' : 'Reativar';
    const color = enterprise.is_active ? 'warn' : 'primary';
    const pastTense = enterprise.is_active ? 'desativada' : 'reativada';

    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '400px',
      data: {
        title: `${action} Empresa`,
        message: `Deseja realmente ${action.toLowerCase()} a empresa "${enterprise.name}"?`,
        confirmText: action,
        cancelText: 'Cancelar',
        color: color
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && enterprise.id) {
        this.service.patchHttp(enterprise.id, {id: enterprise.id}, {is_active: !enterprise.is_active}).subscribe({
          next: () => {
            this.toastService.showToast(`Empresa ${pastTense} com sucesso.`, 'success');
            this.reload();
          },
          error: () => this.toastService.showToast(`Erro ao ${action.toLowerCase()} empresa.`, 'error')
        });
      }
    });
  }
}
