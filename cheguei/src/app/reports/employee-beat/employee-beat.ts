import {Component, inject, OnInit} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {hasLocations, LocatedRecord} from '../../../models/punch-location';
import {PunchMapDialog} from '../../../shared/components/punch-map/punch-map-dialog';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {URLS} from '../../../URLS';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {SHARED_COMPONENTS} from '../../../shared/imports/components';
import {BaseService} from '../../../shared/baseService';
import {OptionPaginatedResult} from '../../../shared/components/autocomplete/autocomplete';
import {Employee} from '../../../models/employee';
import {DatePipe} from '@angular/common';
import {TimeFormatPipe} from '../../../shared/pipes/time-format.pipe';
import * as XLSX from 'xlsx';
import {periodControls, periodRangeValidator} from '../../../shared/components/report-period-filter/report-period';
import {toApiDate} from '../../../shared/i18n/pt-br-date-adapter';

interface EmployeeBeatRecord {
  id?: string;
  employee?: any;
  employee_name?: string;
  date: string;
  check_in?: string;
  lunch_start?: string;
  lunch_end?: string;
  check_out?: string;
  /** Minutos de almoço calculados pela API (real ou CLT) */
  lunch_break_minutes?: number;
  /** Minutos trabalhados líquidos (bruto − almoço) */
  worked_minutes?: number;
  absence?: boolean;
  journey?: any;
  /** Local de cada marcação feita pelo app (check_in, lunch_start, ...) */
  locations?: LocatedRecord['locations'];
}

const confComponent: OPTIONS = {
  endpoint: URLS.JOURNEY_RECORD,
  getOnInit: false,
}

@Component({
  selector: 'app-employee-beat',
  imports: [
    ...MATERIAL_MODULES,
    ...SHARED_COMPONENTS,
    DatePipe,
    TimeFormatPipe,
  ],
  templateUrl: './employee-beat.html',
  styleUrl: './employee-beat.scss'
})
export class EmployeeBeat extends BaseDirective<EmployeeBeatRecord> implements OnInit {
  public filterForm: FormGroup;
  public employeeApi: BaseService<Employee>;
  public employees: OptionPaginatedResult;
  public selectedEmployeeName: string = '';
  private appliedFilters: object = {};
  public filtered = false;
  public displayedColumns: string[] = [
    'employee', 'date', 'check_in', 'lunch_start', 'lunch_end', 'check_out',
    'lunch_break', 'worked_minutes', 'location', 'absence',
  ];
  public readonly hasLocations = hasLocations;
  private dialog = inject(MatDialog);

  constructor(private fb: FormBuilder) {
    super(confComponent);
    this.employeeApi = new BaseService<Employee>(URLS.EMPLOYEE, {'expand': 'user'});
    this.filterForm = this.fb.group({
      employee:   [null, [Validators.required]],
      ...periodControls(),
    }, {validators: periodRangeValidator});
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
    if (this.filterForm.get('employee')?.invalid) {
      this.toastService.showToast('Selecione um funcionário', 'error');
      return;
    }
    if (this.filterForm.invalid) {
      this.toastService.showToast('Informe um período válido', 'error');
      return;
    }

    const formValue = this.filterForm.getRawValue();
    const params: any = {
      employee_id: formValue.employee,
      expand: 'employee.user,employee.enterprise',
    };

    if (formValue.start_date) params.start_date = toApiDate(formValue.start_date);
    if (formValue.end_date)   params.end_date   = toApiDate(formValue.end_date);

    const sel: any = this.employees?.results?.find((e: any) => e.id === formValue.employee);
    this.selectedEmployeeName = sel?.user?.name || '';
    this.filtered = true;

    this.appliedFilters = params;
    this.loadData(this.buildListFilters());
  }

  protected override buildListFilters(): object {
    return {...this.appliedFilters, ...this.searchFilter()};
  }

  public openLocations(record: EmployeeBeatRecord): void {
    this.dialog.open(PunchMapDialog, {
      width: '640px',
      maxWidth: '95vw',
      data: {record, employeeName: record.employee?.user?.name || this.selectedEmployeeName},
    });
  }

  // ── Totais ─────────────────────────────────────────────────────────────────

  public get totalWorkedMinutes(): number {
    return (this.dataSource || []).reduce((a, r) => a + (r.worked_minutes ?? 0), 0);
  }

  public get totalLunchMinutes(): number {
    return (this.dataSource || []).reduce((a, r) => a + (r.lunch_break_minutes ?? 0), 0);
  }

  // ── Helpers de exibição ────────────────────────────────────────────────────

