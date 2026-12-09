import { Component, OnInit, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReleaseService } from '../../../core/release.service';
import { ReleaseSummary } from '../../../core/models/release';
import { ReleaseStatusBadge } from '../../../shared/components/release-status-badge/release-status-badge';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { CreateReleaseModal } from '../create-release-modal/create-release-modal';

@Component({
  selector: 'app-releases-table',
  standalone: true,
  imports: [DatePipe, RouterLink, ReleaseStatusBadge, EmptyState, CreateReleaseModal],
  templateUrl: './releases-table.html',
  styleUrl: './releases-table.scss',
})
export class ReleasesTable implements OnInit {
  private releaseService = inject(ReleaseService);

  projectId = input.required<number>();
  canManage = input(false);

  releases = signal<ReleaseSummary[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  createOpen = signal(false);

  reload(): void {
    this.releaseService.getReleases(this.projectId()).subscribe({
      next: (releases) => this.releases.set(releases),
      error: (e) => this.error.set(e.error?.message ?? 'Не удалось обновить список релизов'),
    });
  }

  ngOnInit(): void {
    this.releaseService.getReleases(this.projectId()).subscribe({
      next: (releases) => {
        this.releases.set(releases);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(e.error?.message ?? 'Не удалось загрузить релизы');
        this.loading.set(false);
      },
    });
  }

  progress(release: ReleaseSummary): number {
    return release.bugCount ? Math.round((release.closedBugCount / release.bugCount) * 100) : 0;
  }
}
