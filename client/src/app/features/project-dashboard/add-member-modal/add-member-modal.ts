import {
  AfterViewInit,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../shared/components/modal/modal';
import { MemberService } from '../../../core/member.service';
import { Member } from '../../../core/models/member';
import { User } from '../../../core/models/user';
import { Role, ROLE_LABELS } from '../../../core/models/project';
import { getHue, getInitials } from '../../../shared/utils/avatar';
import { ApiError } from '../../../core/models/api';
import { FormAlert} from '../../../shared/components/form-alert/form-alert';

@Component({
  selector: 'app-add-member-modal',
  imports: [Modal, FormAlert],
  templateUrl: './add-member-modal.html',
  styleUrl: './add-member-modal.scss',
  host: { '(document:click)': 'onDocumentClick($event)' },
})
export class AddMemberModal implements AfterViewInit {
  private memberService = inject(MemberService);

  projectId = input.required<number>();
  closed = output<void>();
  added = output<Member>();

  usernameInput = viewChild<ElementRef<HTMLInputElement>>('usernameInput');
  selectBox = viewChild<ElementRef<HTMLElement>>('selectBox');

  readonly roles: Role[] = ['TESTER', 'DEVELOPER', 'TEAM_LEAD'];
  readonly labels = ROLE_LABELS;

  username = signal('');
  role = signal<Role | null>(null);
  open = signal(false);
  roleLabel = computed(() => {
    const role = this.role();
    return role ? ROLE_LABELS[role] : null;
  });

  candidate = signal<User | null>(null);
  finding = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);
  errorField = signal<'username' | 'role' | null>(null);

  readonly initials = getInitials;
  readonly hue = getHue;

  ngAfterViewInit(): void {
    this.usernameInput()?.nativeElement.focus();
  }

  onUsernameInput(event: Event): void {
    this.username.set((event.target as HTMLInputElement).value);
    this.candidate.set(null);
    this.clearError();
  }

  toggle(): void {
    this.open.update((v) => !v);
  }

  pick(value: Role): void {
    this.role.set(value);
    this.open.set(false);
    this.clearError();
  }

  onDocumentClick(event: MouseEvent): void {
    const box = this.selectBox()?.nativeElement;
    if (this.open() && box && !box.contains(event.target as Node)) {
      this.open.set(false);
    }
  }

  clearError(): void {
    this.error.set(null);
    this.errorField.set(null);
  }

  private fail(field: 'username' | 'role' | null, message: string): void {
    this.errorField.set(field);
    this.error.set(message);
  }

  find(): void {
    const username = this.username().trim();
    this.clearError();
    this.candidate.set(null);

    if (!username) {
      this.fail('username', 'Введите имя пользователя');
      return;
    }

    this.finding.set(true);
    this.memberService.findCandidate(this.projectId(), username).subscribe({
      next: (user) => {
        this.candidate.set(user);
        this.finding.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.finding.set(false);
        if (e.status === 404) {
          this.fail('username', 'Пользователь не найден');
        } else if (e.status === 409) {
          this.fail('username', 'Пользователь уже участвует в проекте');
        } else {
          this.fail(
            'username',
            (e.error as ApiError | null)?.message ?? 'Не удалось выполнить поиск',
          );
        }
      },
    });
  }

  submit(event: Event): void {
    event.preventDefault();
    const user = this.candidate();
    if (!user) return;

    const role = this.role();
    if (!role) {
      this.fail('role', 'Не выбрана роль');
      return;
    }

    this.clearError();
    this.saving.set(true);

    this.memberService.addMember(this.projectId(), { username: user.username, role }).subscribe({
      next: (member) => {
        this.saving.set(false);
        this.added.emit(member);
        this.closed.emit();
      },
      error: (e: HttpErrorResponse) => {
        this.saving.set(false);
        const message = (e.error as ApiError | null)?.message ?? 'Не удалось добавить участника';
        if (e.status === 404 || e.status === 409) {
          this.candidate.set(null);
          this.fail('username', message);
        } else if (e.status === 400) {
          this.fail('role', message);
        } else {
          this.fail(null, message);
        }
      },
    });
  }
}
