import {Component, OnInit} from '@angular/core';
import {BaseDirective} from '../../base.directive';
import {MATERIAL_MODULES} from '../../shared/imports/modules';

@Component({
  selector: 'app-home',
  imports: [
    ...MATERIAL_MODULES
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home extends BaseDirective implements OnInit {
  public override moduleSlugMap: { [key: string]: string } = {
    'CONTROLE_ACESSO': 'controle-acesso',
    'CADASTROS': 'cadastros',
    'PONTO': 'ponto',
    'RELATORIOS': 'relatorios'
  };

  constructor() {
    super();
  }

  public override ngOnInit(): void {
    super.ngOnInit();
  }

  public getDescritpion(module: string): string {
    return this.moduleDescriptions[module]
  }

  public getDisplayName(module: string): string {
    return this.moduleDisplayNames[module]
  }

  public goToModule(module: string): void {
    const url = `/module/${this.moduleSlugMap[module]}`
    this.actualModule.set(module);
    this.storage.set('actualModule', module);
    this.navigateTo(url)
  }
}
