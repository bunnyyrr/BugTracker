import { Component, input, output } from '@angular/core';
import { Modal } from '../modal/modal';

@Component({
  selector: 'app-alert-modal',
  standalone: true,
  imports: [Modal],
  templateUrl: './alert-modal.html',
  styleUrl: './alert-modal.scss',
  host: {
    '[attr.title]': 'null',
  },
})
export class AlertModal {
  title = input.required<string>();
  text = input.required<string>();
  highlight = input<string>('');
  buttonText = input('Понятно');

  closed = output<void>();
}
