import {TestBed} from '@angular/core/testing';
import {provideRouter, Router} from '@angular/router';
import {provideHttpClient} from '@angular/common/http';
import {routes} from './app.routes';
import {AuthService} from '../services/auth.service';

describe('app routes', () => {
  it('a rota coringa (**) é a última da lista e redireciona para home', () => {
    const wildcard = routes[routes.length - 1];
    expect(wildcard.path).toBe('**');
    expect(wildcard.redirectTo).toBe('home');
  });

  const navigateToUnknownUrl = async (authenticated: boolean): Promise<string> => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        {provide: AuthService, useValue: {isAuthenticated: () => authenticated, token: authenticated ? 'token' : null}},
      ],
    });
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/rota-que-nao-existe');
    return router.url;
  };

  it('URL inexistente é redirecionada para /home quando há sessão', async () => {
    expect(await navigateToUnknownUrl(true)).toBe('/home');
  });

  it('URL inexistente sem sessão termina no /login (authGuard)', async () => {
    expect(await navigateToUnknownUrl(false)).toBe('/login');
  });
});
