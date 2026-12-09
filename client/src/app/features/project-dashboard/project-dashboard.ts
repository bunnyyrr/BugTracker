import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription, finalize } from 'rxjs';
import { BugService } from '../../core/bug.service';
import { BugFilter, BugCard as BugCardData } from '../../core/models/bug';
import { ProjectService } from '../../core/project.service';
import { Project } from '../../core/models/project';
import { BugCard } from '../../shared/components/bug-card/bug-card';
import { ConfirmModal } from '../../shared/components/confirm-modal/confirm-modal';
import { ProjectEditModal } from '../projects/project-edit-modal/project-edit-modal';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { MembersTable } from './members-table/members-table';
import { ReleasesTable } from '../releases/releases-table/releases-table';

interface EmptyView {
  icon: 'folder' | 'search';
  title: string;
  text: string;
}

@Component({
  selector: 'app-project-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    BugCard,
    ConfirmModal,
    ProjectEditModal,
    EmptyState,
    MembersTable,
    ReleasesTable,
  ],
  templateUrl: './project-dashboard.html',
  styleUrl: './project-dashboard.scss',
})
export class ProjectDashboard implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projectService = inject(ProjectService);
  private bugService = inject(BugService);
  private projectId = Number(this.route.snapshot.paramMap.get('id'));
  private bugsSub?: Subscription;
  private searchTimer?: ReturnType<typeof setTimeout>;

  project = signal<Project | null>(null);
  loading = signal(true);

  activeTab = signal<'bugs' | 'members' | 'releases'>('bugs');
  activeFilter = signal<BugFilter>('ACTUAL');
  searchText = signal('');

  isTeamLead = computed(() => this.project()?.myRole === 'TEAM_LEAD');
  canCreateBug = computed(() => {
    const role = this.project()?.myRole;
    return role === 'TEAM_LEAD' || role === 'TESTER';
  });
  bugs = signal<BugCardData[]>([]);
  bugsLoading = signal(true);
  bugsError = signal<string | null>(null);
  page = signal(1);
  total = signal(0);
  pageSize = signal(1);
  totalPages = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));
  isDeleteConfirmOpen = signal(false);
  deleting = signal(false);
  isEditOpen = signal(false);

  appliedSearch = signal('');

  isEmpty = computed(() => !this.bugsLoading() && !this.bugsError() && this.bugs().length === 0);

  emptyView = computed<EmptyView>(() => {
    const query = this.appliedSearch();
    if (query) {
      return {
        icon: 'search',
        title: 'Ничего не найдено',
        text: `По запросу «${query}» багов нет. Попробуйте изменить запрос.`,
      };
    }
    switch (this.activeFilter()) {
      case 'MINE': {
        const role = this.project()?.myRole;

        if (role === 'TESTER') {
          return {
            icon: 'folder',
            title: 'Вы пока не создали багов',
            text: 'Баги, которые вы создадите, появятся здесь.',
          };
        }
        if (role === 'TEAM_LEAD') {
          return {
            icon: 'folder',
            title: 'У вас пока нет багов',
            text: 'Создайте баг или возьмите в работу один из списка «Актуальные» — он появится здесь.',
          };
        }
        return {
          icon: 'folder',
          title: 'У вас пока нет багов',
          text: 'Возьмите в работу новый баг из списка «Актуальные» — он появится здесь.',
        };
      }
      case 'CLOSED':
        return {
          icon: 'folder',
          title: 'Закрытых багов нет',
          text: 'Здесь появятся баги после того, как их закроют.',
        };
      default:
        return {
          icon: 'folder',
          title: 'Актуальных багов нет',
          text: 'Все баги закрыты — или в проекте ещё не создано ни одного бага.',
        };
    }
  });

  showEmptyCreate = computed(
    () =>
      this.isEmpty() &&
      this.canCreateBug() &&
      !this.appliedSearch() &&
      this.activeFilter() === 'ACTUAL',
  );

  ngOnInit(): void {
    const tab = this.route.snapshot.queryParamMap.get('tab');
    if (tab === 'releases' || tab === 'members') {
      this.activeTab.set(tab);
    }

    this.projectService.getProject(this.projectId).subscribe({
      next: (project) => {
        this.project.set(project);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });

    this.loadBugs();
  }

  ngOnDestroy(): void {
    this.bugsSub?.unsubscribe();
    clearTimeout(this.searchTimer);
  }

  setTab(tab: 'bugs' | 'members' | 'releases'): void {
    this.activeTab.set(tab);
  }

  setFilter(filter: BugFilter): void {
    this.activeFilter.set(filter);
    this.page.set(1);
    this.loadBugs();
  }

  onSearch(event: Event): void {
    this.searchText.set((event.target as HTMLInputElement).value);

    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.page.set(1);
      this.loadBugs();
    }, 300);
  }

  prevPage(): void {
    this.page.update((p) => p - 1);
    this.loadBugs();
  }

  nextPage(): void {
    this.page.update((p) => p + 1);
    this.loadBugs();
  }

  private loadBugs(): void {
    this.bugsSub?.unsubscribe();
    this.bugsLoading.set(true);
    this.bugsError.set(null);

    const query = this.searchText().trim();
    this.appliedSearch.set(query);

    this.bugsSub = this.bugService
      .getBugs(this.projectId, this.activeFilter(), query, this.page())
      .subscribe({
        next: (res) => {
          this.bugs.set(res.items);
          this.total.set(res.total);
          this.pageSize.set(res.pageSize || 1);
          this.bugsLoading.set(false);
        },
        error: (e) => {
          this.bugsError.set(e.error?.message ?? 'Не удалось загрузить баги');
          this.bugsLoading.set(false);
        },
      });
  }

  openEdit(): void {
    this.isEditOpen.set(true);
  }

  closeEdit(): void {
    this.isEditOpen.set(false);
  }

  onProjectSaved(updated: Project): void {
    this.project.set(updated);
    this.isEditOpen.set(false);
  }

  openDeleteConfirm(): void {
    this.isDeleteConfirmOpen.set(true);
  }

  closeDeleteConfirm(): void {
    if (this.deleting()) return;
    this.isDeleteConfirmOpen.set(false);
  }

  confirmDelete(): void {
    if (this.deleting()) return;
    this.deleting.set(true);

    this.projectService
      .deleteProject(this.projectId)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.isDeleteConfirmOpen.set(false);
          this.router.navigateByUrl('/projects');
        },
        error: () => {},
      });
  }

  createBug(): void {
    this.router.navigate(['/projects', this.projectId, 'bugs', 'new']);
  }

  openBug(bugId: number): void {
    this.router.navigate(['/bugs', bugId]);
  }
}
