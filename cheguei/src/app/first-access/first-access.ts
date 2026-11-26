import {Component, inject, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {HttpClient} from '@angular/common/http';
import {BASE_URL} from '../../enviroment';
import {URLS} from '../../URLS';
import {apiErrorMessage} from '../../shared/http/api-error';

/** Primeiro acesso: o usuário define a própria senha com o token recebido por e-mail. */
@Component({
  selector: 'app-first-access',
  imports: [ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule],
  templateUrl: './first-access.html',
  styleUrl: './first-access.scss'
})
export class FirstAccess {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly token = inject(ActivatedRoute).snapshot.queryParamMap.get('token') ?? '';

  public readonly saving = signal(false);
  public readonly error = signal<string | null>(this.token ? null : 'Link inválido. Peça um novo ao administrador.');
  public readonly done = signal(false);

  public readonly form = inject(FormBuilder).group({
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirm: ['', [Validators.required]],
  });

  public get mismatch(): boolean {
    const {password, confirm} = this.form.getRawValue();
    return !!confirm && password !== confirm;
  }

  public submit(): void {
    if (this.form.invalid || this.mismatch || this.saving() || !this.token) return;
    this.saving.set(true);
    this.error.set(null);
    this.http.post(`${BASE_URL}${URLS.USER}/first_access/`, {
      token: this.token,
      password: this.form.getRawValue().password,
    }).subscribe({
      next: () => {
        this.saving.set(false);
        this.done.set(true);
        setTimeout(() => this.router.navigate(['/login']), 2500);
      },
      error: err => {
        this.saving.set(false);
        this.error.set(apiErrorMessage(err, 'Link inválido ou expirado.'));
      },
    });
  }
}
