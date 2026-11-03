import {Component, Inject} from '@angular/core';
import {DatePipe} from '@angular/common';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {MATERIAL_MODULES} from '../../imports/modules';
import {PunchMap} from './punch-map';
import {LocatedRecord} from '../../../models/punch-location';

export interface PunchMapDialogData {
  record: LocatedRecord;
  employeeName?: string;
}

/** Diálogo com o mapa das marcações de um registro de jornada (Espelho de Ponto e Registro). */
@Component({
  selector: 'app-punch-map-dialog',
  imports: [...MATERIAL_MODULES, DatePipe, PunchMap],
  template: `
    <h2 mat-dialog-title class="title">
      <mat-icon>location_on</mat-icon>
      Onde o ponto foi batido
    </h2>
    <mat-dialog-content>
      <p class="subtitle">
        @if (data.employeeName) { <strong>{{ data.employeeName }}</strong> · }
        {{ data.record.date | date:'dd/MM/yyyy' }}
      </p>
      <app-punch-map [record]="data.record"></app-punch-map>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" (click)="dialogRef.close()">Fechar</button>
    </mat-dialog-actions>
  `,
  styles: `
    .title { display: flex; align-items: center; gap: 8px; color: var(--color-primary); }
    .subtitle { margin: 0 0 12px; color: var(--color-text-secondary); }
  `
})
export class PunchMapDialog {
  constructor(
    public dialogRef: MatDialogRef<PunchMapDialog>,
    @Inject(MAT_DIALOG_DATA) public data: PunchMapDialogData,
  ) {}
}
