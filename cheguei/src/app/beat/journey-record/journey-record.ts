import { Component, inject, OnInit } from '@angular/core';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {LoadError} from '../../../shared/components/load-error/load-error';
import {ListToolbar} from '../../../shared/components/list-toolbar/list-toolbar';
import {BaseDirective, OPTIONS} from '../../../base.directive';
import {URLS} from '../../../URLS';
import {JourneyRecord as JourneyRecordModel} from '../../../models/journey-record';
import {MatDialog} from '@angular/material/dialog';
import {ConfirmDialog} from '../../../shared/components/confirm-dialog/confirm-dialog';
import {PunchMapDialog} from '../../../shared/components/punch-map/punch-map-dialog';
import {hasLocations} from '../../../models/punch-location';
import {BaseService} from '../../../shared/baseService';

const confComponent: OPTIONS = {
  endpoint: URLS.JOURNEY_RECORD,
  getOnInit: true,
  params: {'expand': 'employee.user,employee.enterprise'}
}

@Component({
  selector: 'app-journey-record',
  imports: [
    ...MATERIAL_MODULES,
    LoadError,
    ListToolbar,
  ],
  templateUrl: './journey-record.html',
  styleUrl: './journey-record.scss'
})
export class JourneyRecord extends BaseDirective<JourneyRecordModel> implements OnInit {
  public displayedColumns: string[] = ['employee', 'date', 'check_in', 'check_out', 'status', 'actions'];

  public readonly hasLocations = hasLocations;
  private dialog = inject(MatDialog);
  private service = new BaseService(URLS.JOURNEY_RECORD);

  constructor() {
    super(confComponent);
  }

  public openLocations(record: JourneyRecordModel): void {
    this.dialog.open(PunchMapDialog, {
      width: '640px',
      maxWidth: '95vw',
      data: {record, employeeName: record.employee?.user?.name},
    });
  }

  public onToggleActive(record: JourneyRecordModel): void {
    const action = record.is_active ? 'Desativar' : 'Reativar';
    const color = record.is_active ? 'warn' : 'primary';
    const pastTense = record.is_active ? 'desativado' : 'reativado';

    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '400px',
      data: {
        title: `${action} Registro`,
        message: `Deseja realmente ${action.toLowerCase()} este registro de ponto de ${record.employee?.user?.name} do dia ${record.date}?`,
        confirmText: action,
        cancelText: 'Cancelar',
        color: color
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && record.id) {
        this.service.patchHttp(record.id, {id: record.id}, {is_active: !record.is_active}).subscribe({
          next: () => {
            this.toastService.showToast(`Registro ${pastTense} com sucesso.`, 'success');
            this.reload();
          },
          error: () => this.toastService.showToast(`Erro ao ${action.toLowerCase()} registro.`, 'error')
        });
      }
    });
  }

}
