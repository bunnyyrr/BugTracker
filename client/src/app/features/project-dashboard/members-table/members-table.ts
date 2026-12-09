import { Component, OnInit, inject, input, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MemberService } from '../../../core/member.service';
import { UserService } from '../../../core/user.service';
import { Member } from '../../../core/models/member';
import { RoleBadge } from '../../../shared/components/role-badge/role-badge';
import { getHue, getInitials } from '../../../shared/utils/avatar';
import { AddMemberModal } from '../add-member-modal/add-member-modal';
import { ChangeRoleModal } from '../change-role-modal/change-role-modal';
import { AlertModal } from '../../../shared/components/alert-modal/alert-modal';
import { ConfirmModal } from '../../../shared/components/confirm-modal/confirm-modal';

@Component({
  selector: 'app-members-table',
  standalone: true,
  imports: [RoleBadge, AddMemberModal, ChangeRoleModal, AlertModal, ConfirmModal],
  templateUrl: './members-table.html',
  styleUrl: './members-table.scss',
})
export class MembersTable implements OnInit {
  private memberService = inject(MemberService);
  private userService = inject(UserService);

  projectId = input.required<number>();
  canManage = input(false);

  members = signal<Member[]>([]);
  myId = signal<number | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  addOpen = signal(false);
  roleTarget = signal<Member | null>(null);
  deleteTarget = signal<Member | null>(null);
  deleting = signal(false);
  notice = signal<{ title: string; text: string; highlight?: string } | null>(null);

  confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target) return;

    this.deleting.set(true);
    this.memberService.removeMember(this.projectId(), target.userId).subscribe({
      next: () => {
        this.members.update((list) => list.filter((m) => m.userId !== target.userId));
        this.deleting.set(false);
        this.deleteTarget.set(null);
      },
      error: (e: HttpErrorResponse) => {
        this.deleting.set(false);
        this.deleteTarget.set(null);

        if (e.status === 409) {
          this.notice.set({
            title: 'Удалить участника нельзя',
            highlight: target.username,
            text: '- единственный тимлид проекта. Сначала назначьте тимлидом другого участника.',
          });
        } else {
          this.notice.set({
            title: 'Не удалось удалить участника',
            text: e.error?.message ?? 'Попробуйте ещё раз',
          });
        }
      },
    });
  }

  onRoleChanged(updated: Member): void {
    this.members.update((list) => list.map((m) => (m.userId === updated.userId ? updated : m)));
  }

  onAdded(member: Member): void {
    this.members.update((list) => [...list, member]);
  }

  ngOnInit(): void {
    this.memberService.getMembers(this.projectId()).subscribe({
      next: (members) => {
        this.members.set(members);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(e.error?.message ?? 'Не удалось загрузить участников');
        this.loading.set(false);
      },
    });

    this.userService.getMe().subscribe({
      next: (user) => this.myId.set(user.id),
      error: () => {},
    });
  }

  readonly initials = getInitials;
  readonly hue = getHue;
}
