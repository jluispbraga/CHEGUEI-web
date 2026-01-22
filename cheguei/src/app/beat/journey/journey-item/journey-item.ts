import {Component, OnInit} from '@angular/core';
import {MATERIAL_MODULES} from '../../../../shared/imports/modules';
import {BaseDirective, OPTIONS} from '../../../../base.directive';
import {URLS} from '../../../../URLS';
import {SHARED_COMPONENTS} from '../../../../shared/imports/components';
import {Journey, Scale} from '../../../../models/journey';
import {FormBuilder, Validators} from '@angular/forms';
import {BaseService} from '../../../../shared/baseService';
import {OptionPaginatedResult} from '../../../../shared/components/autocomplete/autocomplete';
import {Employee} from '../../../../models/employee';

const confComponent: OPTIONS = {
  endpoint: URLS.JOURNEY,
  hasEditPage: true,
}

@Component({
  selector: 'app-journey-item',
  imports: [
    ...MATERIAL_MODULES,
    ...SHARED_COMPONENTS
  ],
  templateUrl: './journey-item.html',
  styleUrl: './journey-item.scss'
})
export class JourneyItem extends BaseDirective<Journey> implements OnInit {
  protected readonly Object = Object;

  public employeeApi: BaseService<Employee>;
  public employees: OptionPaginatedResult;

  public scales = Scale

  constructor(private fb: FormBuilder) {
    super(confComponent);
    const employeeParams = {'expand': 'user'}
    this.employeeApi = new BaseService<Employee>(
      URLS.EMPLOYEE, employeeParams)
    this.fbGroup = this.fb.group({
      employee: [null, [Validators.required]],
      scale: [null, [Validators.required]],
      start_time: [null, [Validators.required]],
      end_time: [null, [Validators.required]],
    })
  }

  public override ngOnInit(): void {
    super.ngOnInit();
    this.getUsers();
  }

  private getUsers(): void {
    this.employeeApi.getHttp()
      .subscribe((r: OptionPaginatedResult): void => {
        this.employees = r;
      })
  }

  public onSubmit(): void {
    const params = {}
    const body = this.fbGroup.getRawValue()
    this.postOrPatch(params, body)
  }

}
