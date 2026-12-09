import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth.service';
import { HttpErrorResponse } from '@angular/common/http';
import { apiErrorMessage } from '../../../shared/utils/http';
import { FormAlert } from '../../../shared/components/form-alert/form-alert';

@Component({
  imports: [RouterLink, FormAlert],
  selector: 'app-login',
  styleUrl: '../auth.scss',
  templateUrl: './login.html',
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  login = signal('');
  password = signal('');
  submitted = signal(false);
  loading = signal(false);
  error = signal<string | null>(null);

  onLoginInput(event: Event): void {
    this.login.set((event.target as HTMLInputElement).value);
    this.clearErrors();
  }

  onPasswordInput(event: Event): void {
    this.password.set((event.target as HTMLInputElement).value);
    this.clearErrors();
  }

  isInvalid(name: 'login' | 'password'): boolean {
    if (!this.submitted()) return false;
    return name === 'login' ? this.login().trim().length === 0 : this.password().length === 0;
  }

  clearErrors(): void {
    this.error.set(null);
    this.submitted.set(false);
  }

  submit(event: Event): void {
    event.preventDefault();

    this.submitted.set(true);
    if (this.isInvalid('login') || this.isInvalid('password')) {
      this.error.set('Заполните все обязательные поля');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.auth.login({ login: this.login().trim(), password: this.password() }).subscribe({
      next: () => this.router.navigateByUrl('/projects'),
      error: (e: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(apiErrorMessage(e, 'Не удалось связаться с сервером'));
      },
    });
  }
}
