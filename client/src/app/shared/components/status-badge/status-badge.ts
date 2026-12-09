import { Component, computed, input } from '@angular/core';
import { BugStatus, STATUS_LABELS } from '../../../core/models/bug';

@Component({
  selector: 'app-status-badge',
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.scss',
})
export class StatusBadge {
  status = input.required<BugStatus>();
  label = computed(() => STATUS_LABELS[this.status()]);
}
