import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  private _storage: Storage = localStorage;

  constructor() { }

  get(key: string, defaultValue?: string): any {
    return this._storage.getItem(key) || defaultValue;
  }

  set(key: string, value: string): void {
    this._storage.setItem(key, value);
  }
  del(key: string): void {
    this._storage.removeItem(key);
  }

}
