import {
  Component,
  ElementRef,
  OnInit,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, forkJoin, switchMap } from 'rxjs';
import { BugService } from '../../../core/bug.service';
import { ProjectService } from '../../../core/project.service';
import { UserService } from '../../../core/user.service';
import {
  Attachment,
  BugDetails,
  BugHistoryEvent,
  BugHistoryItem,
  BugLinkType,
} from '../../../core/models/bug';
import { Project } from '../../../core/models/project';
import { User } from '../../../core/models/user';
import { PriorityBadge } from '../../../shared/components/priority-badge/priority-badge';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge';
import { ConfirmModal } from '../../../shared/components/confirm-modal/confirm-modal';
import { AbandonBugModal } from './abandon-bug-modal/abandon-bug-modal';
import { SubmitReviewModal } from './submit-review-modal/submit-review-modal';
import { DecisionModal } from './decision-modal/decision-modal';
import { UserAvatar } from '../../../shared/components/user-avatar/user-avatar';
import { apiErrorMessage } from '../../../shared/utils/http';
import { formatFileSize, mergeFiles } from '../../../shared/utils/files';
import { FormAlert } from '../../../shared/components/form-alert/form-alert';

const EVENT_LABELS: Record<BugHistoryEvent, { other: string; self: string }> = {
  CREATED: { other: 'создал баг', self: 'создали баг' },
  TAKEN_IN_WORK: { other: 'взял баг в работу', self: 'взяли баг в работу' },
  ABANDONED: { other: 'отказался от бага', self: 'отказались от бага' },
  ASSIGNEE_RELEASED: {
    other: 'Исполнитель снят с бага, баг возвращён в статус «Новый»',
    self: 'Исполнитель снят с бага, баг возвращён в статус «Новый»',
  },
  SUBMITTED_FOR_REVIEW: { other: 'передал баг на проверку', self: 'передали баг на проверку' },
  RETURNED_TO_WORK: { other: 'вернул баг на доработку', self: 'вернули баг на доработку' },
  CLOSED: { other: 'закрыл баг', self: 'закрыли баг' },
  RELEASE_CHANGED: { other: 'изменил релиз', self: 'изменили релиз' },
};

const LINK_LABELS: Record<BugLinkType, string> = {
  COMMIT: 'Коммит',
  MERGE_REQUEST: 'MR',
};

