import {Component, OnInit} from '@angular/core';
import {MATERIAL_MODULES} from '../../../../shared/imports/modules';
import {BaseDirective, OPTIONS, TYPE_EVENT} from '../../../../base.directive';
import {signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {JourneyRecord} from '../../../../models/journey-record';
import {FormBuilder, Validators} from '@angular/forms';
import {URLS} from '../../../../URLS';
import {BaseService} from '../../../../shared/baseService';
import {OptionPaginatedResult} from '../../../../shared/components/autocomplete/autocomplete';
import {Journey} from '../../../../models/journey';
import {SHARED_COMPONENTS} from '../../../../shared/imports/components';
import {apiErrorMessage} from '../../../../shared/http/api-error';
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from '@angular/material/datepicker';
import {PT_BR_DATEPICKER_PROVIDERS, toApiDate} from '../../../../shared/i18n/pt-br-date-adapter';

const confComponent: OPTIONS = {
  endpoint: URLS.JOURNEY_RECORD,
  hasEditPage: true,
}

@Component({
  selector: 'app-journey-record-item',
  imports: [
    ...MATERIAL_MODULES,
    ...SHARED_COMPONENTS,
    DatePipe,
    MatDatepicker,
    MatDatepickerInput,
    MatDatepickerToggle,
  ],
  providers: PT_BR_DATEPICKER_PROVIDERS,
  templateUrl: './journey-record-item.html',
  styleUrl: './journey-record-item.scss'
})
export class JourneyRecordItem extends BaseDirective<JourneyRecord> implements OnInit {
  public journeyApi: BaseService<Journey>;
  public journeys: OptionPaginatedResult;
  public history = signal<any[]>([]);
  public today: string = new Date().toISOString().split('T')[0];

  constructor(private fb: FormBuilder) {
    super(confComponent);
    const journeyParams = {'expand': 'employee.user'}
    this.journeyApi = new BaseService<Journey>(URLS.JOURNEY, journeyParams)
    this.fbGroup = this.fb.group({
      journey:     [null, [Validators.required]],
      date:        [null, [Validators.required]],
      check_in:    [null, [Validators.required]],
      lunch_start: [null],
      lunch_end:   [null],
      check_out:   [null],
      justification: [null, [Validators.required, Validators.minLength(5)]],
    })
  }

  public override ngOnInit(): void {
    super.ngOnInit();
    this.getJourney();
  }

  public override updateFG(): void {
    const id: string = this.activateRoute.split('/').pop()
    new BaseService<any>(URLS.JOURNEY_RECORD).getHttp({id: `${id}/history`})
      .subscribe(h => this.history.set(Array.isArray(h) ? h : []));
    this.getHttp({id}).subscribe(r => {
      this.data = r
      // Formatar data para o input date
      if (r.date) {
        const date = new Date(r.date);
        const formattedDate = date.toISOString().split('T')[0];
        this.fbGroup.patchValue({ 
          ...r,
          date: formattedDate,
          journey: r.journey?.id || r.journey
        });
      } else {
        this.fbGroup.patchValue({ 
          ...r,
          journey: r.journey?.id || r.journey
        });
      }
    });
  }

  private getJourney(): void {
    this.journeyApi.getHttp()
      .subscribe((r: OptionPaginatedResult): void => {
        this.journeys = r;
      })
  }

  public onSubmit(): void {
    const params = {}
    const body = this.fbGroup.getRawValue()
    body.date = toApiDate(body.date)
    if (this.typeEvent === TYPE_EVENT.PATCH) {
      const id = this.activateRoute.split('/').pop();
      this.patchHttp(id, params, body).subscribe({
        next: () => {
          this.toastService.showToast('Registro atualizado com sucesso.', 'success');
          this.navigateTo('/beat/journey-record');
        },
        error: (err) => this.toastService.showToast(apiErrorMessage(err, 'Erro ao atualizar registro.'), 'error')
      });
    } else {
      this.postHttp(params, body).subscribe({
        next: () => {
          this.toastService.showToast('Registro salvo com sucesso.', 'success');
          this.navigateTo('/beat/journey-record');
        },
        error: (err) => this.toastService.showToast(apiErrorMessage(err, 'Erro ao salvar registro.'), 'error')
      });
    }
  }

}
