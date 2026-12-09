import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { finalize, switchMap } from 'rxjs';
import { ReleaseService } from '../../../core/release.service';
import { ProjectService } from '../../../core/project.service';
import { ReleaseDetails } from '../../../core/models/release';
import { Project } from '../../../core/models/project';
import { BugCardItem } from '../../../shared/components/bug-card-item/bug-card-item';
import { ReleaseStatusBadge } from '../../../shared/components/release-status-badge/release-status-badge';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ChangeDateModal } from './change-date-modal/change-date-modal';
import { AddBugsModal } from './add-bugs-modal/add-bugs-modal';
import { RemoveBugsModal } from './remove-bugs-modal/remove-bugs-modal';
import { ConfirmModal } from '../../../shared/components/confirm-modal/confirm-modal';
import { PublishModal } from './publish-modal/publish-modal';
import { apiErrorMessage } from '../../../shared/utils/http';
import { toggleInSet } from '../../../shared/utils/set';

@Component({
  selector: 'app-release-page',
  imports: [
    DatePipe,
    RouterLink,
    BugCardItem,
    ReleaseStatusBadge,
    EmptyState,
    ChangeDateModal,
    AddBugsModal,
    RemoveBugsModal,
    ConfirmModal,
    PublishModal,
  ],
  templateUrl: './release-page.html',
  styleUrl: './release-page.scss',
})
export class ReleasePage implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private releaseService = inject(ReleaseService);
  private projectService = inject(ProjectService);

  private readonly releaseId = Number(this.route.snapshot.paramMap.get('id'));

  release = signal<ReleaseDetails | null>(null);
  project = signal<Project | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  selected = signal<ReadonlySet<number>>(new Set());
  actionError = signal<string | null>(null);
  dateOpen = signal(false);
  addOpen = signal(false);
  removeOpen = signal(false);
  deleteOpen = signal(false);
  deleting = signal(false);
  publishOpen = signal(false);

  readonly selectedBugs = computed(() => this.bugs().filter((b) => this.selected().has(b.id)));

  readonly isReleased = computed(() => this.release()?.status === 'RELEASED');
  readonly canEdit = computed(
    () => this.project()?.myRole === 'TEAM_LEAD' && this.release()?.status === 'PLANNED',
  );

  readonly bugs = computed(() => this.release()?.bugs ?? []);
  readonly closedCount = computed(() => this.bugs().filter((b) => b.status === 'CLOSED').length);
  readonly progress = computed(() =>
    this.bugs().length ? Math.round((this.closedCount() / this.bugs().length) * 100) : 0,
  );

  ngOnInit(): void {
    this.releaseService
      .getRelease(this.releaseId)
      .pipe(
        switchMap((release) => {
          this.release.set(release);
          return this.projectService.getProject(release.projectId);
        }),
      )
      .subscribe({
        next: (project) => {
          this.project.set(project);
          this.loading.set(false);
        },
        error: (e) => {
          this.error.set(apiErrorMessage(e, 'Не удалось загрузить релиз'));
          this.loading.set(false);
        },
      });
  }

  toggle(bugId: number): void {
    if (!this.canEdit()) return;
    this.selected.update((current) => toggleInSet(current, bugId));
  }

  reloadRelease(): void {
    this.releaseService.getRelease(this.releaseId).subscribe({
      next: (release) => {
        this.release.set(release);
      },
      error: (e) => {
        this.actionError.set(apiErrorMessage(e, 'Не удалось обновить релиз'));
      },
    });
  }

  onRemoved(): void {
    this.selected.set(new Set());
    this.reloadRelease();
  }

  confirmDelete(): void {
    const release = this.release();
    if (!release || this.deleting()) return;

    this.deleting.set(true);
    this.actionError.set(null);

    this.releaseService
      .deleteRelease(release.id)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.deleteOpen.set(false);
          this.router.navigate(['/projects', release.projectId], {
            queryParams: { tab: 'releases' },
          });
        },
        error: (e) => {
          this.deleteOpen.set(false);
          this.actionError.set(apiErrorMessage(e, 'Не удалось удалить релиз'));
        },
      });
  }

  closeDelete(): void {
    if (this.deleting()) return;
    this.deleteOpen.set(false);
  }

  onPublished(): void {
    this.selected.set(new Set());
    this.reloadRelease();
  }
}
