import {Directive, Inject, inject, InjectionToken, OnInit, signal, viewChild, WritableSignal} from '@angular/core';
import {Router} from '@angular/router';
import {MatDialog} from '@angular/material/dialog';
import {ComponentType} from '@angular/cdk/overlay';
import {BASE_URL} from './enviroment';
import {HttpClient, HttpErrorResponse, HttpUserEvent} from '@angular/common/http';
import {catchError, Observable, tap, throwError} from 'rxjs';
import {ToastService} from './services/toast.service';
import {StorageService} from './services/storage.service';
import {Location} from '@angular/common';
import {User} from './models/usuario';
import {FormGroup} from '@angular/forms';
import {MatPaginator, PageEvent} from '@angular/material/paginator';
import {MODULES_MENUS} from './shared/modules_menus';
import {DEFAULT_MODULE_KEY, moduleByKey, MODULES, resolveModuleFromUrl} from './shared/modules';
import {apiErrorMessage} from './shared/http/api-error';

export enum TYPE_EVENT {
  POST = '1',
  PATCH = '2',
  GET = '3'
}

export interface OPTIONS {
  endpoint: string;
  getOnInit?: boolean;
  hasEditPage?: boolean;

  params?: object | string;
}

export const OPTIONS_TOKEN = new InjectionToken<OPTIONS>('BaseDirectiveOptions');


@Directive({
  selector: '[appBase]',
  providers: [{
    provide: OPTIONS_TOKEN,
    useValue: {
      getOnInit: false
    }
  }]
})
export abstract class BaseDirective<T = any> implements OnInit {

  protected readonly MODULES_MENUS = MODULES_MENUS;

  private readonly _url: string = '';

  get Url(): string {
    return this._url;
  }

  private initialConf: OPTIONS = {
    endpoint: '',
    getOnInit: false,
    params: {},
  }

  private baseDialog: MatDialog = inject(MatDialog)

  private http: HttpClient = inject(HttpClient)

  public typeEvent: string = TYPE_EVENT.GET;

  public data: any;

  public router: Router = inject(Router);

  public activateRoute: string = this.router.url;

  public toastService: ToastService = inject(ToastService);

  public storage: StorageService = inject(StorageService);

  public location: Location = inject(Location);

  public userJson = this.storage.get('user', null);

  public user: User = this.userJson ? JSON.parse(this.userJson) as User : null;

  public fbGroup: FormGroup = new FormGroup({})

  public actualModule: WritableSignal<string> = signal(
    resolveModuleFromUrl(this.router.url) || this.storage.get('actualModule') || DEFAULT_MODULE_KEY
  )
  public actualMenu: WritableSignal<string> = signal(this.storage.get('actualMenu'))

  /** Mensagem do último erro de carregamento da listagem (null quando carregou com sucesso). */
  public loadError = signal<string | null>(null);

  /** Sinal para controlar se deve mostrar registros inativos (apenas para admins) */
  public showInactive = signal<boolean>(false);

  /** Termo da busca global da listagem (vazio = sem busca). */
  public searchTerm = signal<string>('');

  /** Paginador da listagem, quando a tela possui um. */
  protected readonly paginator = viewChild(MatPaginator);

  /** Alterna o filtro de exibição de inativos e recarrega os dados a partir da primeira página */
  public toggleShowInactive(): void {
    this.showInactive.set(!this.showInactive());
    const paginator = this.paginator();
    if (paginator) paginator.pageIndex = 0;
    this.ngOnInit();
  }

  /** Aplica a busca global e recarrega a listagem a partir da primeira página */
  public applySearch(term: string): void {
    this.searchTerm.set(term);
    const paginator = this.paginator();
    if (!paginator) {
      this.loadData(this.buildListFilters());
      return;
    }
    paginator.pageIndex = 0;
    this.pageChanged({pageIndex: 0, pageSize: paginator.pageSize, length: paginator.length});
  }

  /** Parâmetro `search` da busca global, quando há termo digitado. */
  protected searchFilter(): object {
    return this.searchTerm() ? {'search': this.searchTerm()} : {};
  }

  /** Verifica se o usuário logado é administrador */
  public get isAdmin(): boolean {
    return this.user?.is_superuser || this.user?.is_staff || false;
  }

