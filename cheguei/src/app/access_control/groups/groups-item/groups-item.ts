import {Component} from '@angular/core';
import {FormBuilder, Validators} from '@angular/forms';
import {MATERIAL_MODULES} from '../../../../shared/imports/modules';
import {FormHeader} from '../../../../shared/components/form-header/form-header';
import {FormActions} from '../../../../shared/components/form-actions/form-actions';
import {BaseDirective, OPTIONS} from '../../../../base.directive';
import {URLS} from '../../../../URLS';
import {Group} from '../../../../models/group';
import {PermissionComponent} from '../../permission/permission';

const confComponent: OPTIONS = {
  endpoint: URLS.GROUP,
  hasEditPage: true,
}


@Component({
  selector: 'app-groups-item',
  imports: [
    ...MATERIAL_MODULES,
    FormHeader,
    FormActions,
    PermissionComponent,
  ],
  templateUrl: './groups-item.html',
  styleUrl: './groups-item.scss'
})
export class GroupsItem extends BaseDirective<Group> {
  constructor(private fb: FormBuilder) {
    super(confComponent);
    this.fbGroup = this.fb.group({
      name: [null, [Validators.required]],
    })
  }

  public onSubmit(): void {
    const params = {}
    const body = this.fbGroup.getRawValue()
    this.postOrPatch(params, body)
  }
}
