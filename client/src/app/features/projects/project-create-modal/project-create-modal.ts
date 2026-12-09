import { Component, inject, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../shared/components/modal/modal';
import { ProjectService } from '../../../core/project.service';
import { ApiError } from '../../../core/models/api';
import { FormAlert} from '../../../shared/components/form-alert/form-alert';

@Component({
  selector: 'app-project-create-modal',
  imports: [ReactiveFormsModule, Modal, FormAlert],
  templateUrl: './project-create-modal.html'
})
export class ProjectCreateModal {
  private fb = inject(FormBuilder);
  private projectService = inject(ProjectService);

  closed = output<void>();
  created = output<void>();

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.pattern(/\S/)]],
    description: [''],
  });

  error = signal<string | null>(null);
  loading = signal(false);
  submitted = signal(false);

  isInvalid(): boolean {
    return this.submitted() && this.form.controls.name.invalid;
  }

  clearErrors(): void {
    this.error.set(null);
    this.submitted.set(false);
  }

  submit(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.error.set('Введите название проекта');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const raw = this.form.getRawValue();
    this.projectService
      .createProject({
        name: raw.name.trim(),
        description: raw.description.trim() || undefined,
      })
      .subscribe({
        next: () => this.created.emit(),
        error: (e: HttpErrorResponse) => {
          this.loading.set(false);
          const api = e.error as ApiError | null;
          this.error.set(api?.message ?? 'Не удалось связаться с сервером');
        },
      });
  }
}
