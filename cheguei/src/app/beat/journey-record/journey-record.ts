import { Component } from '@angular/core';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {URLS} from '../../../URLS';
import {JourneyRecord as JourneyRecordModel} from '../../../models/journey-record';

const confComponent: OPTIONS = {
  endpoint: URLS.JOURNEY_RECORD,
  getOnInit: true,
  params: {'expand': 'journey.employee.user'}
}

@Component({
  selector: 'app-journey-record',
  imports: [
    ...MATERIAL_MODULES,
  ],
  templateUrl: './journey-record.html',
  styleUrl: './journey-record.scss'
})
export class JourneyRecord extends BaseDirective<JourneyRecordModel>{
  public displayedColumns: string[] = ['journey', 'date', 'check_in', 'check_out', 'actions'];

  constructor() {
    super(confComponent);
  }

}
