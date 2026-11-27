import {Component, input} from '@angular/core';
import {FormGroup, ReactiveFormsModule} from '@angular/forms';
import {MatError, MatFormField, MatLabel, MatSuffix} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from '@angular/material/datepicker';
import {PT_BR_DATEPICKER_PROVIDERS} from '../../i18n/pt-br-date-adapter';

/** Campos de período (Data Inicial/Final) compartilhados pelos relatórios. */
@Component({
  selector: 'app-report-period-filter',
  imports: [ReactiveFormsModule, MatFormField, MatLabel, MatError, MatSuffix, MatInput, MatDatepicker, MatDatepickerInput, MatDatepickerToggle],
  providers: PT_BR_DATEPICKER_PROVIDERS,
  templateUrl: './report-period-filter.html',
  styleUrl: './report-period-filter.scss'
})
export class ReportPeriodFilter {
  /** FormGroup do relatório, com `start_date`, `end_date` e o `periodRangeValidator`. */
  public readonly formGroup = input.required<FormGroup>();

  /** Limite do calendário: dias depois de hoje ficam desabilitados. */
  public readonly today = new Date();
}
