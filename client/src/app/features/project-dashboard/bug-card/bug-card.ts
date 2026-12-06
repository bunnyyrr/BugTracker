import { Component, computed, input, output } from '@angular/core';
import { BugCard as BugCardData } from '../../../core/models/bug';
import { PriorityBadge } from '../../../shared/priority-badge/priority-badge';
import { StatusBadge } from '../../../shared/status-badge/status-badge';
import { getHue, getInitials } from '../../../shared/avatar';

@Component({
  selector: 'app-bug-card',
  imports: [PriorityBadge, StatusBadge],
  templateUrl: './bug-card.html',
  styleUrl: './bug-card.scss',
})
export class BugCard {
  bug = input.required<BugCardData>();
  selectable = input(false);
  selected = input(false);
  interactive = input(true);
  cardClick = output<void>();

  readonly hasFooter = computed(() => !!this.bug().assignee || !!this.bug().deadline);

  readonly assigneeInitials = computed(() => getInitials(this.bug().assignee?.username ?? ''));
  readonly assigneeHue = computed(() => getHue(this.bug().assignee?.username ?? ''));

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
