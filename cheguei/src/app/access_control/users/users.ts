import {Component} from '@angular/core';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {URLS} from '../../../URLS';
import {User} from '../../../models/usuario';

const confComponent: OPTIONS = {
  endpoint: URLS.USER,
  getOnInit: true,
  params: {'is_staff': true}
}

@Component({
  selector: 'app-users',
  imports: [
    ...MATERIAL_MODULES,
  ],
  templateUrl: './users.html',
  styleUrl: './users.scss'
})
export class Users extends BaseDirective<User> {
  public displayedColumns: string[] = ['id', 'name', 'actions'];

  constructor() {
    super(confComponent);
  }

}
