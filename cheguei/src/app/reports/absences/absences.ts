import {Component, OnInit} from '@angular/core';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {URLS} from '../../../URLS';
import {FormBuilder, FormGroup} from '@angular/forms';
import {SHARED_COMPONENTS} from '../../../shared/imports/components';
import {BaseService} from '../../../shared/baseService';
import {OptionPaginatedResult} from '../../../shared/components/autocomplete/autocomplete';
import {Employee} from '../../../models/employee';
import {DatePipe} from '@angular/common';
import {defaultPeriod, periodControls, periodRangeValidator} from '../../../shared/components/report-period-filter/report-period';
import {toApiDate} from '../../../shared/i18n/pt-br-date-adapter';

interface Absence {
  id?: string;
  employee?: Employee;
  employee_name?: string;
  date: string;
  worked: boolean;
}

const {start_date: firstDayOfMonth, end_date: today} = defaultPeriod();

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
      ...periodControls(),
    }, {validators: periodRangeValidator});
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
    if (this.filterForm.invalid) {
      this.toastService.showToast('Informe um período válido', 'error');
      return;
    }

    const formValue = this.filterForm.getRawValue();
    const params: any = {
      start_date: toApiDate(formValue.start_date),
      end_date: toApiDate(formValue.end_date),
    };

    if (formValue.employee) {
      params.employee_id = formValue.employee;
    }

    this.appliedFilters = params;
    this.loadData(params);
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
