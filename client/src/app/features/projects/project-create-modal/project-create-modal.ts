import { Component, inject, output, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../shared/components/modal/modal';
import { ProjectService } from '../../../core/project.service';
import { FormAlert } from '../../../shared/components/form-alert/form-alert';
import { apiErrorMessage } from '../../../shared/utils/http';

@Component({
  selector: 'app-project-create-modal',
  imports: [Modal, FormAlert],
  templateUrl: './project-create-modal.html',
})
export class ProjectCreateModal {
  private projectService = inject(ProjectService);

  closed = output<void>();
  created = output<void>();

  name = signal('');
  description = signal('');
  submitted = signal(false);
  loading = signal(false);
  error = signal<string | null>(null);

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

  submit(event: Event): void {
    event.preventDefault();

    this.submitted.set(true);
    if (!this.name().trim()) {
      this.error.set('Введите название проекта');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.projectService
      .createProject({
        name: this.name().trim(),
        description: this.description().trim() || undefined,
      })
      .subscribe({
        next: () => this.created.emit(),
        error: (e: HttpErrorResponse) => {
          this.loading.set(false);
          this.error.set(apiErrorMessage(e, 'Не удалось связаться с сервером'));
        },
      });
  }
}
