import { Component, computed, input } from '@angular/core';

function getInitials(username: string): string {
  return username
    .split(/[_\s.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function getHue(username: string): number {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 360;
}

@Component({
  selector: 'app-user-avatar',
  templateUrl: './user-avatar.html',
  styleUrl: './user-avatar.scss',
})
export class UserAvatar {
  username = input.required<string>();
  size = input<'sm' | 'md' | 'lg'>('sm');

  protected readonly initials = computed(() => getInitials(this.username()));
  protected readonly hue = computed(() => getHue(this.username()));
}
