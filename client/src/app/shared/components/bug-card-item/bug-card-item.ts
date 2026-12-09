import { Component, computed, input, output } from '@angular/core';
import { BugCard } from '../../../core/models/bug';
import { PriorityBadge } from '../priority-badge/priority-badge';
import { StatusBadge } from '../status-badge/status-badge';
import { UserAvatar} from '../user-avatar/user-avatar';

@Component({
  selector: 'app-bug-card',
  imports: [PriorityBadge, StatusBadge, UserAvatar],
  templateUrl: './bug-card-item.html',
  styleUrl: './bug-card-item.scss',
})
export class BugCardItem {
  bug = input.required<BugCard>();
  selectable = input(false);
  selected = input(false);
  interactive = input(true);
  cardClick = output<void>();

  readonly hasFooter = computed(() => !!this.bug().assignee || !!this.bug().deadline);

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
