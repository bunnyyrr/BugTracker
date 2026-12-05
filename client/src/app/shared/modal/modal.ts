import { Component, OnDestroy, OnInit, input, output } from '@angular/core';

@Component({
  selector: 'app-modal',
  templateUrl: './modal.html',
  styleUrl: './modal.scss',
  host: {
    '[attr.title]': 'null',
  },
})
export class Modal implements OnInit, OnDestroy {
  title = input<string>();
  subtitle = input<string>();
  closable = input(true);
  closed = output<void>();

  ngOnInit(): void {
    document.body.style.overflow = 'hidden';
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
  }

  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closed.emit();
    }
  }
}
