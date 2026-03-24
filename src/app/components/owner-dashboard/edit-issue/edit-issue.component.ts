import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { finalize } from 'rxjs/operators';

import { IssueService } from '../../../services/issue.service';
import { UserService } from '../../../services/user.service';
import { Issue } from '../../../models/issue';

type Option = { value: string; label: string };

function toYyyyMmDd(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function primeNumberValidator(control: AbstractControl): ValidationErrors | null {
  const v = control.value;
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 1) return { prime: true };
  if (n === 2) return null;
  if (n % 2 === 0) return { prime: true };
  const limit = Math.floor(Math.sqrt(n));
  for (let i = 3; i <= limit; i += 2) if (n % i === 0) return { prime: true };
  return null;
}

function positiveIntegerStringValidator(control: AbstractControl): ValidationErrors | null {
  const v = control.value;
  if (v === null || v === undefined || v === '') return null;
  return /^[1-9]\d*$/.test(String(v).trim()) ? null : { positiveInt: true };
}

@Component({
  selector: 'app-edit-issue',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './edit-issue.component.html',
  styleUrls: ['./edit-issue.component.css']
})
export class EditIssueComponent implements OnChanges {
  @Input() issueId!: number;

  @Output() saved = new EventEmitter<Issue>();
  @Output() cancelled = new EventEmitter<void>();

  isSubmitting = false;
  loading = false;
  serverError = '';

  issue?: Issue;
  assignees: any[] = [];
  successMessage = '';

  readonly typeOptions: Option[] = [
    { value: 'BUG', label: 'Bug' },
    { value: 'TASK', label: 'Task' },
    { value: 'STORY', label: 'Story' }
  ];

  readonly priorityOptions: Option[] = [
    { value: 'LOW', label: 'LOW' },
    { value: 'MEDIUM', label: 'MEDIUM' },
    { value: 'HIGH', label: 'HIGH' }
  ];

  readonly statusOptions: Option[] = [
    { value: 'OPEN', label: 'TODO' },
    { value: 'IN_PROGRESS', label: 'DEVELOPMENT' },
    { value: 'RESOLVED', label: 'TESTING' },
    { value: 'CLOSED', label: 'COMPLETED' }
  ];

  private readonly summaryPattern = /^[A-Za-z0-9\s\-\/\|,\.]+$/;

  form!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private issueService: IssueService,
    private userService: UserService
  ) {
    this.form = this.fb.group({
      summary: ['', [Validators.required, Validators.maxLength(150), Validators.pattern(this.summaryPattern)]],
      type: ['', [Validators.required]],
      description: ['', [Validators.maxLength(500)]],
      priority: ['', [Validators.required]],
      assigneeId: [null as any, [Validators.required]],
      tags: ['', [Validators.maxLength(100)]],
      storyPoints: [null as any, [primeNumberValidator]],
      sprint: ['', [positiveIntegerStringValidator]],
      status: ['', [Validators.required]]
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['issueId'] && this.issueId) {
      this.loadAssignees();
      this.loadIssue();
    }
  }

  private loadAssignees(): void {
    this.userService.getAllUsers().subscribe({
      next: (res: any[]) => {
        const all = res ?? [];
        this.assignees = all.filter(u => String(u.role || '').trim().toUpperCase() === 'ASSIGNEE');
      }
    });
  }

  private loadIssue(): void {
    this.loading = true;
    this.serverError = '';

    this.issueService.getIssueById(this.issueId).subscribe({
      next: (res) => {
        this.issue = res;
        this.form.patchValue({
          summary: res.summary,
          type: res.type,
          description: res.description ?? '',
          priority: res.priority,
          assigneeId: res.assigneeId,
          tags: res.tags ?? '',
          storyPoints: res.storyPoints ?? null,
          sprint: res.sprint ?? '',
          status: res.status
        });
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.serverError =
          err?.error?.message ||
          (typeof err?.error === 'string' ? err.error : '') ||
          err?.message ||
          'Failed to load issue.';
      }
    });
  }

  cancel(): void {
    this.cancelled.emit();
  }

  submit(): void {
    this.serverError = '';
    this.form.markAllAsTouched();
    if (this.form.invalid || this.isSubmitting || !this.issue) return;
    const now = new Date();
    const payload: Partial<Issue> = {
      issueId: this.issue.issueId,
      projectId: this.issue.projectId,
      createdBy: this.issue.createdBy,
      createdOn: this.issue.createdOn,
      summary: String(this.form.value['summary'] || '').trim(),
      type: String(this.form.value['type']),
      description: String(this.form.value['description'] || '').trim() || undefined,
      priority: String(this.form.value['priority']),
      assigneeId: Number(this.form.value['assigneeId']),
      tags: String(this.form.value['tags'] || '').trim() || undefined,
      storyPoints:
        this.form.value['storyPoints'] === null || this.form.value['storyPoints'] === ''
          ? undefined
          : Number(this.form.value['storyPoints']),
      sprint: String(this.form.value['sprint'] || '').trim() || undefined,
      status: String(this.form.value['status']),

      lastUpdatedOn: toYyyyMmDd(now)
    };

    this.isSubmitting = true;
    this.issueService.updateIssue(this.issueId, payload)
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: (updated) => {
          this.successMessage = 'Issue updated successfully!';
          setTimeout(()=>{
            this.saved.emit(updated);
          }, 3500);
        },
        error: (err) => {
          this.serverError =
            err?.error?.message ||
            (typeof err?.error === 'string' ? err.error : '') ||
            err?.message ||
            'Failed to update issue.';
        }
      });
  }

  c(name: string) {
    return this.form.get(name)!;
  }
}
