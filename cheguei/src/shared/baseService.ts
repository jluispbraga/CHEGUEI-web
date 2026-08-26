import {catchError, from, Observable, of, tap, throwError} from 'rxjs';
import {HttpClient, HttpErrorResponse, HttpUserEvent} from '@angular/common/http';
import {TYPE_EVENT} from '../base.directive';
import {ToastService} from '../services/toast.service';
import {inject} from '@angular/core';
import {BASE_URL} from '../enviroment';
import {Router} from '@angular/router';

export class BaseService<T> {
  private toastService: ToastService = inject(ToastService);
  private readonly _url: string = '';
  private readonly serviceParams = {};
  private http: HttpClient = inject(HttpClient)

  private get fullUrl(): string {
    return BASE_URL + this.Url;
  }

  public router: Router = inject(Router);

  public typeEvent: string = TYPE_EVENT.GET;

  get activateRoute(): string {
    return this.router.url;
  }

  get Url(): string {
    return this._url;
  }

  constructor(path?: string, serviceParams = {}) {
    this._url = path;
    this.serviceParams = serviceParams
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

  public getHttp(params: {} = this.serviceParams, responseType: {} = {responseType: 'json'}) {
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
        tap(response => response as HttpUserEvent<T[]>),
        catchError(ex => from([]))
      );
  }

  public postHttp(params: {} = this.serviceParams, body: {}, responseType: {} = {responseType: 'json'}) {
    let postUrl: string = `${this.fullUrl}/`;
    if (params) {
      const serialized: string = this.serializerParams(params);
      postUrl += serialized;
      if (!postUrl.includes('?') && !postUrl.endsWith('/')) {
        postUrl += '/';
      }
    }
    return this.http.post<T>(postUrl, body, responseType)
      .pipe(
        catchError(err => {
          return of(null as T);
        })
      );
  }

  public patchHttp(id: string | number, params: any = this.serviceParams, body: {}, responseType: {} = {responseType: 'json'}) {
    let patchUrl: string = `${this.fullUrl}/`;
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

  public deleteHttp(id: string | number, params: any = this.serviceParams) {
    let deleteUrl: string = `${this.fullUrl}/`;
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
    params: {} = this.serviceParams, body: {},
    id: string | number = this.activateRoute.split('?')[0].split('/').filter(Boolean).pop() ?? null): void {
    if (this.typeEvent == TYPE_EVENT.PATCH) {
      this.patchHttp(id, params, body).subscribe({
        next: (): void => this.toastService.showToast('Atualizado com sucesso', 'success'),
        error: (r): void => this.toastService.showToast(r, 'error')
      })
    } else {
      this.postHttp(params, body).subscribe({
        next: (): void => this.toastService.showToast('Salvo com sucesso', 'success'),
        error: (r): void => this.toastService.showToast(r, 'error')
      })
    }
  }
}