@Component({
  imports: [
    DatePipe,
    NgTemplateOutlet,
    RouterLink,
    PriorityBadge,
    StatusBadge,
    ConfirmModal,
    AbandonBugModal,
    SubmitReviewModal,
    DecisionModal,
    UserAvatar,
    FormAlert,
  ],
  selector: 'app-bug-page',
  styleUrl: './bug-page.scss',
  templateUrl: './bug-page.html',
})
export class BugPage implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private bugService = inject(BugService);
  private projectService = inject(ProjectService);
  private userService = inject(UserService);

  private readonly bugId = Number(this.route.snapshot.paramMap.get('id'));

  bug = signal<BugDetails | null>(null);
  project = signal<Project | null>(null);
  me = signal<User | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  actionError = signal<string | null>(null);
  abandonOpen = signal(false);
  deleteOpen = signal(false);
  deleting = signal(false);
  submitOpen = signal(false);
  decideOpen = signal(false);
  taking = signal(false);

  readonly linkLabels = LINK_LABELS;
  readonly isSystem = (item: BugHistoryItem) => item.event === 'ASSIGNEE_RELEASED';

  readonly actions = computed(() => {
    const bug = this.bug();
    const me = this.me();
    if (!bug || !me) return null;

    const isLead = bug.myRole === 'TEAM_LEAD';
    const isDeveloper = bug.myRole === 'DEVELOPER';
    const isTester = bug.myRole === 'TESTER';
    const isAuthor = bug.author.id === me.id;
    const isAssignee = bug.assignee?.id === me.id;

    const canDecide = bug.status === 'IN_REVIEW' && (isLead || (isTester && isAuthor));

    return {
      take: bug.status === 'NEW' && (isDeveloper || isLead),
      abandon: bug.status === 'IN_PROGRESS' && isAssignee,
      submit: bug.status === 'IN_PROGRESS' && isAssignee,
      decide: canDecide,
      remove: bug.status !== 'CLOSED' && (isLead || (isTester && isAuthor)),
      waitingForReview: bug.status === 'IN_REVIEW' && isAssignee && !canDecide,
    };
  });

  commentsList = viewChild<ElementRef<HTMLElement>>('commentsList');
  historyList = viewChild<ElementRef<HTMLElement>>('historyList');
  commentText = signal('');
  commentFiles = signal<File[]>([]);
  commentError = signal<string | null>(null);
  sending = signal(false);
  readonly canSend = computed(() => !!this.commentText().trim() && !this.sending());

  constructor() {
    effect(() => {
      this.bug();
      const lists = [this.historyList(), this.commentsList()];
      setTimeout(() => {
        for (const list of lists) {
          const el = list?.nativeElement;
          if (el) el.scrollTop = el.scrollHeight;
        }
      });
    });
  }

  ngOnInit(): void {
    this.bugService
      .getBug(this.bugId)
      .pipe(
        switchMap((bug) => {
          this.bug.set(bug);
          return forkJoin({
            project: this.projectService.getProject(bug.projectId),
            me: this.userService.getMe(),
          });
        }),
      )
      .subscribe({
        next: ({ project, me }) => {
          this.project.set(project);
          this.me.set(me);
          this.loading.set(false);
        },
        error: (e) => {
          this.error.set(apiErrorMessage(e, 'Не удалось загрузить баг'));
          this.loading.set(false);
        },
      });
  }

  reload(): void {
    this.bugService.getBug(this.bugId).subscribe({
      next: (bug) => this.bug.set(bug),
      error: (e) => this.actionError.set(apiErrorMessage(e, 'Не удалось обновить баг')),
    });
  }

  confirmDelete(): void {
    const bug = this.bug();
    if (!bug || this.deleting()) return;

    this.deleting.set(true);
    this.actionError.set(null);

    this.bugService
      .deleteBug(this.bugId)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.deleteOpen.set(false);
          this.router.navigate(['/projects', bug.projectId]);
        },
        error: (e) => {
          this.deleteOpen.set(false);
          this.actionError.set(apiErrorMessage(e, 'Не удалось удалить баг'));
        },
      });
  }

  closeDelete(): void {
    if (this.deleting()) return;
    this.deleteOpen.set(false);
  }

  download(attachment: Attachment): void {
    this.bugService.getAttachment(attachment.id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = attachment.fileName;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url));
      },
      error: () => this.actionError.set('Не удалось скачать файл'),
    });
  }

  readonly formatFileSize = formatFileSize;

  isMe(user: User): boolean {
    return user.id === this.me()?.id;
  }

  name(user: User): string {
    return this.isMe(user) ? 'Вы' : user.username;
  }

  describe(item: BugHistoryItem): string {
    const self = this.isMe(item.actor);

    if (item.event === 'RELEASE_CHANGED') {
      if (item.oldValue && item.newValue) {
        return `${self ? 'перенесли' : 'перенёс'} баг из релиза ${item.oldValue} в релиз ${item.newValue}`;
      }
      if (item.newValue) return `${self ? 'добавили' : 'добавил'} баг в релиз ${item.newValue}`;
      if (item.oldValue) return `${self ? 'убрали' : 'убрал'} баг из релиза ${item.oldValue}`;
    }

    const label = EVENT_LABELS[item.event];
    return self ? label.self : label.other;
  }

  hasChange(item: BugHistoryItem): boolean {
    return item.event !== 'RELEASE_CHANGED' && !!(item.oldValue || item.newValue);
  }

  onComment(event: Event): void {
    this.commentText.set((event.target as HTMLTextAreaElement).value);
  }

  onFiles(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    if (files?.length) {
      this.commentFiles.update((current) => mergeFiles(current, files));
      this.commentError.set(null);
    }
    input.value = '';
  }

  removeFile(index: number): void {
    this.commentFiles.update((list) => list.filter((_, i) => i !== index));
    this.commentError.set(null);
  }

  sendComment(): void {
    if (!this.canSend()) return;

    this.sending.set(true);
    this.commentError.set(null);

    this.bugService
      .addComment(this.bugId, this.commentText().trim(), this.commentFiles())
      .subscribe({
        next: (comment) => {
          this.bug.update((b) => (b ? { ...b, comments: [...b.comments, comment] } : b));
          this.commentText.set('');
          this.commentFiles.set([]);
          this.sending.set(false);
        },
        error: (e) => {
          this.sending.set(false);
          this.commentError.set(
            apiErrorMessage(
              e,
              e.status === 413
                ? 'Файл слишком большой или превышен общий размер загрузки. Лимит запроса - 10 МБ.'
                : 'Не удалось отправить комментарий',
            ),
          );
        },
      });
  }

  takeInWork(): void {
    if (this.taking()) return;

    this.taking.set(true);
    this.actionError.set(null);

    this.bugService
      .takeInWork(this.bugId)
      .pipe(finalize(() => this.taking.set(false)))
      .subscribe({
        next: () => this.reload(),
        error: (e) => {
          this.actionError.set(apiErrorMessage(e, 'Не удалось взять баг в работу'));
          if (e.status === 409) this.reload();
        },
      });
  }
}
