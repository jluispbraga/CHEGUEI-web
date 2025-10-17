import {Component} from '@angular/core';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {Enterprise} from '../../../models/enterprise';
import {URLS} from '../../../URLS';
import {JsonPipe} from '@angular/common';

const confComponent: OPTIONS = {
  endpoint: URLS.EMPLOYEE,
  getOnInit: true,
  params: {'expand': 'user,enterprise'}
}

@Component({
  selector: 'app-employees',
  imports: [
    ...MATERIAL_MODULES,
  ],
  templateUrl: './employees.html',
  styleUrl: './employees.scss'
})
export class Employees extends BaseDirective<Enterprise>{
  public displayedColumns: string[] = ['id', 'employee', 'enterprise','actions'];

  constructor() {
    super(confComponent);
  }

}
