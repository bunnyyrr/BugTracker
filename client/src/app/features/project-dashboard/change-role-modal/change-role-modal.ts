import { Component, computed, inject, input, output, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../shared/components/modal/modal';
import { MemberService } from '../../../core/member.service';
import { Member } from '../../../core/models/member';
import { Role, ROLE_LABELS } from '../../../core/models/project';
import { ApiError } from '../../../core/models/api';
import { FormAlert} from '../../../shared/components/form-alert/form-alert';

@Component({
  selector: 'app-change-role-modal',
  imports: [Modal, FormAlert],
  templateUrl: './change-role-modal.html',
  styleUrl: './change-role-modal.scss',
})
export class ChangeRoleModal {
  private memberService = inject(MemberService);

  projectId = input.required<number>();
  member = input.required<Member>();
  closed = output<void>();
  changed = output<Member>();

  readonly roles: Role[] = ['TEAM_LEAD', 'DEVELOPER', 'TESTER'];
  readonly labels = ROLE_LABELS;

  private picked = signal<Role | null>(null);
  selected = computed(() => this.picked() ?? this.member().role);

  saving = signal(false);
  error = signal<string | null>(null);

  pick(role: Role): void {
    this.picked.set(role);
    this.error.set(null);
  }

  submit(event: Event): void {
    event.preventDefault();
    const role = this.selected();

    if (role === this.member().role) {
      this.closed.emit();
      return;
    }

    this.saving.set(true);
    this.error.set(null);

    this.memberService.changeRole(this.projectId(), this.member().userId, { role }).subscribe({
      next: (updated) => {
        this.saving.set(false);
        this.changed.emit(updated);
        this.closed.emit();
      },
      error: (e: HttpErrorResponse) => {
        this.saving.set(false);
        const message = (e.error as ApiError | null)?.message;
        this.error.set(
          message ??
            (e.status === 409 ? 'Нельзя оставить проект без тимлида' : 'Не удалось изменить роль'),
        );
      },
    });
  }
}
