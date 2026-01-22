import {Component, OnInit} from '@angular/core';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {URLS} from '../../../URLS';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {SHARED_COMPONENTS} from '../../../shared/imports/components';
import {BaseService} from '../../../shared/baseService';
import {OptionPaginatedResult} from '../../../shared/components/autocomplete/autocomplete';
import {Employee} from '../../../models/employee';
import {JourneyRecord as JourneyRecordModel} from '../../../models/journey-record';
import {DatePipe} from '@angular/common';

interface EmployeeBeatRecord {
  id?: string;
  employee_name?: string;
  date: string;
  check_in?: string;
  check_out?: string;
  lunch_start?: string;
  lunch_end?: string;
  breaks?: Array<{start: string, end: string}>;
  overtime_hours?: string;
  late_minutes?: number;
  absence?: boolean;
  total_hours?: string;
  journey?: any;
}

const confComponent: OPTIONS = {
  endpoint: URLS.EMPLOYEE_BEAT,
  getOnInit: false,
}

@Component({
  selector: 'app-employee-beat',
  imports: [
    ...MATERIAL_MODULES,
    ...SHARED_COMPONENTS,
    DatePipe
  ],
  templateUrl: './employee-beat.html',
  styleUrl: './employee-beat.scss'
})
export class EmployeeBeat extends BaseDirective<EmployeeBeatRecord> implements OnInit {
  public filterForm: FormGroup;
  public employeeApi: BaseService<Employee>;
  public employees: OptionPaginatedResult;
  public selectedEmployeeName: string = '';
  public displayedColumns: string[] = ['date', 'check_in', 'check_out', 'lunch', 'breaks', 'overtime', 'late', 'absence', 'total_hours'];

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

    const params: any = {};
    const formValue = this.filterForm.getRawValue();

    params.employee_id = formValue.employee;
    params.start_date = formValue.start_date;
    params.end_date = formValue.end_date;

    // Buscar nome do funcionário
    const selectedEmployee: any = this.employees?.results?.find((emp: any) => emp.id === formValue.employee);
    this.selectedEmployeeName = selectedEmployee?.user?.name || '';

