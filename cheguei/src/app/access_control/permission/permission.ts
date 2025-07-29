import {Component, Input} from '@angular/core';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {URLS} from '../../../URLS';
import {Group} from '../../../models/group';
import {Permission} from '../../../models/permission';
import {MatCheckboxChange} from '@angular/material/checkbox';

const confComponent: OPTIONS = {
  getOnInit: true,
}

@Component({
  selector: 'app-permission',
  imports: [
    ...MATERIAL_MODULES,
  ],
  templateUrl: './permission.html',
  styleUrl: './permission.scss'
})
export class PermissionComponent extends BaseDirective<Permission>{
  @Input() group: Group

  override get Url(): string {
    return URLS.PERMISSION;
  }

  public displayedColumns: string[] = ['id', 'name', 'actions'];

  constructor() {
    super(confComponent);
  }

  public alreadyAssigned(element: Permission, permission_ids: number[]): boolean{
    return element.id in permission_ids
  }

  public checkPermission(permission: Permission, event: MatCheckboxChange): void {
    const payload = {
      'group_id': this.group.id,
      'permission_id': permission.id,
    }
    this.postHttp(event.checked ? 'associate_group' : 'disassociate_group', payload).pipe()
      .subscribe((): void => {
      })
  }
}
