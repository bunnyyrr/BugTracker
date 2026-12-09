import { Component, computed, input } from '@angular/core';
import { BugPriority, PRIORITY_LABELS } from '../../../core/models/bug';

@Component({
  selector: 'app-priority-badge',
  standalone: true,
  templateUrl: './priority-badge.html',
  styleUrl: './priority-badge.scss',
})
export class PriorityBadge {
  priority = input.required<BugPriority>();
  label = computed(() => PRIORITY_LABELS[this.priority()]);
}
