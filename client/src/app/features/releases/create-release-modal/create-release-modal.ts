import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../shared/components/modal/modal';
import { ReleaseService } from '../../../core/release.service';
import { Release } from '../../../core/models/release';
import { apiError, apiErrorMessage } from '../../../shared/utils/http';
import { FormAlert } from '../../../shared/components/form-alert/form-alert';
import { todayIso } from '../../../shared/utils/date';

@Component({
  selector: 'app-create-release-modal',
  imports: [Modal, FormAlert],
  templateUrl: './create-release-modal.html',
  styleUrl: './create-release-modal.scss',
})
export class CreateReleaseModal implements AfterViewInit {
  private releaseService = inject(ReleaseService);

  projectId = input.required<number>();
  closed = output<void>();
  created = output<Release>();

  nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');

  name = signal('');
  date = signal('');
  saving = signal(false);
  invalid = signal({ name: false, plannedDate: false });
  error = signal<string | null>(null);

  readonly today = todayIso();

  ngAfterViewInit(): void {
    this.nameInput()?.nativeElement.focus();
  }

  onName(event: Event): void {
    this.name.set((event.target as HTMLInputElement).value);
    this.invalid.update((v) => ({ ...v, name: false }));
    this.error.set(null);
  }

  onDate(event: Event): void {
    this.date.set((event.target as HTMLInputElement).value);
    this.invalid.update((v) => ({ ...v, plannedDate: false }));
    this.error.set(null);
  }

  submit(event: Event): void {
    event.preventDefault();

    const name = this.name().trim();
    const plannedDate = this.date();
    const past = !!plannedDate && plannedDate < this.today;

    this.invalid.set({ name: !name, plannedDate: !plannedDate || past });

    if (!name || !plannedDate) {
      this.error.set('Заполните все обязательные поля');
      return;
    }
    if (past) {
      this.error.set('Дата не может быть раньше сегодняшней');
      return;
    }
    this.error.set(null);

    this.saving.set(true);
    this.releaseService.createRelease(this.projectId(), { name, plannedDate }).subscribe({
      next: (release) => {
        this.saving.set(false);
        this.created.emit(release);
        this.closed.emit();
      },
      error: (e: HttpErrorResponse) => {
        this.saving.set(false);
        const api = apiError(e);
        this.invalid.set({
          name: api?.field === 'name',
          plannedDate: api?.field === 'plannedDate',
        });
        this.error.set(apiErrorMessage(e, 'Не удалось создать релиз'));
      },
    });
  }
}
