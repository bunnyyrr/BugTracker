import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../../shared/components/modal/modal';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { PriorityBadge } from '../../../../shared/components/priority-badge/priority-badge';
import { ReleaseService } from '../../../../core/release.service';
import { BugCard } from '../../../../core/models/bug';
import { apiErrorMessage } from '../../../../shared/utils/http';
import { toggleInSet } from '../../../../shared/utils/set';
import { FormAlert} from '../../../../shared/components/form-alert/form-alert';

@Component({
  selector: 'app-add-bugs-modal',
  imports: [Modal, EmptyState, PriorityBadge, FormAlert],
  templateUrl: './add-bugs-modal.html',
  styleUrl: './add-bugs-modal.scss',
})
export class AddBugsModal implements OnInit {
  private releaseService = inject(ReleaseService);

  releaseId = input.required<number>();
  releaseName = input.required<string>();
  closed = output<void>();
  added = output<void>();

  bugs = signal<BugCard[]>([]);
  loading = signal(true);
  loadError = signal<string | null>(null);

  selected = signal<ReadonlySet<number>>(new Set());
  saving = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  toggle(bugId: number): void {
    this.selected.update((current) => toggleInSet(current, bugId));
    this.error.set(null);
  }

  submit(event: Event): void {
    event.preventDefault();

    const ids = [...this.selected()];
    if (!ids.length || this.saving()) return;

    this.error.set(null);
    this.saving.set(true);

    this.releaseService.addBugs(this.releaseId(), ids).subscribe({
      next: () => {
        this.saving.set(false);
        this.added.emit();
        this.closed.emit();
      },
      error: (e: HttpErrorResponse) => {
        this.saving.set(false);
        this.error.set(apiErrorMessage(e, 'Не удалось добавить баги'));
        this.load();
      },
    });
  }

  private load(): void {
    this.releaseService.getAvailableBugs(this.releaseId()).subscribe({
      next: (bugs) => {
        this.bugs.set(bugs);
        const available = new Set(bugs.map((b) => b.id));
        this.selected.update((current) => new Set([...current].filter((id) => available.has(id))));
        this.loadError.set(null);
        this.loading.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.loadError.set(apiErrorMessage(e, 'Не удалось загрузить баги'));
        this.loading.set(false);
      },
    });
  }
}
