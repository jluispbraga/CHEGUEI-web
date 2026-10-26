import {inject, Injectable} from '@angular/core';
import {StorageService} from './storage.service';
import {User} from '../models/usuario';

const USER_KEY = 'user';
const TOKEN_KEY = 'token';

export type LoginResponse = User & { token: string };

/** Responsável único pelo estado da sessão autenticada do painel. */
@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly storage = inject(StorageService);

  public get token(): string | null {
    return this.storage.get(TOKEN_KEY) ?? null;
  }

  public isAuthenticated(): boolean {
    return !!this.token;
  }

  public startSession({token, ...user}: LoginResponse): void {
    this.storage.set(TOKEN_KEY, token);
    this.storage.set(USER_KEY, JSON.stringify(user));
  }

  public clearSession(): void {
    this.storage.del(TOKEN_KEY);
    this.storage.del(USER_KEY);
  }
}
