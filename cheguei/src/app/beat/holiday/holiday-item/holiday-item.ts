import {Component, OnInit} from '@angular/core';
import {FormBuilder, Validators} from '@angular/forms';
import {finalize} from 'rxjs';
import {MATERIAL_MODULES} from '../../../../shared/imports/modules';
import {SHARED_COMPONENTS} from '../../../../shared/imports/components';
import {BaseDirective, OPTIONS, TYPE_EVENT} from '../../../../base.directive';
import {URLS} from '../../../../URLS';
import {BaseService} from '../../../../shared/baseService';
import {OptionPaginatedResult} from '../../../../shared/components/autocomplete/autocomplete';
import {Enterprise} from '../../../../models/enterprise';
import {Holiday, HOLIDAY_KIND_LABELS, HolidayKind} from '../../../../models/holiday';
import {apiErrorMessage} from '../../../../shared/http/api-error';
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from '@angular/material/datepicker';
import {PT_BR_DATEPICKER_PROVIDERS, toApiDate} from '../../../../shared/i18n/pt-br-date-adapter';

const HOLIDAYS_LIST_ROUTE = '/beat/holiday';

const confComponent: OPTIONS = {
  endpoint: URLS.HOLIDAY,
  hasEditPage: true,
}

@Component({
  selector: 'app-holiday-item',
  imports: [
    ...MATERIAL_MODULES,
    ...SHARED_COMPONENTS,
    MatDatepicker,
    MatDatepickerInput,
    MatDatepickerToggle,
  ],
  providers: PT_BR_DATEPICKER_PROVIDERS,
  templateUrl: './holiday-item.html',
  styleUrl: './holiday-item.scss'
})
export class HolidayItem extends BaseDirective<Holiday> implements OnInit {
  public isSaving: boolean = false;
  public enterprises: OptionPaginatedResult;
  public readonly kinds: {value: HolidayKind, label: string}[] = [
    {value: 'holiday', label: HOLIDAY_KIND_LABELS.holiday},
    {value: 'bridge', label: HOLIDAY_KIND_LABELS.bridge},
  ];
  private enterpriseApi = new BaseService<Enterprise>(URLS.ENTERPRISE);

  constructor(private fb: FormBuilder) {
    super(confComponent);
    this.fbGroup = this.fb.group({
      date:       [null, [Validators.required]],
      name:       [null, [Validators.required, Validators.maxLength(150)]],
      kind:       ['holiday', [Validators.required]],
      enterprise: [null],
    })
  }

  public override ngOnInit(): void {
    super.ngOnInit();
    this.enterpriseApi.getHttp().subscribe((r: OptionPaginatedResult): void => {
      this.enterprises = r;
    });
  }

  public onSubmit(): void {
    if (this.fbGroup.invalid || this.isSaving) return;
    this.isSaving = true;
    const body = this.fbGroup.getRawValue();
    body.date = toApiDate(body.date);
    body.enterprise = body.enterprise || null;
    const isEdit = this.typeEvent === TYPE_EVENT.PATCH;
    const request$ = isEdit
      ? this.patchHttp(this.activateRoute.split('/').pop(), {}, body)
      : this.postHttp({}, body);

    request$.pipe(finalize(() => this.isSaving = false)).subscribe({
      next: (): void => {
        this.toastService.showToast(isEdit ? 'Atualizado com sucesso' : 'Salvo com sucesso', 'success');
        this.navigateTo(HOLIDAYS_LIST_ROUTE);
      },
      error: (err): void => this.toastService.showToast(apiErrorMessage(err, 'Erro ao salvar feriado'), 'error'),
    });
  }
}
