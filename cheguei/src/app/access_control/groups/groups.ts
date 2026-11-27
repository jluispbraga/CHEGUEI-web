import {Component, inject, OnInit} from '@angular/core';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {LoadError} from '../../../shared/components/load-error/load-error';
import {ListToolbar} from '../../../shared/components/list-toolbar/list-toolbar';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {URLS} from '../../../URLS';
import {Group} from '../../../models/group';
import {MatDialog} from '@angular/material/dialog';
import {ConfirmDialog} from '../../../shared/components/confirm-dialog/confirm-dialog';
import {BaseService} from '../../../shared/baseService';

const confComponent: OPTIONS = {
  endpoint:  URLS.GROUP,
  getOnInit: true,
}

@Component({
  selector: 'app-groups',
  imports: [
    ...MATERIAL_MODULES,
    LoadError,
    ListToolbar,
  ],
  templateUrl: './groups.html',
  styleUrl: './groups.scss'
})
export class Groups extends BaseDirective<Group> implements OnInit {
  public displayedColumns: string[] = ['id', 'name', 'status', 'actions'];

  private dialog = inject(MatDialog);
  private service = new BaseService(URLS.GROUP);

  constructor() {
    super(confComponent);
  }

  public onToggleActive(group: Group): void {
    const action = group.is_active ? 'Desativar' : 'Reativar';
    const color = group.is_active ? 'warn' : 'primary';
    const pastTense = group.is_active ? 'desativado' : 'reativado';

    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '400px',
      data: {
        title: `${action} Grupo`,
        message: `Deseja realmente ${action.toLowerCase()} o grupo "${group.name}"?`,
        confirmText: action,
        cancelText: 'Cancelar',
        color: color
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && group.id) {
        this.service.patchHttp(group.id, {id: group.id}, {is_active: !group.is_active}).subscribe({
          next: () => {
            this.toastService.showToast(`Grupo ${pastTense} com sucesso.`, 'success');
            this.reload();
          },
          error: () => this.toastService.showToast(`Erro ao ${action.toLowerCase()} grupo.`, 'error')
        });
      }
    });
  }
}
