import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { AuthService } from '../../../core/auth.service';
import { FormAlert } from '../../../shared/components/form-alert/form-alert';
import { apiError, apiErrorMessage } from '../../../shared/utils/http';

@Component({
  imports: [RouterLink, FormAlert],
  selector: 'app-register',
  styleUrl: '../auth.scss',
  templateUrl: './register.html',
})
export class Register {
  private auth = inject(AuthService);
  private router = inject(Router);

  username = signal('');
  email = signal('');
  password = signal('');
  submitted = signal(false);
  loading = signal(false);
  error = signal<string | null>(null);
  fieldError = signal<string | null>(null);

  onUsernameInput(event: Event): void {
    this.username.set((event.target as HTMLInputElement).value);
    this.clearErrors();
  }

  onEmailInput(event: Event): void {
    this.email.set((event.target as HTMLInputElement).value);
    this.clearErrors();
  }

  onPasswordInput(event: Event): void {
    this.password.set((event.target as HTMLInputElement).value);
    this.clearErrors();
  }

  isInvalid(name: 'username' | 'email' | 'password'): boolean {
    const value = this[name]();
    const empty =
      this.submitted() && (name === 'password' ? value.length === 0 : value.trim().length === 0);
    return empty || this.fieldError() === name;
  }

  clearErrors(): void {
    this.error.set(null);
    this.fieldError.set(null);
    this.submitted.set(false);
  }

  submit(event: Event): void {
    event.preventDefault();

    this.submitted.set(true);
    this.fieldError.set(null);
    if (!this.username().trim() || !this.email().trim() || !this.password()) {
      this.error.set('Заполните все обязательные поля');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const data = {
      username: this.username().trim(),
      email: this.email().trim(),
      password: this.password(),
    };

    this.auth
      .register(data)
      .pipe(switchMap(() => this.auth.login({ login: data.username, password: data.password })))
      .subscribe({
        next: () => this.router.navigateByUrl('/projects'),
        error: (e: HttpErrorResponse) => {
          this.loading.set(false);
          this.error.set(apiErrorMessage(e, 'Не удалось связаться с сервером'));
          this.fieldError.set(apiError(e)?.field ?? null);
        },
      });
  }
}
