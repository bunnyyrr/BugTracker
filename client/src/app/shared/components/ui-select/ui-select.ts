import { Component, ElementRef, computed, input, output, signal, viewChild } from '@angular/core';

export interface UiSelectOption<T extends string> {
  value: T;
  label: string;
}

@Component({
  selector: 'app-ui-select',
  templateUrl: './ui-select.html',
  styleUrl: './ui-select.scss',
  host: { '(document:click)': 'onDocumentClick($event)' },
})
export class UiSelect<T extends string> {
  options = input.required<UiSelectOption<T>[]>();
  value = input<T | null>(null);
  placeholder = input.required<string>();
  invalid = input(false);
  icon = input<'user' | 'bars'>('user');
  ariaLabel = input.required<string>();

  valueChange = output<T>();

  protected readonly open = signal(false);
  private readonly selectBox = viewChild<ElementRef<HTMLElement>>('selectBox');

  protected readonly selectedOption = computed(
    () => this.options().find((option) => option.value === this.value()) ?? null,
  );

  protected toggle(): void {
    this.open.update((v) => !v);
  }

  protected pick(value: T): void {
    this.valueChange.emit(value);
    this.open.set(false);
  }

  protected onDocumentClick(event: MouseEvent): void {
    const box = this.selectBox()?.nativeElement;
    if (this.open() && box && !box.contains(event.target as Node)) {
      this.open.set(false);
    }
  }
}
