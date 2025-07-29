import {Component} from '@angular/core';
import {MATERIAL_MODULES} from '../../../../shared/imports/modules';
import {BaseDirective, OPTIONS} from '../../../../base.directive';
import {User} from '../../../../models/usuario';
import {URLS} from '../../../../URLS';
import {FormBuilder, Validators} from '@angular/forms';

const confComponent: OPTIONS = {
  hasEditPage: true,
}

@Component({
  selector: 'app-users-item',
  imports: [
    ...MATERIAL_MODULES,
  ],
  templateUrl: './users-item.html',
  styleUrl: './users-item.scss'
})
export class UsersItem  extends BaseDirective<User> {
  override get Url(): string {
    return URLS.USER;
  }

  constructor(private fb: FormBuilder) {
    super(confComponent);
    this.fbGroup = this.fb.group({
      first_name: [null, [Validators.required]],
      last_name: [null, [Validators.required]],
      email: [null, [Validators.required]],
    })
  }

  public onSubmit(): void {
    const params = {}
    const body = this.fbGroup.getRawValue()
    this.postOrPatch(params, body)
  }
}
