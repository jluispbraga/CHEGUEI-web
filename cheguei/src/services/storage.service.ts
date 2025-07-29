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

  set(key: string, value: string) {
    this._storage.setItem(key, value);
  }
  del(key: string) {
    this._storage.removeItem(key);
  }

}
