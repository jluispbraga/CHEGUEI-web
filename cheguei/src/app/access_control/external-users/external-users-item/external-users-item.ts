import {Component, OnInit} from '@angular/core';
import {BaseDirective, OPTIONS, TYPE_EVENT} from '../../../../base.directive';
import {MATERIAL_MODULES} from '../../../../shared/imports/modules';
import {SHARED_COMPONENTS} from '../../../../shared/imports/components';
import {User} from '../../../../models/usuario';
import {URLS} from '../../../../URLS';
import {FormBuilder, Validators} from '@angular/forms';
import {BaseService} from '../../../../shared/baseService';
import {Enterprise} from '../../../../models/enterprise';
import {OptionPaginatedResult} from '../../../../shared/components/autocomplete/autocomplete';
import {passwordValidators, withoutEmptyPassword} from '../../../../shared/validators/password';
import {apiErrorMessage} from '../../../../shared/http/api-error';

const confComponent: OPTIONS = {
  endpoint: URLS.USER,
  hasEditPage: true,
  params: {'expand': 'enterprise'},
}

@Component({
  selector: 'app-external-users-item',
  imports: [
    ...MATERIAL_MODULES,
    ...SHARED_COMPONENTS,
  ],
  templateUrl: './external-users-item.html',
  styleUrl: './external-users-item.scss'
})
export class ExternalUsersItem extends BaseDirective<User> implements OnInit {

  public enterpriseApi: BaseService<Enterprise> = new BaseService<Enterprise>(URLS.ENTERPRISE);
  public enterprises: OptionPaginatedResult;

  private employeeApi: BaseService<any> = new BaseService<any>(URLS.EMPLOYEE);

  constructor(private fb: FormBuilder) {
    super(confComponent);
    this.fbGroup = this.fb.group({
      name: [null, [Validators.required]],
      username: [null, [Validators.required]],
      email: [null, [Validators.required, Validators.email]],
      password: [null, passwordValidators(this.typeEvent === TYPE_EVENT.POST)],
      enterprise: [null],
    });
  }

  public override ngOnInit(): void {
    super.ngOnInit();
    this.loadEnterprises();
  }

  private loadEnterprises(): void {
    this.enterpriseApi.getHttp().subscribe((r: OptionPaginatedResult) => {
      this.enterprises = r;
    });
  }

  public onSubmit(): void {
    const { enterprise, ...userFields } = this.fbGroup.getRawValue();
    const body = withoutEmptyPassword({ ...userFields, is_staff: false });

    if (this.typeEvent === TYPE_EVENT.POST) {
      this.postHttp({}, body).subscribe({
        next: (createdUser: User) => {
          this.toastService.showToast('Usuário criado com sucesso', 'success');
          if (enterprise && createdUser?.id) {
            this.employeeApi.postHttp({}, { user: createdUser.id, enterprise }).subscribe({
              next: () => this.toastService.showToast('Empresa associada com sucesso', 'success'),
              error: (err) => this.toastService.showToast(apiErrorMessage(err, 'Erro ao associar empresa'), 'error'),
            });
          }
          this.navigateTo('/access_control/external-user');
        },
        error: (err) => this.toastService.showToast(apiErrorMessage(err, 'Erro ao criar usuário'), 'error'),
      });
    } else {
      const id = this.activateRoute.split('/').pop();
      this.patchHttp(id, {id}, body).subscribe({
        next: () => {
          this.toastService.showToast('Atualizado com sucesso', 'success');
          if (enterprise) {
            this.employeeApi.postHttp({}, { user: id, enterprise }).subscribe({
              next: () => this.toastService.showToast('Empresa associada com sucesso', 'success'),
              error: () => {},
            });
          }
          this.navigateTo('/access_control/external-user');
        },
        error: (err) => this.toastService.showToast(apiErrorMessage(err, 'Erro ao atualizar usuário'), 'error'),
      });
    }
  }
}
