import {inject, Injectable} from '@angular/core';
import {MatSnackBar} from '@angular/material/snack-bar';

type ToastType = 'success' | 'error' | 'warning' | 'default';

const DURATION_MS: Record<ToastType, number> = {
  success: 3000,
  error: 6000,
  warning: 5000,
  default: 3000,
};

/** Mensagens rápidas ao usuário via MatSnackBar (cores com contraste AA em styles.scss: .toast-*). */
@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private readonly snackBar = inject(MatSnackBar);

  public showToast(message: string, type: string = 'default'): void {
    const toastType: ToastType = type in DURATION_MS ? type as ToastType : 'default';
    this.snackBar.open(message, 'Fechar', {
      duration: DURATION_MS[toastType],
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['toast', `toast-${toastType}`],
      politeness: toastType === 'error' ? 'assertive' : 'polite',
    });
  }
}
