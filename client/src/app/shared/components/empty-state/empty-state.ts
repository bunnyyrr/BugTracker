import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.scss',
})
export class EmptyState {
  icon = input<'folder' | 'search' | 'release'>('folder');
  title = input.required<string>();
  text = input.required<string>();
}
