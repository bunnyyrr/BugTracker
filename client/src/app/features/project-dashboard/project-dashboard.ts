import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { BugService } from '../../core/bug.service';
import { BugFilter, BugCard as BugCardData } from '../../core/models/bug';
import { ProjectService } from '../../core/project.service';
import { Project } from '../../core/models/project';
import { BugCard } from './bug-card/bug-card';

@Component({
  selector: 'app-project-dashboard',
  standalone: true,
  imports: [RouterLink, BugCard],
  templateUrl: './project-dashboard.html',
  styleUrl: './project-dashboard.scss',
})
export class ProjectDashboard implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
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

  ngOnInit(): void {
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

    this.bugsSub = this.bugService
      .getBugs(this.projectId, this.activeFilter(), this.searchText().trim(), this.page())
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
}
