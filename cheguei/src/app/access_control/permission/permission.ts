import {Component, Input, OnInit, signal} from '@angular/core';
import {forkJoin} from 'rxjs';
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
  private readonly assigned = signal<Set<number>>(new Set());

  public ngOnInit(): void {
    this.assigned.set(new Set((this.group?.permissions as number[] | undefined)?.map(Number) ?? []));
    this.api.getHttp({id: 'grouped'}).subscribe({
      next: r => this.areas.set(Array.isArray(r) ? r as PermissionArea[] : []),
      error: () => this.loadError.set('Não foi possível carregar as permissões.'),
    });
  }

  public isAssigned(id: number | undefined): boolean {
    return id !== undefined && this.assigned().has(id);
  }

  private idsOf(verb: Verb): number[] {
    return this.areas().map(a => a.permissions[verb]).filter((id): id is number => id !== undefined);
  }

  /** Estado do checkbox do título da coluna: todas, algumas ou nenhuma permissão da coluna. */
  public columnState(verb: Verb): 'all' | 'some' | 'none' {
    const ids = this.idsOf(verb);
    const marked = ids.filter(id => this.assigned().has(id)).length;
    return marked === 0 ? 'none' : marked === ids.length ? 'all' : 'some';
  }

  private setAssigned(id: number, on: boolean): void {
    const next = new Set(this.assigned());
    if (on) next.add(id); else next.delete(id);
    this.assigned.set(next);
  }

  /** Marca ou desmarca a coluna inteira (ex.: todas as permissões de "Ver"). */
  public toggleColumn(verb: Verb, checked: boolean): void {
    const pending = this.idsOf(verb).filter(id => this.assigned().has(id) !== checked);
    if (!pending.length) return;
    const endpoint = checked ? 'associate_group' : 'disassociate_group';
    forkJoin(pending.map(id => this.api.postHttp(endpoint, {group_id: this.group.id, permission_id: id}))).subscribe({
      next: () => pending.forEach(id => this.setAssigned(id, checked)),
      error: err => {
        this.toast.showToast(apiErrorMessage(err, 'Erro ao alterar permissões'), 'error');
        this.ngOnInit();
      },
    });
  }

  public toggle(id: number, event: MatCheckboxChange): void {
    const payload = {group_id: this.group.id, permission_id: id};
    this.api.postHttp(event.checked ? 'associate_group' : 'disassociate_group', payload).subscribe({
      next: () => this.setAssigned(id, event.checked),
      error: err => {
        event.source.checked = !event.checked;
        this.toast.showToast(apiErrorMessage(err, 'Erro ao alterar permissão'), 'error');
      },
    });
  }
}
