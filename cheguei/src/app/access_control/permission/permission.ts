import {Component, Input} from '@angular/core';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {LoadError} from '../../../shared/components/load-error/load-error';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {URLS} from '../../../URLS';
import {Group} from '../../../models/group';
import {Permission} from '../../../models/permission';
import {MatCheckboxChange} from '@angular/material/checkbox';
import {apiErrorMessage} from '../../../shared/http/api-error';

const confComponent: OPTIONS = {
  endpoint: URLS.PERMISSION,
  getOnInit: true,
}

@Component({
  selector: 'app-permission',
  imports: [
    ...MATERIAL_MODULES,
    LoadError,
  ],
  templateUrl: './permission.html',
  styleUrl: './permission.scss'
})
export class PermissionComponent extends BaseDirective<Permission>{
  @Input() group: Group

  public displayedColumns: string[] = ['id', 'name', 'actions'];

  constructor() {
    super(confComponent);
  }

  public alreadyAssigned(element: Permission, permission_ids: number[]): boolean{
    if (!permission_ids || !Array.isArray(permission_ids)) {
      return false;
    }
    return permission_ids.includes(Number(element.id));
  }

  public checkPermission(permission: Permission, event: MatCheckboxChange): void {
    const payload = {
      'group_id': this.group.id,
      'permission_id': permission.id,
    }
    this.postHttp(event.checked ? 'associate_group' : 'disassociate_group', payload).pipe()
      .subscribe({
        error: (err): void => {
          event.source.checked = !event.checked;
          this.toastService.showToast(apiErrorMessage(err, 'Erro ao alterar permissão'), 'error');
        }
      })
  }
}
