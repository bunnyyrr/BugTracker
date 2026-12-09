import { Component, inject, input, output, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../../shared/components/modal/modal';
import { BugService } from '../../../../core/bug.service';
import { ApiError } from '../../../../core/models/api';
import { FormAlert} from '../../../../shared/components/form-alert/form-alert';

@Component({
  selector: 'app-abandon-bug-modal',
  imports: [Modal, FormAlert],
  templateUrl: './abandon-bug-modal.html',
  styleUrl: './abandon-bug-modal.scss',
})
export class AbandonBugModal {
  private bugService = inject(BugService);

  bugId = input.required<number>();
  closed = output<void>();
  abandoned = output<void>();

  saving = signal(false);
  error = signal<string | null>(null);

  close(): void {
    if (this.saving()) return;
    this.closed.emit();
  }

  submit(event: Event): void {
    event.preventDefault();
    if (this.saving()) return;

    this.error.set(null);
    this.saving.set(true);

    this.bugService.abandon(this.bugId()).subscribe({
      next: () => {
        this.saving.set(false);
        this.abandoned.emit();
        this.closed.emit();
      },
      error: (e: HttpErrorResponse) => {
        this.saving.set(false);
        const api = e.error as ApiError | null;
        this.error.set(api?.message ?? 'Не удалось отказаться от бага');
      },
    });
  }
}