    this.getHttp(params).subscribe(r => {
      this.data = r;
    });
  }

  public exportToPDF(): void {
    if (!this.dataSource || this.dataSource.length === 0) {
      this.toastService.showToast('Não há dados para exportar', 'warning');
      return;
    }

    const content = this.generateExportContent();
    this.downloadPDF(content, `Espelho_Ponto_${this.selectedEmployeeName || 'Funcionario'}_${new Date().toISOString().split('T')[0]}.pdf`);
  }

  public exportToExcel(): void {
    if (!this.dataSource || this.dataSource.length === 0) {
      this.toastService.showToast('Não há dados para exportar', 'warning');
      return;
    }

    const csvContent = this.generateCSVContent();
    this.downloadCSV(csvContent, `Espelho_Ponto_${this.selectedEmployeeName || 'Funcionario'}_${new Date().toISOString().split('T')[0]}.csv`);
  }

  private generateExportContent(): string {
    const formValue = this.filterForm.getRawValue();
    let html = `
      <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #333; }
            .info { margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .summary { margin-top: 20px; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>Espelho de Ponto</h1>
          <div class="info">
            <p><strong>Funcionário:</strong> ${this.selectedEmployeeName}</p>
            <p><strong>Período:</strong> ${formValue.start_date} a ${formValue.end_date}</p>
            <p><strong>Data de Emissão:</strong> ${new Date().toLocaleDateString('pt-BR')}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Entrada</th>
                <th>Saída</th>
                <th>Almoço</th>
                <th>Pausas</th>
                <th>Horas Extras</th>
                <th>Atraso (min)</th>
                <th>Falta</th>
                <th>Total Horas</th>
              </tr>
            </thead>
            <tbody>
    `;

    let totalHours = 0;
    this.dataSource.forEach((record: EmployeeBeatRecord) => {
      const totalH = this.calculateTotalHours(record);
      totalHours += this.parseHoursToMinutes(totalH);

      html += `
        <tr>
          <td>${record.date ? (new Date(record.date).toLocaleDateString('pt-BR')) : '-'}</td>
          <td>${record.check_in || '-'}</td>
          <td>${record.check_out || '-'}</td>
          <td>${this.formatLunch(record.lunch_start, record.lunch_end)}</td>
          <td>${this.formatBreaks(record.breaks)}</td>
          <td>${record.overtime_hours || '-'}</td>
          <td>${record.late_minutes || 0}</td>
          <td>${record.absence ? 'Sim' : 'Não'}</td>
          <td>${totalH}</td>
        </tr>
      `;
    });

    const totalHoursFormatted = this.formatMinutesToHours(totalHours);
    html += `
            </tbody>
          </table>
          <div class="summary">
            <p>Total de Horas Trabalhadas: ${totalHoursFormatted}</p>
          </div>
        </body>
      </html>
    `;

    return html;
  }

  private generateCSVContent(): string {
    const formValue = this.filterForm.getRawValue();
    let csv = 'Espelho de Ponto\n';
    csv += `Funcionário,${this.selectedEmployeeName}\n`;
    csv += `Período,${formValue.start_date} a ${formValue.end_date}\n`;
    csv += `Data de Emissão,${new Date().toLocaleDateString('pt-BR')}\n\n`;
    csv += 'Data,Entrada,Saída,Almoço,Pausas,Horas Extras,Atraso (min),Falta,Total Horas\n';

    this.dataSource.forEach((record: EmployeeBeatRecord) => {
      const date = record.date ? new Date(record.date).toLocaleDateString('pt-BR') : '-';
      csv += `${date},${record.check_in || '-'},${record.check_out || '-'},${this.formatLunch(record.lunch_start, record.lunch_end)},${this.formatBreaks(record.breaks)},${record.overtime_hours || '-'},${record.late_minutes || 0},${record.absence ? 'Sim' : 'Não'},${this.calculateTotalHours(record)}\n`;
    });

    return csv;
  }

  private downloadPDF(content: string, filename: string): void {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(content);
      printWindow.document.close();
      printWindow.print();
    }
  }

  private downloadCSV(content: string, filename: string): void {
    const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  public calculateTotalHours(record: EmployeeBeatRecord): string {
    if (!record.check_in || !record.check_out) return '-';

    try {
      const [inHour, inMin] = record.check_in.split(':').map(Number);
      const [outHour, outMin] = record.check_out.split(':').map(Number);

      if (isNaN(inHour) || isNaN(inMin) || isNaN(outHour) || isNaN(outMin)) {
        return '-';
      }

      let inMinutes = inHour * 60 + inMin;
      let outMinutes = outHour * 60 + outMin;

      // Subtrair intervalo de almoço
      if (record.lunch_start && record.lunch_end) {
        const [lunchStartHour, lunchStartMin] = record.lunch_start.split(':').map(Number);
        const [lunchEndHour, lunchEndMin] = record.lunch_end.split(':').map(Number);
        const lunchStartMinutes = lunchStartHour * 60 + lunchStartMin;
        const lunchEndMinutes = lunchEndHour * 60 + lunchEndMin;
        const lunchDuration = lunchEndMinutes - lunchStartMinutes;
        outMinutes -= lunchDuration;
      }

      // Subtrair pausas
      if (record.breaks && record.breaks.length > 0) {
        record.breaks.forEach((breakItem: any) => {
          if (breakItem.start && breakItem.end) {
            const [breakStartHour, breakStartMin] = breakItem.start.split(':').map(Number);
            const [breakEndHour, breakEndMin] = breakItem.end.split(':').map(Number);
            const breakStartMinutes = breakStartHour * 60 + breakStartMin;
            const breakEndMinutes = breakEndHour * 60 + breakEndMin;
            const breakDuration = breakEndMinutes - breakStartMinutes;
            outMinutes -= breakDuration;
          }
        });
      }

      const diffMinutes = outMinutes - inMinutes;

      if (diffMinutes < 0) return '-';

      // Adicionar horas extras se houver
      let totalMinutes = diffMinutes;
      if (record.overtime_hours) {
        const [otHours, otMins] = record.overtime_hours.split(':').map(Number);
        totalMinutes += (otHours * 60) + (otMins || 0);
      }

      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;

      return `${hours}h ${minutes}m`;
    } catch {
      return '-';
    }
  }

  public formatLunch(lunchStart?: string, lunchEnd?: string): string {
    if (!lunchStart || !lunchEnd) return '-';
    return `${lunchStart} - ${lunchEnd}`;
  }

  public formatBreaks(breaks?: Array<{start: string, end: string}>): string {
    if (!breaks || breaks.length === 0) return '-';
    return breaks.map(b => `${b.start} - ${b.end}`).join('; ');
  }

  private parseHoursToHours(hoursString: string): number {
    if (!hoursString || hoursString === '-') return 0;
    try {
      const [hours, minutes] = hoursString.split('h').map(s => parseInt(s.replace(/\D/g, '')) || 0);
      return hours * 60 + minutes;
    } catch {
      return 0;
    }
  }

  private parseHoursToMinutes(hoursString: string): number {
    return this.parseHoursToHours(hoursString);
  }

  private formatMinutesToHours(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  }
}
