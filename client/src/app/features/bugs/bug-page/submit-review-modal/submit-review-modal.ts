import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../../shared/components/modal/modal';
import { BugService } from '../../../../core/bug.service';
import { ApiError } from '../../../../core/models/api';
import { FormAlert} from '../../../../shared/components/form-alert/form-alert';

@Component({
  selector: 'app-submit-review-modal',
  imports: [Modal, FormAlert],
  templateUrl: './submit-review-modal.html',
  styleUrl: './submit-review-modal.scss',
})
export class SubmitReviewModal implements AfterViewInit {
  private bugService = inject(BugService);

  bugId = input.required<number>();
  closed = output<void>();
  submitted = output<void>();

  linkInput = viewChild<ElementRef<HTMLInputElement>>('linkInput');

  draft = signal('');
  links = signal<string[]>([]);
  saving = signal(false);
  invalid = signal(false);
  error = signal<string | null>(null);

  ngAfterViewInit(): void {
    this.linkInput()?.nativeElement.focus();
  }

  onDraft(event: Event): void {
    this.draft.set((event.target as HTMLInputElement).value);
    this.invalid.set(false);
    this.error.set(null);
  }

  addLink(): void {
    const url = this.draft().trim();

    if (!url) {
      this.fail('Введите ссылку');
      return;
    }
    if (this.links().includes(url)) {
      this.fail('Эта ссылка уже добавлена');
      return;
    }

    this.links.update((list) => [...list, url]);
    this.draft.set('');
    this.invalid.set(false);
    this.error.set(null);
  }

  removeLink(index: number): void {
    this.links.update((list) => list.filter((_, i) => i !== index));
    this.error.set(null);
  }

  close(): void {
    if (this.saving()) return;
    this.closed.emit();
  }

  submit(event: Event): void {
    event.preventDefault();
    if (this.saving()) return;

    const urls = [...this.links()];
    const pending = this.draft().trim();
    if (pending && !urls.includes(pending)) urls.push(pending);

    if (!urls.length) {
      this.fail('Добавьте хотя бы одну ссылку');
      return;
    }

    this.error.set(null);
    this.saving.set(true);

    this.bugService.submitForReview(this.bugId(), urls).subscribe({
      next: () => {
        this.saving.set(false);
        this.submitted.emit();
        this.closed.emit();
      },
      error: (e: HttpErrorResponse) => {
        this.saving.set(false);
        const api = e.error as ApiError | null;
        this.invalid.set(e.status === 400);
        this.error.set(api?.message ?? 'Не удалось передать баг на проверку');
      },
    });
  }

  private fail(message: string): void {
    this.invalid.set(true);
    this.error.set(message);
  }
}
