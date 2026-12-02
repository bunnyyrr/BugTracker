import { Component, input, output } from '@angular/core';
import { Modal } from '../modal/modal';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [Modal],
  templateUrl: './confirm-modal.html',
  styleUrl: './confirm-modal.scss',
  host: {
    '[attr.title]': 'null',
  },
})
export class ConfirmModal {
  title = input.required<string>();
  text = input.required<string>();
  confirmText = input('Удалить');
  cancelText = input('Отмена');

  confirmed = output<void>();
  canceled = output<void>();
}
