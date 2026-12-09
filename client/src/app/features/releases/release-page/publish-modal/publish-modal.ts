import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../../shared/components/modal/modal';
import { PriorityBadge } from '../../../../shared/components/priority-badge/priority-badge';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { ReleaseService } from '../../../../core/release.service';
import { PublishPreview } from '../../../../core/models/release';
import { ApiError } from '../../../../core/models/api';
import { FormAlert} from '../../../../shared/components/form-alert/form-alert';

@Component({
  selector: 'app-publish-modal',
  imports: [DatePipe, Modal, PriorityBadge, StatusBadge, FormAlert],
  templateUrl: './publish-modal.html',
  styleUrl: './publish-modal.scss',
})
export class PublishModal implements OnInit {
  private releaseService = inject(ReleaseService);

  releaseId = input.required<number>();
  releaseName = input.required<string>();
  closed = output<void>();
  published = output<void>();

  preview = signal<PublishPreview | null>(null);
  loadError = signal<string | null>(null);
  publishing = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.releaseService.getPublishPreview(this.releaseId()).subscribe({
      next: (preview) => this.preview.set(preview),
      error: (e: HttpErrorResponse) => {
        const api = e.error as ApiError | null;
        this.loadError.set(api?.message ?? 'Не удалось загрузить данные для выпуска');
      },
    });
  }

  close(): void {
    if (this.publishing()) return;
    this.closed.emit();
  }

  publish(): void {
    if (!this.preview() || this.publishing()) return;

    this.error.set(null);
    this.publishing.set(true);

    this.releaseService.publish(this.releaseId()).subscribe({
      next: () => {
        this.publishing.set(false);
        this.published.emit();
        this.closed.emit();
      },
      error: (e: HttpErrorResponse) => {
        this.publishing.set(false);
        const api = e.error as ApiError | null;
        this.error.set(api?.message ?? 'Не удалось выпустить релиз');
      },
    });
  }
}
