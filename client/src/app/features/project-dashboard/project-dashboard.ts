import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProjectService } from '../../core/project.service';
import { Project } from '../../core/models/project';
import { BugFilter } from '../../core/models/bug';

@Component({
  selector: 'app-project-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './project-dashboard.html',
  styleUrl: './project-dashboard.scss',
})
export class ProjectDashboard implements OnInit {
  private route = inject(ActivatedRoute);
  private projectService = inject(ProjectService);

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

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.projectService.getProject(id).subscribe({
      next: (project) => {
        this.project.set(project);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  setTab(tab: 'bugs' | 'members' | 'releases'): void {
    this.activeTab.set(tab);
  }

  setFilter(filter: BugFilter): void {
    this.activeFilter.set(filter);
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchText.set(input.value);
  }
}
