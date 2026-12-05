import { Component, OnInit, inject, input, signal } from '@angular/core';
import { MemberService } from '../../../core/member.service';
import { UserService } from '../../../core/user.service';
import { Member } from '../../../core/models/member';
import { RoleBadge } from '../../../shared/role-badge/role-badge';
import { getHue, getInitials } from '../../../shared/avatar';
import { AddMemberModal } from '../add-member-modal/add-member-modal';
import { ChangeRoleModal } from '../change-role-modal/change-role-modal';

@Component({
  selector: 'app-members-table',
  standalone: true,
  imports: [RoleBadge, AddMemberModal, ChangeRoleModal],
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
