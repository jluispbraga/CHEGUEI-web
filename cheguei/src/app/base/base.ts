import {Component, inject, signal, WritableSignal} from '@angular/core';
import {BreakpointObserver} from '@angular/cdk/layout';
import {takeUntilDestroyed, toSignal} from '@angular/core/rxjs-interop';
import {filter, finalize, map} from 'rxjs';
import {NavigationEnd, RouterOutlet} from '@angular/router';
import {MATERIAL_MODULES} from '../../shared/imports/modules';
import {Menu} from '../../models/menu';
import {BaseDirective} from '../../base.directive';
import {moduleByKey, resolveModuleFromUrl} from '../../shared/modules';
import {BaseService} from '../../shared/baseService';
import {User} from '../../models/usuario';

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
  public userApi: BaseService<User>;

  /** Telas pequenas (≤ 768px) usam toolbar compacta + gaveta lateral. */
  public readonly isHandset = toSignal(
    inject(BreakpointObserver).observe('(max-width: 768px)').pipe(map(state => state.matches)),
    {initialValue: false}
  );
  public isNavOpen: boolean = false;

  constructor() {
    super();
    this.getMenus();
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => this.syncModuleWithUrl());
  }

  /** O módulo ativo do menu é derivado da URL (acesso direto, F5 e links compartilhados). */
  private syncModuleWithUrl(): void {
    const module = resolveModuleFromUrl(this.router.url);
    if (!module || module === this.actualModule()) return;
    this.actualModule.set(module);
    this.storage.set('actualModule', module);
    this.getMenus();
  }

  /** Item do menu lateral ativo: a rota atual começa com a rota do item. */
  public isActive(route: string): boolean {
    const url = this.router.url.split('?')[0];
    return url === route || url.startsWith(`${route}/`);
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
    return moduleByKey(module)?.slug || module.toLowerCase().replace(/\s+/g, '-');
  }

  public setModule(module: string){
    this.applyModule(module);
    const slug = this.moduleToSlug(module);
    this.navigateTo(`/module/${slug}`);
  }

  private applyModule(module: string): void {
    this.actualModule.set(module);
    this.storage.set('actualModule', module);
    this.getMenus();
  }

  /** Navegação pela gaveta mobile: ativa o módulo do menu escolhido e fecha a gaveta. */
  public goToFromNav(module: string, menu: Menu): void {
    this.isNavOpen = false;
    this.applyModule(module);
    this.goTo(menu);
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
