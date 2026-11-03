import {Component, input, output} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {MatIconModule} from '@angular/material/icon';
import {debounceTime, distinctUntilChanged, map, Subject} from 'rxjs';

/** Tempo sem digitar antes de disparar a busca, para não chamar a API a cada tecla. */
const SEARCH_DEBOUNCE_MS = 400;

/** Busca global das listagens: emite o termo digitado (sem espaços nas pontas) quando o usuário para de digitar. */
@Component({
  selector: 'app-list-search',
  imports: [MatIconModule],
  templateUrl: './list-search.html',
  styleUrl: './list-search.scss'
})
export class ListSearch {
  public readonly placeholder = input<string>('Buscar');
  public readonly search = output<string>();

  private readonly terms = new Subject<string>();

  constructor() {
    this.terms.pipe(
      map(term => term.trim()),
      debounceTime(SEARCH_DEBOUNCE_MS),
      distinctUntilChanged(),
      takeUntilDestroyed(),
    ).subscribe(term => this.search.emit(term));
  }

  public onInput(event: Event): void {
    this.terms.next((event.target as HTMLInputElement).value);
  }
}
