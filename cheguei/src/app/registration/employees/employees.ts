import {Component, inject, OnInit} from '@angular/core';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {LoadError} from '../../../shared/components/load-error/load-error';
import {ListToolbar} from '../../../shared/components/list-toolbar/list-toolbar';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {URLS} from '../../../URLS';
import {Employee} from '../../../models/employee';
import {MatDialog} from '@angular/material/dialog';
import {ConfirmDialog} from '../../../shared/components/confirm-dialog/confirm-dialog';
import {BaseService} from '../../../shared/baseService';

const confComponent: OPTIONS = {
  endpoint: URLS.EMPLOYEE,
  getOnInit: true,
  params: {
    'expand': 'user,enterprise'
  }
}

@Component({
  selector: 'app-employees',
  imports: [
    ...MATERIAL_MODULES,
    LoadError,
    ListToolbar,
  ],
  templateUrl: './employees.html',
  styleUrl: './employees.scss'
})
export class Employees extends BaseDirective<Employee> implements OnInit {
  public displayedColumns: string[] = ['id', 'employee', 'enterprise', 'status', 'actions'];

  private dialog = inject(MatDialog);
  private service = new BaseService(URLS.EMPLOYEE);

  constructor() {
    super(confComponent);
  }

  public onToggleActive(employee: any): void {
    const action = employee.is_active ? 'Desativar' : 'Reativar';
    const color = employee.is_active ? 'warn' : 'primary';
    const pastTense = employee.is_active ? 'desativado' : 'reativado';

    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '400px',
      data: {
        title: `${action} Funcionário`,
        message: `Deseja realmente ${action.toLowerCase()} o funcionário "${employee.user.name}"?`,
        confirmText: action,
        cancelText: 'Cancelar',
        color: color
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && employee.id) {
        this.service.patchHttp(employee.id, {id: employee.id}, {is_active: !employee.is_active}).subscribe({
          next: () => {
            this.toastService.showToast(`Funcionário ${pastTense} com sucesso.`, 'success');
            this.reload();
          },
          error: () => this.toastService.showToast(`Erro ao ${action.toLowerCase()} funcionário.`, 'error')
        });
      }
    });
  }
}
