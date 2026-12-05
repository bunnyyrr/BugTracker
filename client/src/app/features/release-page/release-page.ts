import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { ReleaseService } from '../../core/release.service';
import { ProjectService } from '../../core/project.service';
import { ReleaseDetails } from '../../core/models/release';
import { Project } from '../../core/models/project';
import { BugCard } from '../project-dashboard/bug-card/bug-card';
import { ReleaseStatusBadge } from '../../shared/release-status-badge/release-status-badge';
import { EmptyState } from '../../shared/empty-state/empty-state';
import { ChangeDateModal } from './change-date-modal/change-date-modal';

@Component({
  selector: 'app-release-page',
  standalone: true,
  imports: [DatePipe, RouterLink, BugCard, ReleaseStatusBadge, EmptyState, ChangeDateModal],
  templateUrl: './release-page.html',
  styleUrl: './release-page.scss',
})
export class ReleasePage implements OnInit {
  private route = inject(ActivatedRoute);
  private releaseService = inject(ReleaseService);
  private projectService = inject(ProjectService);

  private readonly releaseId = Number(this.route.snapshot.paramMap.get('id'));

  release = signal<ReleaseDetails | null>(null);
  project = signal<Project | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  selected = signal<ReadonlySet<number>>(new Set());
  removing = signal(false);
  actionError = signal<string | null>(null);
  dateOpen = signal(false);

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
          this.error.set(e.error?.message ?? 'Не удалось загрузить релиз');
          this.loading.set(false);
        },
      });
  }

  toggle(bugId: number): void {
    if (!this.canEdit()) return;
    this.selected.update((current) => {
      const next = new Set(current);
      if (!next.delete(bugId)) next.add(bugId);
      return next;
    });
  }

  removeSelected(): void {
    const ids = [...this.selected()];
    if (!ids.length || this.removing()) return;

    this.removing.set(true);
    this.actionError.set(null);

    this.releaseService.removeBugs(this.releaseId, ids).subscribe({
      next: () => {
        this.selected.set(new Set());
        this.reloadRelease();
      },
      error: (e) => {
        this.actionError.set(e.error?.message ?? 'Не удалось убрать баги из релиза');
        this.removing.set(false);
      },
    });
  }

  reloadRelease(): void {
    this.releaseService.getRelease(this.releaseId).subscribe({
      next: (release) => {
        this.release.set(release);
        this.removing.set(false);
      },
      error: (e) => {
        this.actionError.set(e.error?.message ?? 'Не удалось обновить релиз');
        this.removing.set(false);
      },
    });
  }
}
