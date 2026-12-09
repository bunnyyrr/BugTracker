import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../../shared/components/modal/modal';
import { ReleaseService } from '../../../../core/release.service';
import { Release } from '../../../../core/models/release';
import { ApiError } from '../../../../core/models/api';
import { FormAlert} from '../../../../shared/components/form-alert/form-alert';

@Component({
  selector: 'app-change-date-modal',
  imports: [Modal, FormAlert],
  templateUrl: './change-date-modal.html',
  styleUrl: './change-date-modal.scss',
})
export class ChangeDateModal implements OnInit, AfterViewInit {
  private releaseService = inject(ReleaseService);

  releaseId = input.required<number>();
  releaseName = input.required<string>();
  plannedDate = input.required<string>();
  closed = output<void>();
  changed = output<Release>();

  dateInput = viewChild<ElementRef<HTMLInputElement>>('dateInput');

  date = signal('');
  saving = signal(false);
  invalid = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.date.set(this.plannedDate().slice(0, 10));
  }

  ngAfterViewInit(): void {
    this.dateInput()?.nativeElement.focus();
  }

  onDate(event: Event): void {
    this.date.set((event.target as HTMLInputElement).value);
    this.invalid.set(false);
    this.error.set(null);
  }

  submit(event: Event): void {
    event.preventDefault();
    if (this.saving()) return;

    const plannedDate = this.date();

    if (!plannedDate) {
      this.invalid.set(true);
      this.error.set('Укажите плановую дату');
      return;
    }

    if (plannedDate === this.plannedDate().slice(0, 10)) {
      this.closed.emit();
      return;
    }

    this.error.set(null);
    this.saving.set(true);

    this.releaseService.changePlannedDate(this.releaseId(), plannedDate).subscribe({
      next: (release) => {
        this.saving.set(false);
        this.changed.emit(release);
        this.closed.emit();
      },
      error: (e: HttpErrorResponse) => {
        this.saving.set(false);
        const api = e.error as ApiError | null;
        this.invalid.set(api?.field === 'plannedDate');
        this.error.set(api?.message ?? 'Не удалось изменить дату');
      },
    });
  }
}
