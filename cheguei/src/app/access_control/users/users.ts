import {Component, inject, OnInit} from '@angular/core';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {URLS} from '../../../URLS';
import {User} from '../../../models/usuario';
import {MatDialog} from '@angular/material/dialog';
import {ConfirmDialog} from '../../../shared/components/confirm-dialog/confirm-dialog';
import {BaseService} from '../../../shared/baseService';

const confComponent: OPTIONS = {
  endpoint: URLS.USER,
  getOnInit: true,
  params: {'is_staff': true}
}

@Component({
  selector: 'app-users',
  imports: [
    ...MATERIAL_MODULES,
  ],
  templateUrl: './users.html',
  styleUrl: './users.scss'
})
export class Users extends BaseDirective<User> implements OnInit {
  public displayedColumns: string[] = ['id', 'name', 'status', 'actions'];

  private dialog = inject(MatDialog);
  private service = new BaseService(URLS.USER);

  constructor() {
    super(confComponent);
  }

  public toggleShowInactive(): void {
    this.showInactive.set(!this.showInactive());
    this.ngOnInit();
  }

  public onToggleActive(user: User): void {
    if (user.username === 'admin' && user.is_active) {
      this.toastService.showToast('O usuário admin não pode ser desativado.', 'error');
      return;
    }

    const action = user.is_active ? 'Desativar' : 'Reativar';
    const color = user.is_active ? 'warn' : 'primary';

    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '400px',
      data: {
        title: `${action} Usuário`,
        message: `Deseja realmente ${action.toLowerCase()} o usuário "${user.name}"?`,
        confirmText: action,
        cancelText: 'Cancelar',
        color: color
      }
    });

    const pastTense = user.is_active ? 'desativado' : 'reativado';

    dialogRef.afterClosed().subscribe(result => {
      if (result && user.id) {
        this.service.patchHttp(user.id, {id: user.id}, {is_active: !user.is_active}).subscribe({
          next: () => {
            this.toastService.showToast(`Usuário ${pastTense} com sucesso.`, 'success');
            this.ngOnInit();
          },
          error: () => this.toastService.showToast(`Erro ao ${action.toLowerCase()} usuário.`, 'error')
        });
      }
    });
  }
}
