import {Component, input} from '@angular/core';

/** Título padronizado dos formulários: deixa claro se o usuário está criando ou editando. */
@Component({
  selector: 'app-form-header',
  templateUrl: './form-header.html',
  styleUrl: './form-header.scss'
})
export class FormHeader {
  public readonly isNew = input.required<boolean>();
  public readonly newTitle = input.required<string>();
  public readonly editTitle = input.required<string>();
}
