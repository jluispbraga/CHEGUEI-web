import {Component} from '@angular/core';
import {FormBuilder, Validators} from "@angular/forms";
import {MATERIAL_MODULES} from '../../../../shared/imports/modules';
import {FormHeader} from '../../../../shared/components/form-header/form-header';
import {BaseDirective, OPTIONS} from '../../../../base.directive';
import {Enterprise} from '../../../../models/enterprise';
import {URLS} from '../../../../URLS';

const confComponent: OPTIONS = {
  endpoint:  URLS.ENTERPRISE,
  hasEditPage: true,
}

@Component({
  selector: 'app-enterprises-item',
  imports: [
    ...MATERIAL_MODULES,
    FormHeader,
  ],
  templateUrl: './enterprises-item.html',
  styleUrl: './enterprises-item.scss'
})
export class EnterprisesItem extends BaseDirective<Enterprise> {
  constructor(private fb: FormBuilder) {
    super(confComponent);
    this.fbGroup = this.fb.group({
      name: [null, [Validators.required]],
      legal_name: [null],
      cnpj: [null],
    })
  }

  public onSubmit(): void {
    const params = {}
    const body = this.fbGroup.getRawValue()
    this.postOrPatch(params, body)
  }

}
