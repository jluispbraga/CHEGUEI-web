import {Component, OnInit} from '@angular/core';
import {MATERIAL_MODULES} from '../../shared/imports/modules';
import {BaseDirective} from '../../base.directive';
import {ActivatedRoute} from '@angular/router';
import {MODULES_MENUS} from '../../shared/modules_menus';
import {Menu} from '../../models/menu';

@Component({
  selector: 'app-module-home',
  imports: [
    ...MATERIAL_MODULES,
  ],
  templateUrl: './module-home.html',
  styleUrl: './module-home.scss'
})
export class ModuleHome extends BaseDirective implements OnInit {
  public moduleName: string = '';
  public moduleDisplayName: string = '';
  public moduleMenus: Menu[] = [];
  public moduleDescription: string = '';

  constructor(private route: ActivatedRoute) {
    super();
  }

  public override ngOnInit(): void {
    super.ngOnInit();
    this.route.params.subscribe(params => {
      const moduleSlug = params['module'];
      this.loadModule(moduleSlug);
    });
  }

  private loadModule(moduleSlug: string): void {
    const moduleName = this.moduleSlugMap[moduleSlug] || moduleSlug;
    this.moduleName = moduleName;
    this.moduleDisplayName = this.moduleDisplayNames[moduleName] || moduleName;
    const moduleData = MODULES_MENUS.find(m => m.module === moduleName);

    if (moduleData) {
      this.moduleMenus = moduleData.menus as Menu[];
      this.moduleDescription = this.moduleDescriptions[moduleName] || '';
    }
  }

  public goToMenu(menu: Menu): void {
    this.actualMenu.set(menu.name);
    this.navigateTo(menu.route);
  }
}
