import { Component, input, output } from '@angular/core';
import { ProjectSummary } from '../../../core/models/project';
import { RoleBadge } from '../../../shared/components/role-badge/role-badge';

@Component({
  selector: 'app-project-card',
  imports: [RoleBadge],
  templateUrl: './project-card.html',
  styleUrl: './project-card.scss',
})
export class ProjectCard {
  project = input.required<ProjectSummary>();
  cardClick = output<void>();
}
