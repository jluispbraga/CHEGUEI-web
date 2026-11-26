import {Component, input, output} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatSlideToggleModule} from '@angular/material/slide-toggle';
import {ListSearch} from '../list-search/list-search';

/** Barra padrão das listagens: busca, botão de criação e (para administradores) filtro de inativos. */
@Component({
  selector: 'app-list-toolbar',
  imports: [ListSearch, MatButtonModule, MatSlideToggleModule],
  templateUrl: './list-toolbar.html',
  styleUrl: './list-toolbar.scss'
})
export class ListToolbar {
  public readonly placeholder = input<string>('Buscar');
  public readonly createLabel = input.required<string>();
  public readonly showInactive = input<boolean>(false);
  public readonly canToggleInactive = input<boolean>(false);

  public readonly search = output<string>();
  public readonly create = output<void>();
  public readonly toggleInactive = output<void>();
}
