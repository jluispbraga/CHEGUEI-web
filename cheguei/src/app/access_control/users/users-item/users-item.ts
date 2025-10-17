import {Component} from '@angular/core';
import {MATERIAL_MODULES} from '../../../../shared/imports/modules';
import {BaseDirective, OPTIONS} from '../../../../base.directive';
import {User} from '../../../../models/usuario';
import {URLS} from '../../../../URLS';
import {FormBuilder, Validators} from '@angular/forms';

const confComponent: OPTIONS = {
  endpoint: URLS.USER,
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
  constructor(private fb: FormBuilder) {
    super(confComponent);
    this.fbGroup = this.fb.group({
      name: [null, [Validators.required]],
      username: [null, [Validators.required]],
      email: [null, [Validators.required]],
      password: ["123456"],
    })
  }

  public onSubmit(): void {
    const params = {}
    const body = this.fbGroup.getRawValue()
    this.postOrPatch(params, body)
  }
}
