import {Component, OnInit} from '@angular/core';
import {MATERIAL_MODULES} from '../../../../shared/imports/modules';
import {BaseDirective, OPTIONS} from '../../../../base.directive';
import {JourneyRecord} from '../../../../models/journey-record';
import {FormBuilder, Validators} from '@angular/forms';
import {URLS} from '../../../../URLS';
import {BaseService} from '../../../../shared/baseService';
import {OptionPaginatedResult} from '../../../../shared/components/autocomplete/autocomplete';
import {Journey} from '../../../../models/journey';
import {SHARED_COMPONENTS} from '../../../../shared/imports/components';

const confComponent: OPTIONS = {
  endpoint: URLS.JOURNEY_RECORD,
  hasEditPage: true,
}

@Component({
  selector: 'app-journey-record-item',
  imports: [
    ...MATERIAL_MODULES,
    ...SHARED_COMPONENTS
  ],
  templateUrl: './journey-record-item.html',
  styleUrl: './journey-record-item.scss'
})
export class JourneyRecordItem extends BaseDirective<JourneyRecord> implements OnInit {
  public journeyApi: BaseService<Journey>;
  public journeys: OptionPaginatedResult;

  constructor(private fb: FormBuilder) {
    super(confComponent);
    const journeyParams = {'expand': 'employee.user'}
    this.journeyApi = new BaseService<Journey>(URLS.JOURNEY, journeyParams)
    this.fbGroup = this.fb.group({
      journey: [null, [Validators.required]],
      date: [null, [Validators.required]],
      check_in: [null, [Validators.required]],
      check_out: [null, [Validators.required]],
    })
  }

  public override ngOnInit(): void {
    super.ngOnInit();
    this.getJourney();
  }

  public override updateFG(): void {
    const id: string = this.activateRoute.split('/').pop()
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
    this.postOrPatch(params, body)
  }

}
