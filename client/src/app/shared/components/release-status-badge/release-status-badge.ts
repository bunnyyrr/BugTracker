import { Component, computed, input } from '@angular/core';
import { ReleaseStatus, RELEASE_STATUS_LABELS } from '../../../core/models/release';

@Component({
  selector: 'app-release-status-badge',
  templateUrl: './release-status-badge.html',
  styleUrl: './release-status-badge.scss',
})
export class ReleaseStatusBadge {
  status = input.required<ReleaseStatus>();
  label = computed(() => RELEASE_STATUS_LABELS[this.status()]);
}
