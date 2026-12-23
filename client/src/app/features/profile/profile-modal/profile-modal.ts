import { Component, OnInit, inject, output, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../shared/components/modal/modal';
import { UserService } from '../../../core/user.service';
import { FormAlert } from '../../../shared/components/form-alert/form-alert';
import { apiError, apiErrorMessage } from '../../../shared/utils/http';

@Component({
  selector: 'app-profile-modal',
  imports: [Modal, FormAlert],
  templateUrl: './profile-modal.html',
  styleUrl: './profile-modal.scss',
})
export class ProfileModal implements OnInit {
  private userService = inject(UserService);

  closed = output<void>();
  deleteRequested = output<void>();

  username = signal('');
  email = signal('');
  newPassword = signal('');
  loading = signal(true);
  saving = signal(false);
  error = signal<string | null>(null);
  fieldError = signal<string | null>(null);
  submitted = signal(false);

  ngOnInit(): void {
    this.userService.getMe().subscribe({
      next: (user) => {
        this.username.set(user.username);
        this.email.set(user.email ?? '');
        this.newPassword.set('');
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Не удалось загрузить данные профиля');
        this.loading.set(false);
      },
    });
  }

  onUsernameInput(event: Event): void {
    this.username.set((event.target as HTMLInputElement).value);
    this.clearErrors();
  }

  onEmailInput(event: Event): void {
    this.email.set((event.target as HTMLInputElement).value);
    this.clearErrors();
  }

  onNewPasswordInput(event: Event): void {
    this.newPassword.set((event.target as HTMLInputElement).value);
    this.clearErrors();
  }

  isInvalid(name: 'username' | 'email' | 'newPassword'): boolean {
    const value = this[name]();
    const empty = this.submitted() && name !== 'newPassword' && value.trim().length === 0;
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
    if (!this.username().trim() || !this.email().trim()) {
      this.error.set('Заполните все обязательные поля');
      return;
    }

    this.saving.set(true);
    this.error.set(null);
    this.fieldError.set(null);

    this.userService
      .updateProfile({
        username: this.username().trim(),
        email: this.email().trim(),
        newPassword: this.newPassword().trim() || undefined,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.closed.emit();
        },
        error: (e: HttpErrorResponse) => {
          this.saving.set(false);
          this.error.set(apiErrorMessage(e, 'Не удалось сохранить изменения'));
          this.fieldError.set(apiError(e)?.field ?? null);
        },
      });
  }

  openDeleteConfirm(): void {
    this.deleteRequested.emit();
  }
}
