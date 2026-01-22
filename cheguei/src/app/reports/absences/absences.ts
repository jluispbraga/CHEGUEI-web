import {Component, OnInit} from '@angular/core';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {URLS} from '../../../URLS';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {SHARED_COMPONENTS} from '../../../shared/imports/components';
import {BaseService} from '../../../shared/baseService';
import {OptionPaginatedResult} from '../../../shared/components/autocomplete/autocomplete';
import {Employee} from '../../../models/employee';
import {DatePipe} from '@angular/common';

interface Absence {
  id?: string;
  employee?: Employee;
  employee_name?: string;
  date: string;
  worked: boolean;
}

const confComponent: OPTIONS = {
  endpoint: URLS.EMPLOYEE_BEAT,
  getOnInit: false,
}

@Component({
  selector: 'app-absences',
  imports: [
    ...MATERIAL_MODULES,
    ...SHARED_COMPONENTS,
    DatePipe
  ],
  templateUrl: './absences.html',
  styleUrl: './absences.scss'
})
export class Absences extends BaseDirective<Absence> implements OnInit {
  public filterForm: FormGroup;
  public employeeApi: BaseService<Employee>;
  public employees: OptionPaginatedResult;
  public displayedColumns: string[] = ['date', 'employee', 'worked'];

  constructor(private fb: FormBuilder) {
    super(confComponent);
    this.employeeApi = new BaseService<Employee>(URLS.EMPLOYEE, {'expand': 'user'});
    this.filterForm = this.fb.group({
      employee: [null, [Validators.required]],
      start_date: [null, [Validators.required]],
      end_date: [null, [Validators.required]],
    });
  }

  public override ngOnInit(): void {
    super.ngOnInit();
    this.getEmployees();
  }

  private getEmployees(): void {
    this.employeeApi.getHttp()
      .subscribe((r: OptionPaginatedResult): void => {
        this.employees = r;
      });
  }

  public onFilter(): void {
    if (this.filterForm.invalid) {
      this.toastService.showToast('Preencha todos os campos obrigatórios', 'error');
      return;
    }

    const params: any = {
      absences_only: true
    };
    const formValue = this.filterForm.getRawValue();
    
    params.employee_id = formValue.employee;
    params.start_date = formValue.start_date;
    params.end_date = formValue.end_date;

    this.getHttp(params).subscribe(r => {
      this.data = r;
    });
  }
}
