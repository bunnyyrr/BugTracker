import { Component, computed, input } from '@angular/core';
import { ReleaseSummary } from '../../../core/models/release';

type ReleaseStatus = ReleaseSummary['status'];

const STATUS_LABELS: Record<ReleaseStatus, string> = {
  PLANNED: 'Запланирован',
  RELEASED: 'Выпущен',
};

@Component({
  selector: 'app-release-status-badge',
  templateUrl: './release-status-badge.html',
  styleUrl: './release-status-badge.scss',
})
export class ReleaseStatusBadge {
  status = input.required<ReleaseStatus>();
  label = computed(() => STATUS_LABELS[this.status()]);
}