  public lunchLabel(r: EmployeeBeatRecord): string {
    if (r.lunch_start && r.lunch_end) {
      return `${r.lunch_start.substring(0,5)} – ${r.lunch_end.substring(0,5)} (${r.lunch_break_minutes ?? 0} min)`;
    }
    const min = r.lunch_break_minutes;
    if (!min) return 'N/A';
    if (min >= 60) return `${min} min (≥6h)`;
    if (min === 15) return '15 min (4–6h)';
    return `${min} min`;
  }

  public minutesToHHMM(total: number): string {
    if (total == null || total < 0) return '-';
    const h = Math.floor(total / 60);
    const m = total % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  // ── Exportação ─────────────────────────────────────────────────────────────

  public exportToPDF(): void {
    if (!this.dataSource?.length) {
      this.toastService.showToast('Não há dados para exportar', 'warning');
      return;
    }
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(this.generatePDFContent());
      printWindow.document.close();
      printWindow.print();
    }
  }

  public exportToExcel(): void {
    if (!this.dataSource?.length) {
      this.toastService.showToast('Não há dados para exportar', 'warning');
      return;
    }

    const fv = this.filterForm.getRawValue();
    const wb = XLSX.utils.book_new();

    const header = [
      ['Espelho de Ponto'],
      ['Funcionário', this.selectedEmployeeName],
      ['Período', `${toApiDate(fv.start_date) || 'Início'} a ${toApiDate(fv.end_date) || 'Hoje'}`],
      ['Data de Emissão', new Date().toLocaleDateString('pt-BR')],
      [],
      ['Data', 'Entrada', 'Saída', 'Almoço (CLT)', 'Trabalhado', 'Falta'],
    ];

    const rows = this.dataSource.map(r => [
      r.date ? new Date(r.date).toLocaleDateString('pt-BR') : '-',
      r.check_in  ? r.check_in.substring(0, 5)  : '-',
      r.check_out ? r.check_out.substring(0, 5) : '-',
      this.lunchLabel(r),
      r.worked_minutes != null ? this.minutesToHHMM(r.worked_minutes) : '-',
      r.absence ? 'Sim' : 'Não',
    ]);

    const total = ['TOTAL', '', '', this.minutesToHHMM(this.totalLunchMinutes), this.minutesToHHMM(this.totalWorkedMinutes), ''];
    const ws = XLSX.utils.aoa_to_sheet([...header, ...rows, [], total]);
    ws['!cols'] = [{ wch: 14 }, { wch: 10 }, { wch: 10 }, { wch: 16 }, { wch: 12 }, { wch: 8 }];

    XLSX.utils.book_append_sheet(wb, ws, 'Espelho de Ponto');
    XLSX.writeFile(wb, `Espelho_Ponto_${this.selectedEmployeeName || 'Func'}_${new Date().toISOString().split('T')[0]}.xlsx`);
  }

  private generatePDFContent(): string {
    const fv = this.filterForm.getRawValue();
    const rows = this.dataSource.map(r => `
      <tr>
        <td>${r.date ? new Date(r.date).toLocaleDateString('pt-BR') : '-'}</td>
        <td>${r.check_in  ? r.check_in.substring(0, 5)  : '-'}</td>
        <td>${r.check_out ? r.check_out.substring(0, 5) : '-'}</td>
        <td>${this.lunchLabel(r)}</td>
        <td>${r.worked_minutes != null ? this.minutesToHHMM(r.worked_minutes) : '-'}</td>
        <td>${r.absence ? 'Sim' : 'Não'}</td>
      </tr>`).join('');

    return `<html><head><meta charset="UTF-8"><style>
      body{font-family:Arial,sans-serif;margin:20px}h1{color:#333}
      .info{margin-bottom:20px}table{width:100%;border-collapse:collapse;margin-top:20px}
      th,td{border:1px solid #ddd;padding:8px;text-align:left}th{background:#f2f2f2}
      .summary{margin-top:20px;font-weight:bold}
    </style></head><body>
      <h1>Espelho de Ponto</h1>
      <div class="info">
        <p><strong>Funcionário:</strong> ${this.selectedEmployeeName}</p>
        <p><strong>Período:</strong> ${toApiDate(fv.start_date) || 'Início'} a ${toApiDate(fv.end_date) || 'Hoje'}</p>
        <p><strong>Emissão:</strong> ${new Date().toLocaleDateString('pt-BR')}</p>
      </div>
      <table>
        <thead><tr><th>Data</th><th>Entrada</th><th>Saída</th><th>Almoço (CLT)</th><th>Trabalhado</th><th>Falta</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="summary">
        <p>Total Trabalhado: ${this.minutesToHHMM(this.totalWorkedMinutes)}</p>
        <p>Total Almoço Descontado: ${this.minutesToHHMM(this.totalLunchMinutes)}</p>
      </div>
    </body></html>`;
  }
}
