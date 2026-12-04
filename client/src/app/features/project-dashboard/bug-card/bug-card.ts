import { Component, computed, input, output } from '@angular/core';
import { BugCard as BugCardData } from '../../../core/models/bug';
import { PriorityBadge } from '../../../shared/priority-badge/priority-badge';
import { StatusBadge } from '../../../shared/status-badge/status-badge';

@Component({
  selector: 'app-bug-card',
  imports: [PriorityBadge, StatusBadge],
  templateUrl: './bug-card.html',
  styleUrl: './bug-card.scss',
})
export class BugCard {
  bug = input.required<BugCardData>();
  cardClick = output<void>();

  readonly hasFooter = computed(() => !!this.bug().assignee || !!this.bug().deadline);

  readonly assigneeInitials = computed(() => {
    const username = this.bug().assignee?.username;
    if (!username) return '';
    return username
      .split(/[_\s.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
  });

  readonly assigneeHue = computed(() => {
    const username = this.bug().assignee?.username ?? '';
    let hash = 0;
    for (let i = 0; i < username.length; i++) {
      hash = username.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash) % 360;
  });

  readonly formattedDeadline = computed(() => {
    const deadline = this.bug().deadline;
    if (!deadline) return '';
    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(deadline));
  });
}
