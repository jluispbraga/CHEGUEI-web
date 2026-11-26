import {Component, input, output} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';

/** Rodapé padrão dos formulários: Cancelar e Salvar sempre visíveis, com bloqueio durante o envio. */
@Component({
  selector: 'app-form-actions',
  imports: [MatButtonModule],
  templateUrl: './form-actions.html',
  styleUrl: './form-actions.scss'
})
export class FormActions {
  public readonly invalid = input<boolean>(false);
  public readonly saving = input<boolean>(false);

  public readonly cancel = output<void>();
  public readonly save = output<void>();
}
