import {Component, Inject} from '@angular/core';
import {CommonModule} from '@angular/common';
import {MATERIAL_MODULES} from '../../imports/modules';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  color?: 'primary' | 'accent' | 'warn' | 'error';
}

@Component({
  selector: 'app-confirm-dialog',
  imports: [
    CommonModule,
    ...MATERIAL_MODULES
  ],
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.scss'
})
export class ConfirmDialog {

  constructor(
    public dialogRef: MatDialogRef<ConfirmDialog>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {
    if (!this.data.confirmText) this.data.confirmText = 'Confirmar';
    if (!this.data.cancelText) this.data.cancelText = 'Cancelar';
    if (!this.data.color) this.data.color = 'primary';
  }

  /** Ações destrutivas (warn/error) destacam o botão de confirmação em vermelho. */
  public get isDestructive(): boolean {
    return this.data.color === 'warn' || this.data.color === 'error';
  }

  public onConfirm(): void {
    this.dialogRef.close(true);
  }

  public onCancel(): void {
    this.dialogRef.close(false);
  }
}
