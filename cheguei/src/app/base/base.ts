import {Component, signal, WritableSignal} from '@angular/core';
import {MODULES_MENUS} from '../../shared/modules_menus';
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

  protected readonly MODULES_MENUS = MODULES_MENUS;

  public actualModule: WritableSignal<string> = signal(this.storage.get('actualModule') || 'CONTROLE_ACESSO')
  public actualMenu: WritableSignal<string> = signal(this.storage.get('actualMenu'))
  public menus: WritableSignal<Menu[]> = signal([])
  public isOpen: boolean = false;

  constructor() {
    super();
    this.getMenus()
  }

  public getMenus() {
    this.MODULES_MENUS.filter(modules_menus => {
      if (modules_menus.module === this.actualModule()) {
        this.menus.set(modules_menus.menus as Menu[])
      }
    })
  }

  public setModule(module: string){
    this.actualModule.set(module);
    this.storage.set('actualModule', module);
    this.getMenus();
  }

  public setMenu(menu: string){
    this.actualMenu.set(menu);
    this.storage.set('actualMenu', menu);
  }

  public logOut(): void {
    this.storage.del('user');
    this.navigateTo('/login');
  }

  public goTo(menu: Menu): void {
    this.setMenu(menu.name);
    this.navigateTo(menu.route);
  }
}
