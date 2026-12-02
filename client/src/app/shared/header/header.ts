import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ProfileModal } from '../../features/profile/profile-modal/profile-modal';

@Component({
  selector: 'app-header',
  imports: [RouterLink, ProfileModal],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private auth = inject(AuthService);
  private router = inject(Router);

  isProfileOpen = signal(false);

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
}
