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

const now = new Date();
const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
const today = now.toISOString().split('T')[0];

const confComponent: OPTIONS = {
  endpoint: URLS.JOURNEY_RECORD + '/absences',
  getOnInit: true,
  params: {
    start_date: firstDayOfMonth,
    end_date: today,
  },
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
  private appliedFilters: object = confComponent.params as object;

  constructor(private fb: FormBuilder) {
    super(confComponent);
    this.employeeApi = new BaseService<Employee>(URLS.EMPLOYEE, {'expand': 'user'});
    this.filterForm = this.fb.group({
      employee: [null],
      start_date: [firstDayOfMonth, [Validators.required]],
      end_date: [today, [Validators.required]],
    });
  }

  public override ngOnInit(): void {
    super.ngOnInit();
    this.getEmployees();
  }

  protected override buildListFilters(): object {
    return this.appliedFilters;
  }

  private getEmployees(): void {
    this.employeeApi.getHttp()
      .subscribe((r: OptionPaginatedResult): void => {
        this.employees = r;
      });
  }

  public onFilter(): void {
    if (this.filterForm.get('start_date')?.invalid || this.filterForm.get('end_date')?.invalid) {
      this.toastService.showToast('Preencha as datas obrigatórias', 'error');
      return;
    }

    const formValue = this.filterForm.getRawValue();
    const params: any = {
      start_date: formValue.start_date,
      end_date: formValue.end_date,
    };

    if (formValue.employee) {
      params.employee_id = formValue.employee;
    }

    this.appliedFilters = params;
    this.getHttp(params).subscribe(r => {
      this.data = r;
    });
  }

  public get absencesOnly(): Absence[] {
    return (this.dataSource || []).filter(a => !a.worked);
  }

  public get totalAbsences(): number {
    return this.absencesOnly.length;
  }

  public get totalWorked(): number {
    return (this.dataSource || []).filter(a => a.worked).length;
  }
}
