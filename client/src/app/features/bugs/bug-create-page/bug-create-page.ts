import { Component, ElementRef, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { BugService } from '../../../core/bug.service';
import { ProjectService } from '../../../core/project.service';
import { BugPriority, PRIORITY_LABELS } from '../../../core/models/bug';
import { Project } from '../../../core/models/project';
import { ApiError } from '../../../core/models/api';
import { FormAlert} from '../../../shared/components/form-alert/form-alert';

type Field =
  'title' | 'priority' | 'description' | 'stepsToReproduce' | 'expectedResult' | 'actualResult';

const REQUIRED: Field[] = ['title', 'priority', 'description', 'stepsToReproduce'];

@Component({
  selector: 'app-bug-create-page',
  imports: [FormAlert],
  templateUrl: './bug-create-page.html',
  styleUrl: './bug-create-page.scss',
  host: { '(document:click)': 'onDocumentClick($event)' },
})
export class BugCreatePage implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projectService = inject(ProjectService);
  private bugService = inject(BugService);

  private readonly projectId = Number(this.route.snapshot.paramMap.get('id'));

  readonly priorities = (['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const).map((value) => ({
    value,
    label: PRIORITY_LABELS[value],
  }));

  selectBox = viewChild<ElementRef<HTMLElement>>('selectBox');
  open = signal(false);

  project = signal<Project | null>(null);
  loading = signal(true);
  loadError = signal<string | null>(null);

  form = signal<Record<Field, string>>({
    title: '',
    priority: '',
    description: '',
    stepsToReproduce: '',
    expectedResult: '',
    actualResult: '',
  });
  invalid = signal<Partial<Record<Field, boolean>>>({});
  files = signal<File[]>([]);
  dragging = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);

  readonly selectedPriority = computed(
    () => this.priorities.find((p) => p.value === this.form().priority) ?? null,
  );

  ngOnInit(): void {
    this.projectService.getProject(this.projectId).subscribe({
      next: (project) => {
        this.project.set(project);
        this.loading.set(false);
      },
      error: (e) => {
        this.loadError.set(e.error?.message ?? 'Не удалось загрузить проект');
        this.loading.set(false);
      },
    });
  }

  onField(field: Field, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.form.update((f) => ({ ...f, [field]: value }));
    this.invalid.update((i) => ({ ...i, [field]: false }));
    this.error.set(null);
  }

  toggle(): void {
    this.open.update((v) => !v);
  }

  pickPriority(value: BugPriority): void {
    this.form.update((f) => ({ ...f, priority: value }));
    this.invalid.update((i) => ({ ...i, priority: false }));
    this.error.set(null);
    this.open.set(false);
  }

  onDocumentClick(event: MouseEvent): void {
    const box = this.selectBox()?.nativeElement;
    if (this.open() && box && !box.contains(event.target as Node)) {
      this.open.set(false);
    }
  }

  onFiles(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.addFiles(input.files);
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    this.addFiles(event.dataTransfer?.files ?? null);
  }

  removeFile(index: number): void {
    this.files.update((list) => list.filter((_, i) => i !== index));
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} Б`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} КБ`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
  }

  submit(event: Event): void {
    event.preventDefault();
    if (this.saving()) return;

    const f = this.form();
    const invalid: Partial<Record<Field, boolean>> = {};
    for (const field of REQUIRED) {
      if (!f[field].trim()) invalid[field] = true;
    }
    if (Object.keys(invalid).length) {
      this.invalid.set(invalid);
      this.error.set('Заполните все обязательные поля');
      return;
    }

    this.error.set(null);
    this.saving.set(true);

    this.bugService
      .createBug(this.projectId, {
        title: f.title.trim(),
        priority: f.priority as BugPriority,
        description: f.description.trim(),
        stepsToReproduce: f.stepsToReproduce.trim(),
        expectedResult: f.expectedResult.trim() || undefined,
        actualResult: f.actualResult.trim() || undefined,
        files: this.files(),
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.goBack();
        },
        error: (e: HttpErrorResponse) => {
          this.saving.set(false);
          const api = e.error as ApiError | null;
          const field = api?.field as Field | undefined;
          this.invalid.set(field && field in this.form() ? { [field]: true } : {});
          this.error.set(api?.message ?? 'Не удалось создать баг');
        },
      });
  }

  goBack(): void {
    this.router.navigate(['/projects', this.projectId]);
  }

  private addFiles(list: FileList | null): void {
    if (!list?.length) return;
    const key = (f: File) => `${f.name}|${f.size}|${f.lastModified}`;
    this.files.update((current) => {
      const known = new Set(current.map(key));
      const added = [...list].filter((f) => !known.has(key(f)));
      return [...current, ...added];
    });
    this.error.set(null);
  }
}
