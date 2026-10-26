import {Component} from '@angular/core';
import {MATERIAL_MODULES} from '../../../../shared/imports/modules';
import {BaseDirective, OPTIONS, TYPE_EVENT} from '../../../../base.directive';
import {User} from '../../../../models/usuario';
import {URLS} from '../../../../URLS';
import {FormBuilder, Validators} from '@angular/forms';
import {passwordValidators, withoutEmptyPassword} from '../../../../shared/validators/password';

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
        error: () => this.toastService.showToast('Erro ao atualizar usuário.', 'error')
      });
    } else {
      this.postHttp(params, body).subscribe({
        next: (res) => {
          if (res) {
            this.toastService.showToast('Usuário cadastrado com sucesso.', 'success');
            this.navigateTo('/access_control/user/');
          } else {
            this.toastService.showToast('Erro ao cadastrar usuário. Verifique os dados.', 'error');
          }
        },
        error: () => this.toastService.showToast('Erro ao cadastrar usuário.', 'error')
      });
    }
  }
}
