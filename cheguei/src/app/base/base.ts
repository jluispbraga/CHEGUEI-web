import {Component, effect, signal, WritableSignal} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {MATERIAL_MODULES} from '../../shared/imports/modules';
import {Menu} from '../../models/menu';
import {BaseDirective} from '../../base.directive';
import {BaseService} from '../../shared/baseService';
import {URLS} from '../../URLS';
import {finalize} from 'rxjs';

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

  public menus: WritableSignal<Menu[]> = signal([])
  public isOpen: boolean = false;

  private readonly userApi: BaseService<void> = new BaseService<void>(URLS.USER);

  constructor() {
    super();
    this.getMenus();
  }

  public getModuleDisplayName(module: string): string {
    return this.moduleDisplayNames[module] || module;
  }

  public getMenus() {
    this.MODULES_MENUS.filter(modules_menus => {
      if (modules_menus.module === this.actualModule()) {
        this.menus.set(modules_menus.menus as Menu[])
      }
    })
  }

  private moduleToSlug(module: string): string {
    const slugMap: { [key: string]: string } = {
      'CONTROLE_ACESSO': 'controle-acesso',
      'CADASTROS': 'cadastros',
      'PONTO': 'ponto',
      'RELATORIOS': 'relatorios'
    };
    return slugMap[module] || module.toLowerCase().replace(/\s+/g, '-');
  }

  public setModule(module: string){
    this.actualModule.set(module);
    this.storage.set('actualModule', module);
    this.getMenus();
    const slug = this.moduleToSlug(module);
    this.navigateTo(`/module/${slug}`);
  }

  public setMenu(menu: string){
    this.actualMenu.set(menu);
    this.storage.set('actualMenu', menu);
  }

  public logOut(): void {
    this.userApi.postHttp('logout', {})
      .pipe(finalize(() => {
        this.storage.del('user');
        this.navigateTo('/login');
      }))
      .subscribe({error: () => {}});
  }

  public goTo(menu: Menu): void {
    this.setMenu(menu.name);
    this.navigateTo(menu.route);
  }

  public loadActualModule(): void {
    const actualModule = this.storage.get('actualModule');
    this.setModule(actualModule);
  }
}
