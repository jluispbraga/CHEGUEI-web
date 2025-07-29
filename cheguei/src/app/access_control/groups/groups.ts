import {Component} from '@angular/core';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {URLS} from '../../../URLS';
import {Group} from '../../../models/group';
import {JsonPipe} from '@angular/common';

const confComponent: OPTIONS = {
  getOnInit: true,
}

@Component({
  selector: 'app-groups',
  imports: [
    ...MATERIAL_MODULES,
    JsonPipe,
  ],
  templateUrl: './groups.html',
  styleUrl: './groups.scss'
})
export class Groups extends BaseDirective<Group> {

  override get Url(): string {
    return URLS.GROUP;
  }

  public displayedColumns: string[] = ['id', 'name', 'actions'];

  constructor() {
    super(confComponent);
  }
}
