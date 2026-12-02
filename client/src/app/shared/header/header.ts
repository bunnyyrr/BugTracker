import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { UserService } from '../../core/user.service';
import { ProfileModal } from '../../features/profile/profile-modal/profile-modal';
import { ConfirmModal } from '../confirm-modal/confirm-modal';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, ProfileModal, ConfirmModal],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private auth = inject(AuthService);
  private userService = inject(UserService);
  private router = inject(Router);

  isProfileOpen = signal(false);
  isDeleteConfirmOpen = signal(false);
  isDeleteBlocked = signal(false);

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
          this.isDeleteBlocked.set(true);
        }
      },
    });
  }
}
