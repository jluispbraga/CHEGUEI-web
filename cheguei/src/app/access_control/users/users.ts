import {Component} from '@angular/core';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {URLS} from '../../../URLS';

const confComponent: OPTIONS = {
  getOnInit: true,
}

@Component({
  selector: 'app-users',
  imports: [
    ...MATERIAL_MODULES,
  ],
  templateUrl: './users.html',
  styleUrl: './users.scss'
})
export class Users extends BaseDirective<Users> {

  override get Url(): string {
    return URLS.USER;
  }

  public displayedColumns: string[] = ['id', 'name', 'actions'];

  constructor() {
    super(confComponent);
  }

}