  public moduleDisplayNames: { [key: string]: string } =
    Object.fromEntries(MODULES.map(m => [m.key, m.displayName]));

  public moduleDescriptions: { [key: string]: string } =
    Object.fromEntries(MODULES.map(m => [m.key, m.description]));

  /** slug da URL → chave do módulo */
  public moduleSlugMap: { [key: string]: string } =
    Object.fromEntries(MODULES.map(m => [m.slug, m.key]));

  public get dataSource(): T[] {
    return this.data?.['results'] as T[];
  }

  /** true na tela de criação (rota .../new); false na edição. */
  public get isNew(): boolean {
    return this.typeEvent === TYPE_EVENT.POST;
  }

  public get v(): T {
    return this.fbGroup.value;
  }

  private get fullUrl(): string {
    return BASE_URL + this.Url;
  }

  private baseDialogConf = {
    width: '540px',
    height: '530px',
  }

  protected constructor(
    @Inject(OPTIONS_TOKEN) protected conf: OPTIONS = this.initialConf) {
    this._url = conf.endpoint;
    this.checkEventType();
  }

  private checkEventType(): void {
    if (this.activateRoute.includes('new')) {
      this.typeEvent = TYPE_EVENT.POST
    } else if (!this.activateRoute.includes('new') && this.conf.hasEditPage) {
      this.typeEvent = TYPE_EVENT.PATCH
    }
  }

  /**
   * Filtros enviados em toda carga da listagem (inicial e paginação).
   * Sem o toggle, lista só ativos; com o toggle, lista ativos e inativos (sem filtro).
   */
  protected buildListFilters(): object {
    return {
      ...(this.showInactive() ? {} : {'is_active': true}),
      ...this.searchFilter(),
      ...(this.conf.params as object)
    };
  }

  public pageChanged({pageIndex, pageSize}: PageEvent) {
    const params = {
      'offset': pageIndex * pageSize,
      'limit': pageSize,
      ...this.buildListFilters()
    }
    this.loadData(params)
  }

  /** Recarrega a listagem na página e tamanho atuais do paginador (após ações como desativar/reativar). */
  public reload(): void {
    const paginator = this.paginator();
    if (!paginator) {
      this.ngOnInit();
      return;
    }
    this.pageChanged({pageIndex: paginator.pageIndex, pageSize: paginator.pageSize, length: paginator.length});
  }

  public navigateTo(route: string): void {
    this.router.navigate([route]).then();
  }

  public goBack(): void {
    if (this.canGoBack()) {
      this.location.back();
    } else {
      // Se não houver histórico, redirecionar para home
      const slug = (moduleByKey(this.actualModule()) ?? moduleByKey(DEFAULT_MODULE_KEY)).slug;
      this.navigateTo(`/module/${slug}`);
    }
  }

  public canGoBack(): boolean {
    // Verifica se há histórico no navegador
    return window.history.length > 1 && this.activateRoute !== '/home';
  }

  public ngOnInit(): void {
    const params = this.buildListFilters();
    if (this.conf.getOnInit) this.loadData(params);
    if (this.typeEvent == TYPE_EVENT.PATCH && this.conf.hasEditPage) this.updateFG()
  }

  public updateFG(): void {
    const id: string = this.activateRoute.split('/').pop()
    this.getHttp({id}).subscribe({
      next: r => {
        this.data = r
        this.fbGroup.patchValue(r)
      },
      error: err => this.toastService.showToast(apiErrorMessage(err, 'Não foi possível carregar o registro.'), 'error')
    });
  }

  /** Carrega a listagem distinguindo falha de carregamento (loadError) de lista vazia. */
  protected loadData(params: {}): void {
    this.getHttp(params).subscribe({
      next: r => {
        this.data = r;
        this.loadError.set(null);
      },
      error: err => {
        this.data = undefined;
        const message = apiErrorMessage(err, 'Não foi possível carregar os dados.');
        this.loadError.set(message);
        this.toastService.showToast(message, 'error');
      }
    });
  }

  public openDialog(dialog: ComponentType<any>, conf: {} = this.baseDialogConf) {
    const dialogConfig = {...this.baseDialogConf, ...conf};
    this.baseDialog.open(dialog, dialogConfig);
  }

