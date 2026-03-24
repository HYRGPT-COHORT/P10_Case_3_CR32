import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IssueService } from '../../services/issue.service';

@Component({
  selector: 'app-assignee-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './assignee-dashboard.component.html',
  styleUrl: './assignee-dashboard.component.css'
})
export class AssigneeDashboardComponent implements OnInit {

  user: any;
  issues: any[] = [];

  searchText: string = '';

  constructor(
    private issueService: IssueService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Get logged user
    this.user = JSON.parse(localStorage.getItem('user') || '{}');

    this.loadIssues();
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

  loadIssues() {
  this.issueService.getIssuesByAssigneeId(this.user.userId).subscribe({
    next: (res) => {
      this.issues = res.map(issue => ({
        id: issue.issueId,
        title: issue.summary,
        description: issue.description,
        createdDate: issue.createdOn,
        priority: issue.priority,
        status: this.mapStatus(issue.status),
        assigneeName: this.user.name,
        assigneeProfile: this.user.profile
      }));
    },
    error: (err) => console.error(err)
  });
}

  filteredIssues(status: string) {
  let regex = new RegExp(this.searchText, 'i');

  return this.issues.filter(issue =>
    issue.status === status &&
    (
      regex.test(issue.title || '') ||
      regex.test(issue.description || '')
    )
  );
}
openIssue(issueId: number) {
  this.router.navigate(['/assignee-issue-details', issueId]);
}

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
  clearSearch(): void {
  this.searchText = '';
}
}