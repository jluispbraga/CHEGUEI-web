import {Component, Input} from '@angular/core';
import {MATERIAL_MODULES} from '../../imports/modules';
import {FormGroup} from '@angular/forms';
import {MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';

export interface OptionPaginatedResult {
  count?: number;
  next?: string;
  previous?: string;
  results: [];
}

@Component({
  selector: 'app-autocomplete',
  imports: [
    ...MATERIAL_MODULES,
  ],
  templateUrl: './autocomplete.html',
  styleUrl: './autocomplete.scss'
})
export class Autocomplete {
  @Input() field: string;
  @Input() reference: string;
  @Input() placeholder: string;
  @Input() formGroup: FormGroup;
  @Input() fControlName: string;
  @Input() options: OptionPaginatedResult;

  public value: string = ''

  public setValue(event: MatAutocompleteSelectedEvent): void {
    this.value = event.option.value[this.field];
    this.formGroup.get(this.fControlName).patchValue(event.option.value[this.reference]);
  }
}
