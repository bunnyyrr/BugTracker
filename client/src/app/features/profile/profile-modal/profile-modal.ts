import { Component, OnInit, inject, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../shared/components/modal/modal';
import { UserService } from '../../../core/user.service';
import { ApiError } from '../../../core/models/api';
import { FormAlert} from '../../../shared/components/form-alert/form-alert';

@Component({
  selector: 'app-profile-modal',
  imports: [ReactiveFormsModule, Modal, FormAlert],
  templateUrl: './profile-modal.html',
  styleUrl: './profile-modal.scss',
})
export class ProfileModal implements OnInit {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);

  closed = output<void>();
  deleteRequested = output<void>();

  form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.pattern(/\S/)]],
    email: ['', [Validators.required, Validators.pattern(/\S/)]],
    newPassword: [''],
  });

  loading = signal(true);
  saving = signal(false);
  error = signal<string | null>(null);
  fieldError = signal<string | null>(null);
  submitted = signal(false);

  ngOnInit(): void {
    this.userService.getMe().subscribe({
      next: (user) => {
        this.form.patchValue({
          username: user.username,
          email: user.email ?? '',
          newPassword: '',
        });
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Не удалось загрузить данные профиля');
        this.loading.set(false);
      },
    });
  }

  isInvalid(name: 'username' | 'email' | 'newPassword'): boolean {
    return (this.submitted() && this.form.controls[name].invalid) || this.fieldError() === name;
  }

  clearErrors(): void {
    this.error.set(null);
    this.fieldError.set(null);
    this.submitted.set(false);
  }

  submit(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.error.set('Заполните все обязательные поля');
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    this.fieldError.set(null);

    const raw = this.form.getRawValue();
    this.userService
      .updateProfile({
        username: raw.username.trim(),
        email: raw.email.trim(),
        newPassword: raw.newPassword.trim() || undefined,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.closed.emit();
        },
        error: (e: HttpErrorResponse) => {
          this.saving.set(false);
          const api = e.error as ApiError | null;
          this.error.set(api?.message ?? 'Не удалось сохранить изменения');
          this.fieldError.set(api?.field ?? null);
        },
      });
  }

  openDeleteConfirm(): void {
    this.deleteRequested.emit();
  }
}
