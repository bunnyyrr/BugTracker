import { Component, HostListener, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from './core/auth.service';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  private sessionToken = this.auth.getToken();
  private sessionChanging = false;

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        if (this.isAuthPage()) {
          this.sessionToken = null;
          this.sessionChanging = false;
        } else {
          if (this.sessionToken === null) {
            this.sessionToken = this.auth.getToken();
          }

          this.checkSession();
        }
      });
  }

  @HostListener('document:visibilitychange')
  onVisibilityChange(): void {
    if (document.visibilityState === 'visible') {
      this.checkSession();
    }
  }

  @HostListener('window:focus')
  onWindowFocus(): void {
    this.checkSession();
  }

  private isAuthPage(): boolean {
    const url = this.router.url.split('?')[0].split('#')[0];

    return url === '/login' || url === '/register' || url === '/';
  }

  private checkSession(): void {
    if (this.isAuthPage() || this.sessionChanging) {
      return;
    }

    const currentToken = this.auth.getToken();

    if (currentToken === null) {
      this.sessionChanging = true;
      this.sessionToken = null;

      void this.router
        .navigateByUrl('/login', {
          replaceUrl: true,
        })
        .finally(() => {
          this.sessionChanging = false;
        });

      return;
    }

    if (currentToken !== this.sessionToken) {
      this.sessionChanging = true;
      window.location.replace('/projects');
    }
  }
}
