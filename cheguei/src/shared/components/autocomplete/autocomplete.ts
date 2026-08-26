import {Component, Input, OnInit, OnChanges, SimpleChanges} from '@angular/core';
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
export class Autocomplete implements OnInit, OnChanges {
  @Input() field: string;
  @Input() reference: string;
  @Input() placeholder: string;
  @Input() formGroup: FormGroup;
  @Input() fControlName: string;
  @Input() options: OptionPaginatedResult;
  @Input() expand?: string;

  public value: string = ''

  public ngOnInit(): void {
    this.updateValueFromForm();
    this.formGroup?.get(this.fControlName)?.valueChanges.subscribe(() => {
      this.updateValueFromForm();
    });
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['options'] && this.options && this.formGroup) {
      this.updateValueFromForm();
    }
  }

  private updateValueFromForm(): void {
    if (!this.formGroup || !this.options) return;
    
    const rawControlValue = this.formGroup.get(this.fControlName)?.value;
    if (rawControlValue !== null && rawControlValue !== undefined && rawControlValue !== '') {
      const controlValue = typeof rawControlValue === 'object' 
        ? (rawControlValue[this.reference] ?? rawControlValue.id ?? rawControlValue) 
        : rawControlValue;
        
      const option = this.options.results?.find((opt: any) => {
        return opt[this.reference] === controlValue || 
               opt[this.reference] === String(controlValue) || 
               String(opt[this.reference]) === String(controlValue);
      });
      
      if (option) {
        this.value = this.getDisplayValue(option);
      }
    } else {
      this.value = '';
    }
  }

  public getDisplayValue(option: any): string {
    if (this.expand) {
      const expandParts = this.expand.split('.');
      let nestedValue = option;
      for (const part of expandParts) {
        nestedValue = nestedValue?.[part];
      }
      return nestedValue?.[this.field] || option[this.field] || '';
    } else {
      return option[this.field] || '';
    }
  }

  public setValue(event: MatAutocompleteSelectedEvent): void {
    const option = event.option.value;
    this.value = this.getDisplayValue(option);
    this.formGroup.get(this.fControlName).patchValue(option[this.reference]);
  }
}
