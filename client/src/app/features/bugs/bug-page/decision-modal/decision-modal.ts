import { Component, inject, input, output, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../../shared/components/modal/modal';
import { BugService } from '../../../../core/bug.service';
import { ApiError } from '../../../../core/models/api';
import { FormAlert } from '../../../../shared/components/form-alert/form-alert';

type Decision = 'close' | 'return';

@Component({
  selector: 'app-decision-modal',
  imports: [Modal, FormAlert],
  templateUrl: './decision-modal.html',
  styleUrl: './decision-modal.scss',
})
export class DecisionModal {
  private bugService = inject(BugService);

  bugId = input.required<number>();
  closed = output<void>();
  decided = output<void>();

  decision = signal<Decision>('close');
  comment = signal('');
  saving = signal(false);
  invalid = signal(false);
  commentError = signal<string | null>(null);
  error = signal<string | null>(null);

  pick(decision: Decision): void {
    this.decision.set(decision);
    this.invalid.set(false);
    this.commentError.set(null);
    this.error.set(null);
  }

  onComment(event: Event): void {
    this.comment.set((event.target as HTMLTextAreaElement).value);
    this.invalid.set(false);
    this.commentError.set(null);
    this.error.set(null);
  }

  close(): void {
    if (this.saving()) return;
    this.closed.emit();
  }

  submit(event: Event): void {
    event.preventDefault();
    if (this.saving()) return;

    const decision = this.decision();
    const comment = this.comment().trim();

    if (decision === 'return' && !comment) {
      this.invalid.set(true);
      this.commentError.set('Комментарий обязателен при возврате на доработку');
      return;
    }

    this.error.set(null);
    this.saving.set(true);

    const request =
      decision === 'close'
        ? this.bugService.closeBug(this.bugId(), comment || undefined)
        : this.bugService.returnToWork(this.bugId(), comment);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.decided.emit();
        this.closed.emit();
      },
      error: (e: HttpErrorResponse) => {
        this.saving.set(false);
        const api = e.error as ApiError | null;
        const message = api?.message ?? 'Не удалось принять решение';

        if (api?.field === 'comment') {
          this.invalid.set(true);
          this.commentError.set(message);
        } else {
          this.error.set(message);
        }
      },
    });
  }
}
