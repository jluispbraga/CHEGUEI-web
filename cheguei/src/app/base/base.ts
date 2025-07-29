import {Component} from '@angular/core';
import {MODULES} from '../../shared/modules_menus';
import {RouterOutlet} from '@angular/router';
import {MATERIAL_MODULES} from '../../shared/imports/modules';
import {Menu} from '../../models/menu';
import {BaseDirective} from '../../base.directive';

@Component({
  selector: 'app-base',
  imports: [
    RouterOutlet,
    ...MATERIAL_MODULES,
  ],
  templateUrl: './base.html',
  styleUrl: './base.scss'
})
export class Base extends BaseDirective{

  protected readonly MODULES = MODULES;

  public isOpen: boolean = false;
  public menus_get: Menu[] = [];

  constructor() {
    super();
    this.loadMenus(this.MODULES[0]);
  }

  public getModuleName(module_menu: {}): string {
    return Object.keys(module_menu)[0]
  }

  public loadMenus(modules_menus: {}): void {
    this.menus_get = Object.values(modules_menus)[0] as Menu[];
  }

  public logOut(): void {
    this.storage.del('user');
    this.navigateTo('/login');
  }
}
