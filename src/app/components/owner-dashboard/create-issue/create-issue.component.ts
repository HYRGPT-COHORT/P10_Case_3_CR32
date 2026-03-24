import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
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
import { ProjectService } from '../../../services/project.service';

import { Issue } from '../../../models/issue';
import { Project } from '../../../models/project';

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
  selector: 'app-create-issue',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-issue.component.html',
  styleUrls: ['./create-issue.component.css']
})
export class CreateIssueComponent implements OnInit {
  @Input() defaultProjectId?: number;
  @Output() issueCreated = new EventEmitter<Issue>();    
  @Output() cancelClicked = new EventEmitter<void>();

  user: any;

  projects: Project[] = [];
  assignees: any[] = [];

  isSubmitting = false;
  serverError = '';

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

  private readonly summaryPattern = /^[A-Za-z0-9\s\-\/\|,\.]+$/;

  form!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private issueService: IssueService,
    private userService: UserService,
    private projectService: ProjectService
  ) {
    this.form = this.fb.group({
      summary: ['', [Validators.required, Validators.maxLength(150), Validators.pattern(this.summaryPattern)]],
      type: ['', [Validators.required]],
      projectId: [null as any, [Validators.required]],
      description: ['', [Validators.maxLength(500)]],
      priority: ['', [Validators.required]],
      assigneeId: [null as any, [Validators.required]],
      tags: ['', [Validators.maxLength(100)]],
      storyPoints: [null as any, [primeNumberValidator]],
      sprint: ['', [positiveIntegerStringValidator]]
    });
  }

  ngOnInit(): void {
    this.user = JSON.parse(localStorage.getItem('user') || '{}');
    this.loadProjects();
    this.loadAssignees();
  }

  private loadProjects(): void {
    const ownerId = Number(this.user?.userId);
    if (!ownerId) return;

    this.projectService.getProjectsByOwner(ownerId).subscribe({
      next: (res) => {
        this.projects = res ?? [];
        const preferred =
          (this.defaultProjectId && this.projects.find(p => p.projectId === this.defaultProjectId)) ||
          this.projects[0];
        if (preferred) this.form.patchValue({ projectId: preferred.projectId });
      }
    });
  }

  private loadAssignees(): void {
    this.userService.getAllUsers().subscribe({
      next: (res: any[]) => {
        const all = res ?? [];
        this.assignees = all.filter(u => String(u.role || '').trim().toUpperCase() === 'ASSIGNEE');
      }
    });
  }

  reset(): void {
    this.serverError = '';
    this.form.reset();
    if (this.defaultProjectId) this.form.patchValue({ projectId: this.defaultProjectId });
  }

  cancel(): void {
    this.cancelClicked.emit();
  }

  submit(): void {
    this.serverError = '';
    this.form.markAllAsTouched();
    if (this.form.invalid || this.isSubmitting) return;

    const now = new Date();
    const payload: Partial<Issue> = {
      summary: String(this.form.value['summary'] || '').trim(),
      type: String(this.form.value['type']),
      projectId: Number(this.form.value['projectId']),
      description: String(this.form.value['description'] || '').trim() || undefined,
      priority: String(this.form.value['priority']),
      assigneeId: Number(this.form.value['assigneeId']),
      tags: String(this.form.value['tags'] || '').trim() || undefined,
      storyPoints:
        this.form.value['storyPoints'] === null || this.form.value['storyPoints'] === ''
          ? undefined
          : Number(this.form.value['storyPoints']),
      sprint: String(this.form.value['sprint'] || '').trim(),

      createdBy: Number(this.user?.userId),
      createdOn: toYyyyMmDd(now),
      lastUpdatedOn: toYyyyMmDd(now),
      status: 'OPEN'
    };

    this.isSubmitting = true;
    this.issueService.createIssue(payload)
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: (saved) => this.issueCreated.emit(saved),  
        error: (err) => {
          this.serverError =
            err?.error?.message ||
            (typeof err?.error === 'string' ? err.error : '') ||
            err?.message ||
            'Failed to create issue.';
        }
      });
  }

  c(name: string) {
    return this.form.get(name)!;
  }
}
