import {Component, inject} from '@angular/core';
import {MATERIAL_MODULES} from '../../shared/imports/modules';
import {BaseDirective, OPTIONS} from '../../base.directive';
import {User} from '../../models/usuario';
import {URLS} from '../../URLS';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {AuthService, LoginResponse} from '../../services/auth.service';

const confComponent: OPTIONS = {
  endpoint: URLS.USER,
}

@Component({
  selector: 'app-login',
  imports: [
    ...MATERIAL_MODULES,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login extends BaseDirective<User>{
  public loginForm: FormGroup;
  public isLoading: boolean = false;
  public loginError: string | null = null;

  private readonly auth = inject(AuthService);

  constructor(private fb: FormBuilder) {
    super(confComponent);
    this.loginForm = this.fb.group({
      username: [null, [Validators.required]],
      password: [null, Validators.required],
    });
  }

  public onSubmit(): void{
    if (this.loginForm.invalid || this.isLoading) return;
    this.loginError = null;
    this.isLoading = true;
    const body = this.loginForm.getRawValue();
    this.postHttp('login', body).pipe()
      .subscribe({
        next: (response: User): void => {
          this.isLoading = false;
          if (response) {
            this.auth.startSession(response as LoginResponse);
            this.navigateTo('/home');
          } else {
            this.loginError = 'Usuário ou senha inválidos. Tente novamente.';
            this.loginForm.get('password').reset();
          }
        },
        error: (): void => {
          this.isLoading = false;
          this.loginError = 'Usuário ou senha inválidos. Tente novamente.';
          this.loginForm.get('password').reset();
        }
      });
  }
}