  private serializerParams(params: any): string {
    if (!params || typeof params === 'string') {
      return params;
    }

    const pathSegments: string[] = [];
    const queryParams: string[] = [];

    const sortedEntries = Object.entries(params).sort(([k1], [k2]) => {
      if (k1 === 'id') return -1;
      if (k2 === 'id') return 1;
      return 0;
    });

    for (const [key, value] of sortedEntries) {
      if (key === 'id') {
        pathSegments.push(`${value}`);
      } else {
        queryParams.push(`${encodeURIComponent(key)}=${encodeURIComponent(value as any)}`);
      }
    }

    let result = pathSegments.join('/');
    if (queryParams.length > 0) {
      result += '?' + queryParams.join('&');
    }

    return result;
  }


  public getHttp(params: {} = this.conf.params, responseType: {} = {responseType: 'json'}): Observable<any> {
    let getUrl: string = `${this.fullUrl}/`;
    if (params) {
      const serialized: string = this.serializerParams(params);
      getUrl += serialized;
      if (!getUrl.includes('?') && !getUrl.endsWith('/')) {
        getUrl += '/';
      }
    }
    return this.http.get<T>(getUrl, responseType)
      .pipe(
        tap(response => response as HttpUserEvent<T[]>)
      );
  }

  public postHttp(params: {} = this.conf.params, body: {}, responseType: {} = {responseType: 'json'}) {
    let postUrl: string = `${this.fullUrl}/`;
    if (params) {
      const serialized: string = this.serializerParams(params);
      postUrl += serialized;
      if (!postUrl.includes('?') && !postUrl.endsWith('/')) {
        postUrl += '/';
      }
    }
    return this.http.post<T>(postUrl, body, responseType);
  }

  public patchHttp(id: string | number, params: any = this.conf.params, body: {}, responseType: {} = {responseType: 'json'}) {
    let patchUrl: string = `${this.fullUrl}/`;
    
    // Garante que o ID esteja nos parâmetros para o serializerParams incluí-lo na URL
    const finalParams = (typeof params === 'object') ? { ...params, id } : { id };
    
    if (finalParams) {
      const serialized: string = this.serializerParams(finalParams);
      patchUrl += serialized;
      if (!patchUrl.includes('?') && !patchUrl.endsWith('/')) {
        patchUrl += '/';
      }
    }
    return this.http.patch<T>(patchUrl, body, responseType)
      .pipe(
        tap(response => response as HttpUserEvent<T>),
        catchError(
          (error: HttpErrorResponse): Observable<any> => {
            return throwError(() => error);
          },
        )
      );
  }

  public deleteHttp(id: string | number, params: any = this.conf.params) {
    let deleteUrl: string = `${this.fullUrl}/`;
    
    // Garante que o ID esteja nos parâmetros
    const finalParams = (typeof params === 'object') ? { ...params, id } : { id };

    if (finalParams) {
      const serialized: string = this.serializerParams(finalParams);
      deleteUrl += serialized;
      if (!deleteUrl.includes('?') && !deleteUrl.endsWith('/')) {
        deleteUrl += '/';
      }
    }
    return this.http.delete<T>(deleteUrl)
      .pipe(
        tap(response => response as HttpUserEvent<T>),
        catchError(
          (error: HttpErrorResponse): Observable<any> => {
            return throwError(() => error);
          },
        )
      );
  }

  public postOrPatch(
    params: {} = this.conf.params, body: {},
    id: string | number = this.activateRoute.split('/').pop() ?? null): void {
    if (this.typeEvent == TYPE_EVENT.PATCH) {
      this.patchHttp(id, params, body).subscribe({
        next: (): void => this.toastService.showToast('Atualizado com sucesso', 'success'),
        error: (r): void => this.toastService.showToast(apiErrorMessage(r, 'Erro ao atualizar'), 'error')
      })
    } else {
      this.postHttp(params, body).subscribe({
        next: (): void => this.toastService.showToast('Salvo com sucesso', 'success'),
        error: (r): void => this.toastService.showToast(apiErrorMessage(r, 'Erro ao salvar'), 'error')
      })
    }
  }

}
