import {Component, inject, OnInit} from '@angular/core';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {LoadError} from '../../../shared/components/load-error/load-error';
import {ListToolbar} from '../../../shared/components/list-toolbar/list-toolbar';
import {URLS} from '../../../URLS';
import {User} from '../../../models/usuario';
import {MatDialog} from '@angular/material/dialog';
import {ConfirmDialog} from '../../../shared/components/confirm-dialog/confirm-dialog';
import {BaseService} from '../../../shared/baseService';

const confComponent: OPTIONS = {
  endpoint: URLS.USER,
  getOnInit: true,
  params: {'is_staff': false}
}

@Component({
  selector: 'app-external-users',
  imports: [
    ...MATERIAL_MODULES,
    LoadError,
    ListToolbar,
  ],
  templateUrl: './external-users.html',
  styleUrl: './external-users.scss'
})
export class ExternalUsers extends BaseDirective<User> implements OnInit {
  public displayedColumns: string[] = ['id', 'name', 'username', 'email', 'status', 'actions'];

  private dialog = inject(MatDialog);
  private service = new BaseService(URLS.USER);

  constructor() {
    super(confComponent);
  }

  public onToggleActive(user: User): void {
    const action = user.is_active ? 'Desativar' : 'Reativar';
    const color = user.is_active ? 'warn' : 'primary';
    const pastTense = user.is_active ? 'desativado' : 'reativado';

    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '400px',
      data: {
        title: `${action} Usuário Externo`,
        message: `Deseja realmente ${action.toLowerCase()} o usuário "${user.name}"?`,
        confirmText: action,
        cancelText: 'Cancelar',
        color: color
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && user.id) {
        this.service.patchHttp(user.id, {id: user.id}, {is_active: !user.is_active}).subscribe({
          next: () => {
            this.toastService.showToast(`Usuário externo ${pastTense} com sucesso.`, 'success');
            this.reload();
          },
          error: () => this.toastService.showToast(`Erro ao ${action.toLowerCase()} usuário externo.`, 'error')
        });
      }
    });
  }
}
