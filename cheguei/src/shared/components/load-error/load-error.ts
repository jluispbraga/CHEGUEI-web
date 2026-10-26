import {Component, input} from '@angular/core';
import {MatIcon} from '@angular/material/icon';

/** Estado de erro de carregamento de uma listagem (diferente do estado "sem registros"). */
@Component({
  selector: 'app-load-error',
  imports: [MatIcon],
  templateUrl: './load-error.html',
  styleUrl: './load-error.scss'
})
export class LoadError {
  public readonly message = input<string | null>(null);
}
