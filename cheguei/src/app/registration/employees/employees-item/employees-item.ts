import {Component, OnInit} from '@angular/core';
import {BaseDirective, OPTIONS} from '../../../../base.directive';
import {Employee} from '../../../../models/employee';
import {FormBuilder, Validators} from '@angular/forms';
import {MATERIAL_MODULES} from '../../../../shared/imports/modules';
import {URLS} from '../../../../URLS';
import {SHARED_COMPONENTS} from '../../../../shared/imports/components';
import {User} from '../../../../models/usuario';
import {BaseService} from '../../../../shared/baseService';
import {OptionPaginatedResult} from '../../../../shared/components/autocomplete/autocomplete';
import {Enterprise} from '../../../../models/enterprise';

const confComponent: OPTIONS = {
  endpoint: URLS.EMPLOYEE,
  hasEditPage: true,
}

@Component({
  selector: 'app-employees-item',
  imports: [
    ...MATERIAL_MODULES,
    ...SHARED_COMPONENTS
  ],
  templateUrl: './employees-item.html',
  styleUrl: './employees-item.scss'
})
export class EmployeesItem extends BaseDirective<Employee> implements OnInit{

  public userApi: BaseService<User>;
  public users: OptionPaginatedResult;

  public enterpriseApi: BaseService<Enterprise>;
  public enterprises: OptionPaginatedResult;

  constructor(private fb: FormBuilder) {
    super(confComponent);
    this.userApi = new BaseService<User>(URLS.USER)
    this.enterpriseApi = new BaseService<Enterprise>(URLS.ENTERPRISE)
    this.fbGroup = this.fb.group({
      user: [null, [Validators.required]],
      enterprise: [null, [Validators.required]],
    })
  }

  public override ngOnInit(): void {
    super.ngOnInit();
    this.getUsers();
    this.getEnterprise();
  }

  public getUsers(): void{
    const params : {} = {}
    this.userApi.getHttp(params)
      .subscribe((r: OptionPaginatedResult): void => {
        this.users = r;
      })
  }

  public getEnterprise(): void{
    const params : {} = {}
    this.enterpriseApi.getHttp(params)
      .subscribe((r: OptionPaginatedResult): void => {
        this.enterprises = r;
      })
  }

  public onSubmit(): void {
    const params = {}
    const body = this.fbGroup.getRawValue()
    this.postOrPatch(params, body)
  }

}
