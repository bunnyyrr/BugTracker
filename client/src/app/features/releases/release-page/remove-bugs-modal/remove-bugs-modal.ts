import { Component, inject, input, output, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../../shared/components/modal/modal';
import { PriorityBadge } from '../../../../shared/components/priority-badge/priority-badge';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { ReleaseService } from '../../../../core/release.service';
import { BugCard } from '../../../../core/models/bug';
import { ApiError } from '../../../../core/models/api';
import { FormAlert} from '../../../../shared/components/form-alert/form-alert';

@Component({
  selector: 'app-remove-bugs-modal',
  imports: [Modal, PriorityBadge, StatusBadge, FormAlert],
  templateUrl: './remove-bugs-modal.html',
  styleUrl: './remove-bugs-modal.scss',
})
export class RemoveBugsModal {
  private releaseService = inject(ReleaseService);

  releaseId = input.required<number>();
  releaseName = input.required<string>();
  bugs = input.required<BugCard[]>();
  closed = output<void>();
  removed = output<void>();

  saving = signal(false);
  error = signal<string | null>(null);

  submit(event: Event): void {
    event.preventDefault();
    if (this.saving()) return;

    const ids = this.bugs().map((b) => b.id);
    if (!ids.length) return;

    this.error.set(null);
    this.saving.set(true);

    this.releaseService.removeBugs(this.releaseId(), ids).subscribe({
      next: () => {
        this.saving.set(false);
        this.removed.emit();
        this.closed.emit();
      },
      error: (e: HttpErrorResponse) => {
        this.saving.set(false);
        const api = e.error as ApiError | null;
        this.error.set(api?.message ?? 'Не удалось убрать баги из релиза');
      },
    });
  }
}
