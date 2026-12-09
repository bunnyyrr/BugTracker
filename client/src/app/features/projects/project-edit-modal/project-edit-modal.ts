import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../shared/components/modal/modal';
import { ProjectService } from '../../../core/project.service';
import { Project } from '../../../core/models/project';
import { ApiError } from '../../../core/models/api';
import { FormAlert} from '../../../shared/components/form-alert/form-alert';

@Component({
  selector: 'app-project-edit-modal',
  imports: [ReactiveFormsModule, Modal, FormAlert],
  templateUrl: './project-edit-modal.html',
})
export class ProjectEditModal implements OnInit {
  private fb = inject(FormBuilder);
  private projectService = inject(ProjectService);

  project = input.required<Project>();
  closed = output<void>();
  saved = output<Project>();

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.pattern(/\S/)]],
    description: [''],
  });

  error = signal<string | null>(null);
  saving = signal(false);
  submitted = signal(false);

  ngOnInit(): void {
    const p = this.project();
    this.form.patchValue({
      name: p.name,
      description: p.description ?? '',
    });
  }

  isInvalid(): boolean {
    return this.submitted() && this.form.controls.name.invalid;
  }

  clearErrors(): void {
    this.error.set(null);
    this.submitted.set(false);
  }

  onClosed(): void {
    if (this.saving()) return;
    this.closed.emit();
  }

  submit(): void {
    if (this.saving()) return;
    this.submitted.set(true);
    if (this.form.invalid) {
      this.error.set('Введите название проекта');
      return;
    }

    this.saving.set(true);
    this.error.set(null);

    const raw = this.form.getRawValue();
    this.projectService
      .updateProject(this.project().id, {
        name: raw.name.trim(),
        description: raw.description.trim() || undefined,
      })
      .subscribe({
        next: (updated) => {
          this.saving.set(false);
          this.saved.emit(updated);
        },
        error: (e: HttpErrorResponse) => {
          this.saving.set(false);
          const api = e.error as ApiError | null;
          this.error.set(api?.message ?? 'Не удалось сохранить изменения');
        },
      });
  }
}
