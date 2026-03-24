import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IssueService } from '../../../services/issue.service';

@Component({
  selector: 'app-assignee-issue-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './assignee-issue-details.component.html',
  styleUrl: './assignee-issue-details.component.css'
})
export class AssigneeIssueDetailsComponent implements OnInit {
  issueId!: number;
  issue: any;

  selectedStatus: string = '';
  isChanged: boolean = false;
  statusList = ['TODO', 'DEVELOPMENT', 'TESTING', 'COMPLETED'];
  user: any;
  assignedIssuesCount = 0;
  successMessage = '';
  errorMessage = '';
  constructor(
    private route: ActivatedRoute,
    private issueService: IssueService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.user = JSON.parse(localStorage.getItem('user') || '{}');

    this.issueId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadIssue();

    this.loadAssignedIssuesCount();
  }

  loadIssue() {
    this.issueService.getIssueById(this.issueId).subscribe({
      next: (res) => {
        this.issue = res;
        this.selectedStatus = this.mapStatusToUI(res.status);
      },
      error: (err) => console.error(err)
    });
  }

  loadAssignedIssuesCount() {
    if (!this.user?.userId) return;

    this.issueService.getIssuesByUserId(this.user.userId).subscribe({
      next: (res) => (this.assignedIssuesCount = Array.isArray(res) ? res.length : 0),
      error: (err) => console.error(err)
    });
  }

  mapStatusToUI(status: string): string {
    switch (status) {
      case 'OPEN': return 'TODO';
      case 'IN_PROGRESS': return 'DEVELOPMENT';
      case 'RESOLVED': return 'TESTING';
      case 'CLOSED': return 'COMPLETED';
      default: return status;
    }
  }

  mapStatusToBackend(status: string): string {
    switch (status) {
      case 'TODO': return 'OPEN';
      case 'DEVELOPMENT': return 'IN_PROGRESS';
      case 'TESTING': return 'RESOLVED';
      case 'COMPLETED': return 'CLOSED';
      default: return status;
    }
  }

  onStatusChange() {
    this.isChanged = true;
  }

  saveUpdates() {
  const updatedPayload = {
    ...this.issue,
    status: this.mapStatusToBackend(this.selectedStatus)
  };

  this.issueService.updateIssue(this.issueId, updatedPayload).subscribe({
    next: () => {
      this.successMessage = 'Status updated successfully';
      this.errorMessage = '';
      this.isChanged = false;

      this.loadIssue();

      // auto hide after 3 seconds
      setTimeout(() => this.successMessage = '', 3000);
    },
    error: (err) => {
      this.errorMessage = 'Failed to update status';
      this.successMessage = '';

      setTimeout(() => this.errorMessage = '', 3000);
      console.error(err);
    }
  });

}
  goBack() {
    this.router.navigate(['/assignee-dashboard']);
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}
