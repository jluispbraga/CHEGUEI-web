import {Component} from '@angular/core';
import {MATERIAL_MODULES} from '../../../../shared/imports/modules';
import {FormHeader} from '../../../../shared/components/form-header/form-header';
import {FormActions} from '../../../../shared/components/form-actions/form-actions';
import {BaseDirective, OPTIONS, TYPE_EVENT} from '../../../../base.directive';
import {User} from '../../../../models/usuario';
import {URLS} from '../../../../URLS';
import {FormBuilder, Validators} from '@angular/forms';
import {passwordValidators, withoutEmptyPassword} from '../../../../shared/validators/password';
import {apiErrorMessage} from '../../../../shared/http/api-error';

const confComponent: OPTIONS = {
  endpoint: URLS.USER,
  hasEditPage: true,
}

@Component({
  selector: 'app-users-item',
  imports: [
    ...MATERIAL_MODULES,
    FormHeader,
    FormActions,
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
      email: [null, [Validators.required, Validators.email]],
      password: [null, passwordValidators(this.typeEvent === TYPE_EVENT.POST)],
      is_staff: [true],
    })
  }

  public onSubmit(): void {
    const params = {}
    const body = withoutEmptyPassword(this.fbGroup.getRawValue())
    if (this.typeEvent === TYPE_EVENT.PATCH) {
      this.patchHttp(this.activateRoute.split('/').pop(), params, body).subscribe({
        next: () => {
          this.toastService.showToast('Usuário atualizado com sucesso.', 'success');
          this.navigateTo('/access_control/user/');
        },
        error: (err) => this.toastService.showToast(apiErrorMessage(err, 'Erro ao atualizar usuário.'), 'error')
      });
    } else {
      this.postHttp(params, body).subscribe({
        next: () => {
          this.toastService.showToast('Usuário cadastrado com sucesso.', 'success');
          this.navigateTo('/access_control/user/');
        },
        error: (err) => this.toastService.showToast(apiErrorMessage(err, 'Erro ao cadastrar usuário.'), 'error')
      });
    }
  }
}
