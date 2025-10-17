import {Component} from '@angular/core';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {URLS} from '../../../URLS';
import {Enterprise} from '../../../models/enterprise';

const confComponent: OPTIONS = {
  endpoint:  URLS.ENTERPRISE,
  getOnInit: true,
}

@Component({
  selector: 'app-enterprises',
  imports: [
    ...MATERIAL_MODULES,

  ],
  templateUrl: './enterprises.html',
  styleUrl: './enterprises.scss'
})
export class Enterprises extends BaseDirective<Enterprise>{
  public displayedColumns: string[] = ['id', 'name', 'actions'];

  constructor() {
    super(confComponent);
  }

}
