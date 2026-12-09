import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../shared/components/modal/modal';
import { ProjectService } from '../../../core/project.service';
import { Project } from '../../../core/models/project';
import { FormAlert } from '../../../shared/components/form-alert/form-alert';
import { apiErrorMessage } from '../../../shared/utils/http';

@Component({
  selector: 'app-project-edit-modal',
  imports: [Modal, FormAlert],
  templateUrl: './project-edit-modal.html',
})
export class ProjectEditModal implements OnInit {
  private projectService = inject(ProjectService);

  project = input.required<Project>();
  closed = output<void>();
  saved = output<Project>();

  name = signal('');
  description = signal('');
  submitted = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.name.set(this.project().name);
    this.description.set(this.project().description ?? '');
  }

  onNameInput(event: Event): void {
    this.name.set((event.target as HTMLInputElement).value);
    this.clearErrors();
  }

  onDescriptionInput(event: Event): void {
    this.description.set((event.target as HTMLTextAreaElement).value);
  }

  isInvalid(): boolean {
    return this.submitted() && this.name().trim().length === 0;
  }

  clearErrors(): void {
    this.error.set(null);
    this.submitted.set(false);
  }

  onClosed(): void {
    if (this.saving()) return;
    this.closed.emit();
  }

  submit(event: Event): void {
    event.preventDefault();
    if (this.saving()) return;

    this.submitted.set(true);
    if (!this.name().trim()) {
      this.error.set('Введите название проекта');
      return;
    }

    this.saving.set(true);
    this.error.set(null);

    this.projectService
      .updateProject(this.project().id, {
        name: this.name().trim(),
        description: this.description().trim() || undefined,
      })
      .subscribe({
        next: (updated) => {
          this.saving.set(false);
          this.saved.emit(updated);
        },
        error: (e: HttpErrorResponse) => {
          this.saving.set(false);
          this.error.set(apiErrorMessage(e, 'Не удалось сохранить изменения'));
        },
      });
  }
}
