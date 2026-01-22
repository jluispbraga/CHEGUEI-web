import {Component} from '@angular/core';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {URLS} from '../../../URLS';

const confComponent: OPTIONS = {
  endpoint: URLS.JOURNEY,
  getOnInit: true,
  params: {'expand': 'employee.user'}
}

@Component({
  selector: 'app-journey',
  imports: [
    ...MATERIAL_MODULES,
  ],
  templateUrl: './journey.html',
  styleUrl: './journey.scss'
})
export class Journey extends BaseDirective {
  public displayedColumns: string[] = ['id', 'employee', 'scale', 'start_time', 'end_time', 'actions'];

  constructor() {
    super(confComponent);
  }

}
