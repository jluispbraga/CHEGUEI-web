import {TestBed} from '@angular/core/testing';
import {provideRouter, Router} from '@angular/router';
import {provideHttpClient} from '@angular/common/http';
import {routes} from './app.routes';

describe('app routes', () => {
  it('a rota coringa (**) é a última da lista e redireciona para home', () => {
    const wildcard = routes[routes.length - 1];
    expect(wildcard.path).toBe('**');
    expect(wildcard.redirectTo).toBe('home');
  });

  it('URL inexistente é redirecionada para /home', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient()],
    });
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/rota-que-nao-existe');
    expect(router.url).toBe('/home');
  });
});
