import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { IssueService } from '../../../services/issue.service';
import { UserService } from '../../../services/user.service';
import { Issue } from '../../../models/issue';



@Component({
  selector: 'app-issue-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './issue-details.component.html',
  styleUrls: ['./issue-details.component.css']
})
export class IssueDetailsComponent implements OnChanges {
  @Input() issueId!: number;

  @Output() backToBoard = new EventEmitter<void>();
  @Output() editIssue = new EventEmitter<number>();

  issue?: Issue;

  loading = false;
  error = '';

  private userById = new Map<number, any>();

  constructor(
    private issueService: IssueService,
    private userService: UserService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['issueId'] && this.issueId) {
      this.loadUsersThenIssue();
    }
  }
  mapStatus(status: string): string {
  switch (status) {
    case 'OPEN':
      return 'TODO';
    case 'IN_PROGRESS':
      return 'DEVELOPMENT';
    case 'RESOLVED':
      return 'TESTING';
    case 'CLOSED':
      return 'COMPLETED';
    default:
      return status;
  }
}

  private loadUsersThenIssue(): void {
    this.loading = true;
    this.error = '';

    this.userService.getAllUsers().subscribe({
      next: (users: any[]) => {
        this.userById.clear();
        for (const u of (users ?? [])) {
          const id = Number(u.userId ?? u.id);
          if (!Number.isNaN(id)) this.userById.set(id, u);
        }
        this.loadIssue();
      },
      error: () => {
        this.loadIssue();
      }
    });
  }

  private loadIssue(): void {
    this.issueService.getIssueById(this.issueId).subscribe({
      next: (res) => {
        this.issue = res;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.error =
          err?.error?.message ||
          (typeof err?.error === 'string' ? err.error : '') ||
          err?.message ||
          'Failed to load issue.';
      }
    });
  }

  assigneeName(): string {
    const id = Number(this.issue?.assigneeId);
    return this.userById.get(id)?.name ?? 'Unassigned';
  }

  onBack(): void {
    this.backToBoard.emit();
  }

  onEdit(): void {
    this.editIssue.emit(this.issueId);
  }
}
