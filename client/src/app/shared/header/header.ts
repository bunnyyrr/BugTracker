import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { UserService } from '../../core/user.service';
import { ProjectService } from '../../core/project.service';
import { ProfileModal } from '../../features/profile/profile-modal/profile-modal';
import { ConfirmModal } from '../confirm-modal/confirm-modal';
import { AlertModal } from '../alert-modal/alert-modal';
import { ProjectSummary } from '../../core/models/project';
import { RoleBadge } from '../role-badge/role-badge';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, ProfileModal, ConfirmModal, AlertModal, RoleBadge],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private auth = inject(AuthService);
  private userService = inject(UserService);
  private projectService = inject(ProjectService);
  private router = inject(Router);

  isProfileOpen = signal(false);
  isDeleteConfirmOpen = signal(false);
  isDeleteBlocked = signal(false);
  blockedProjects = signal<ProjectSummary[]>([]);

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }

  openProfile(): void {
    this.isProfileOpen.set(true);
  }

  closeProfile(): void {
    this.isProfileOpen.set(false);
  }

  onDeleteRequested(): void {
    this.isProfileOpen.set(false);
    this.isDeleteConfirmOpen.set(true);
  }

  onDeleteCanceled(): void {
    this.isDeleteConfirmOpen.set(false);
    this.isProfileOpen.set(true);
  }

  onDeleteConfirmed(): void {
    this.userService.deleteProfile().subscribe({
      next: () => {
        this.isDeleteConfirmOpen.set(false);
        this.auth.logout();
        this.router.navigateByUrl('/login');
      },
      error: (err) => {
        this.isDeleteConfirmOpen.set(false);
        if (err.status === 409) {
          this.projectService.getProjects().subscribe((projects) => {
            const leads = projects.filter((p) => p.role === 'TEAM_LEAD');
            this.blockedProjects.set(leads);
            this.isDeleteBlocked.set(true);
          });
        }
      },
    });
  }
}
