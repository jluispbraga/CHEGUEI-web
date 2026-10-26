import {Component, input} from '@angular/core';
import {FormGroup, ReactiveFormsModule} from '@angular/forms';
import {MatError, MatFormField, MatLabel} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';

/** Campos de período (Data Inicial/Final) compartilhados pelos relatórios. */
@Component({
  selector: 'app-report-period-filter',
  imports: [ReactiveFormsModule, MatFormField, MatLabel, MatError, MatInput],
  templateUrl: './report-period-filter.html',
  styleUrl: './report-period-filter.scss'
})
export class ReportPeriodFilter {
  /** FormGroup do relatório, com `start_date`, `end_date` e o `periodRangeValidator`. */
  public readonly formGroup = input.required<FormGroup>();
}
