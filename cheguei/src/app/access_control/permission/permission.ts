import {Component, Input, OnInit, signal} from '@angular/core';
import {MatCheckboxChange} from '@angular/material/checkbox';
import {MATERIAL_MODULES} from '../../../shared/imports/modules';
import {LoadError} from '../../../shared/components/load-error/load-error';
import {BaseService} from '../../../shared/baseService';
import {URLS} from '../../../URLS';
import {Group} from '../../../models/group';
import {apiErrorMessage} from '../../../shared/http/api-error';
import {ToastService} from '../../../services/toast.service';
import {inject} from '@angular/core';

type Verb = 'view' | 'add' | 'change' | 'delete';

interface PermissionArea {
  area: string;
  label: string;
  permissions: Partial<Record<Verb, number>>;
}

/** Matriz Área x Ver/Criar/Editar/Desativar com as permissões do grupo. */
@Component({
  selector: 'app-permission',
  imports: [
    ...MATERIAL_MODULES,
    LoadError,
  ],
  templateUrl: './permission.html',
  styleUrl: './permission.scss'
})
export class PermissionComponent implements OnInit {
  @Input() group: Group;

  public readonly areas = signal<PermissionArea[]>([]);
  public readonly loadError = signal<string | null>(null);
  public readonly columns: {verb: Verb; label: string}[] = [
    {verb: 'view', label: 'Ver'},
    {verb: 'add', label: 'Criar'},
    {verb: 'change', label: 'Editar'},
    {verb: 'delete', label: 'Desativar'},
  ];
  public readonly displayedColumns = ['area', ...this.columns.map(c => c.verb)];

  private readonly api = new BaseService<any>(URLS.PERMISSION);
  private readonly toast = inject(ToastService);
  private assigned = new Set<number>();

  public ngOnInit(): void {
    this.assigned = new Set((this.group?.permissions as number[] | undefined)?.map(Number) ?? []);
    this.api.getHttp({id: 'grouped'}).subscribe({
      next: r => this.areas.set(Array.isArray(r) ? r as PermissionArea[] : []),
      error: () => this.loadError.set('Não foi possível carregar as permissões.'),
    });
  }

  public isAssigned(id: number | undefined): boolean {
    return id !== undefined && this.assigned.has(id);
  }

  public toggle(id: number, event: MatCheckboxChange): void {
    const payload = {group_id: this.group.id, permission_id: id};
    this.api.postHttp(event.checked ? 'associate_group' : 'disassociate_group', payload).subscribe({
      next: () => event.checked ? this.assigned.add(id) : this.assigned.delete(id),
      error: err => {
        event.source.checked = !event.checked;
        this.toast.showToast(apiErrorMessage(err, 'Erro ao alterar permissão'), 'error');
      },
    });
  }
}
