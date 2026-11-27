import {Component} from '@angular/core';
import {FormBuilder, Validators} from "@angular/forms";
import {finalize} from 'rxjs';
import {MATERIAL_MODULES} from '../../../../shared/imports/modules';
import {FormHeader} from '../../../../shared/components/form-header/form-header';
import {FormActions} from '../../../../shared/components/form-actions/form-actions';
import {BaseDirective, OPTIONS, TYPE_EVENT} from '../../../../base.directive';
import {Enterprise} from '../../../../models/enterprise';
import {URLS} from '../../../../URLS';
import {cnpjValidator, formatCnpj} from '../../../../shared/validators/cnpj';
import {apiErrorMessage} from '../../../../shared/http/api-error';

const ENTERPRISES_LIST_ROUTE = '/registration/enterprises';

const confComponent: OPTIONS = {
  endpoint:  URLS.ENTERPRISE,
  hasEditPage: true,
}

@Component({
  selector: 'app-enterprises-item',
  imports: [
    ...MATERIAL_MODULES,
    FormHeader,
    FormActions,
  ],
  templateUrl: './enterprises-item.html',
  styleUrl: './enterprises-item.scss'
})
export class EnterprisesItem extends BaseDirective<Enterprise> {
  public isSaving: boolean = false;

  constructor(private fb: FormBuilder) {
    super(confComponent);
    this.fbGroup = this.fb.group({
      name: [null, [Validators.required]],
      legal_name: [null],
      cnpj: [null, [cnpjValidator]],
    })
  }

  public onCnpjInput(): void {
    const control = this.fbGroup.get('cnpj');
    control.setValue(formatCnpj(control.value), {emitEvent: false});
  }

  public onSubmit(): void {
    if (this.fbGroup.invalid || this.isSaving) return;
    this.isSaving = true;
    const body = this.fbGroup.getRawValue()
    const isEdit = this.typeEvent === TYPE_EVENT.PATCH;
    const request$ = isEdit
      ? this.patchHttp(this.activateRoute.split('/').pop(), {}, body)
      : this.postHttp({}, body);

    request$.pipe(finalize(() => this.isSaving = false)).subscribe({
      next: (): void => {
        this.toastService.showToast(isEdit ? 'Atualizado com sucesso' : 'Salvo com sucesso', 'success');
        this.navigateTo(ENTERPRISES_LIST_ROUTE);
      },
      error: (err): void => this.toastService.showToast(apiErrorMessage(err, 'Erro ao salvar empresa'), 'error'),
    });
  }

}
