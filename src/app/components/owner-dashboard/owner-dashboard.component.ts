import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../services/project.service';
import { Project } from '../../models/project';
import { IssueService } from '../../services/issue.service';
import { Issue } from '../../models/issue';
import { UserService } from '../../services/user.service';  
import { CreateProjectComponent } from './create-project/create-project.component';
import { CreateIssueComponent } from './create-issue/create-issue.component';
import { IssueDetailsComponent } from './issue-details/issue-details.component';
import { EditIssueComponent } from './edit-issue/edit-issue.component';

@Component({
  selector: 'app-owner-dashboard',
  standalone: true,
  imports: [CommonModule,FormsModule,CreateProjectComponent,CreateIssueComponent,IssueDetailsComponent,EditIssueComponent],
  templateUrl: './owner-dashboard.component.html',
  styleUrls: ['./owner-dashboard.component.css']
})
export class OwnerDashboardComponent {
  
  user: any;
  section: string = 'dashboard';
  projects: Project[] = [];
  selectedProject?: Project;
  searchText: string = '';
  issues: Issue[] = [];
  todo: Issue[] = [];
  development: Issue[] = [];
  testing: Issue[] = [];
  completed: Issue[] = [];
  filterAssignee: string = '';
  filterPriority: string = 'ALL';
  users: any[] = [];
  selectedAssignee: string = '';
  projectAssignees: any[] = [];

  private userById = new Map<number, any>();
  selectedIssueId?: number;

  constructor(private projectService: ProjectService, private issueService: IssueService, private userService: UserService) {}

  ngOnInit() {
    this.user = JSON.parse(localStorage.getItem('user') || '{}');
    console.log('logged user:',this.user)
    this.loadProjects();
    this.loadUsers();
  }
  loadProjects() {
    this.projectService.getProjectsByOwner(this.user.userId).subscribe({
      next: (res) => {
        this.projects = res;
        if (this.projects.length > 0) {
          this.selectedProject = this.projects[0];
          this.loadIssues();
        }
      },
      error: (err) => {
        console.error('Error fetching projects:', err);
      }
    });
  }
   loadUsers() {
  this.userService.getAllUsers().subscribe({
    next: (res: any[]) => {
      const allUsers = res ?? [];
      this.users = allUsers.filter((u: any) =>
        String(u.role || '').trim().toUpperCase() === 'ASSIGNEE'
      );
      this.userById.clear();
      for (const u of allUsers) {
        const rawId = (u.userId ?? u.id ?? u.userID ?? u.user_id);
        const id = Number(rawId);
        if (!Number.isNaN(id)) this.userById.set(id, u);
      }

      console.log('userById size:', this.userById.size);
      this.applyFilters();
    },
    error: (err: any) => console.error(err)
  });
}

  loadIssues() {
    if (!this.selectedProject) return;
    this.issueService.getIssuesByProject(this.selectedProject.projectId).subscribe({
      next: (res) => {
        console.log('Issues:', res);
        this.issues = res;
        this.updateProjectAssignees();
        this.applyFilters();
      },
      error: (err) => {
        console.error('Error fetching issues:', err);
      }
    });
  }
  updateProjectAssignees() {
    const uniqueAssigneeIds = new Set<number>();
    
    this.issues.forEach(issue => {
      if (issue.assigneeId != null) {
        uniqueAssigneeIds.add(Number(issue.assigneeId));
      }
    });
    
    this.projectAssignees = this.users.filter(user => 
      uniqueAssigneeIds.has(Number(user.userId))
    );
    
    console.log('Project assignees:', this.projectAssignees);
  }
  applyFilters() {

  let filtered = [...this.issues];
  if (this.searchText && this.searchText.trim() !== '') {
    const search = this.searchText.toLowerCase();

    filtered = filtered.filter(i =>
      (i.summary && i.summary.toLowerCase().includes(search)) ||
      (i.description && i.description.toLowerCase().includes(search))
    );
  }

  // FIXED PRIORITY
  if (this.filterPriority !== 'ALL') {
    filtered = filtered.filter(i => i.priority === this.filterPriority);
  }

  // FIXED ASSIGNEE 
  if (this.selectedAssignee) {
    filtered = filtered.filter(i =>
      i.assigneeId === Number(this.selectedAssignee)
    );
  }

  this.todo = filtered.filter(i => i.status === 'OPEN');
  this.development = filtered.filter(i => i.status === 'IN_PROGRESS');
  this.testing = filtered.filter(i => i.status === 'RESOLVED');
  this.completed = filtered.filter(i => i.status === 'CLOSED');
}
onProjectCreated() {
    setTimeout(() => {
    this.loadProjects();
    this.section = 'dashboard';
  }, 500);
  }
  
  onCreateProjectCancel() {
    this.section = 'dashboard';
  }
  onIssueCreated(issue:Issue) {
  this.selectedIssueId = issue.issueId;
  this.section = 'issueDetails';
  this.loadIssues();
}

onCreateIssueCancel() {
  this.section = 'dashboard';
}

onIssueCardClick(issue: Issue) {
  this.selectedIssueId = issue.issueId;
  this.section = 'issueDetails';
}

onBackToBoard() {
  this.selectedIssueId = undefined;
  this.section = 'dashboard';
}

onEditIssue(issueId: number) {
  this.selectedIssueId = issueId;
  this.section = 'editIssue';
}

onIssueSaved(updatedIssue: Issue) {
  console.log('Issue updated:', updatedIssue);
  this.loadIssues();
  this.selectedIssueId = undefined;
  this.section = 'dashboard';
}

onEditIssueCancelled() {
  this.section = 'issueDetails';
}

deleteProjectFromList(projectId: number) {

  const confirmDelete = confirm('Are you sure you want to delete this project?');
  if (!confirmDelete) return;

  this.projectService.deleteProject(projectId).subscribe({
    next: () => {

      // remove project from UI
      this.projects = this.projects.filter(p => p.projectId !== projectId);

      // reset dashboard selection if needed
      if (this.selectedProject?.projectId === projectId) {
        this.selectedProject = this.projects.length > 0 ? this.projects[0] : undefined;
        this.loadIssues();
      }

      alert('Project deleted successfully');
    },
    error: (err) => {
      console.error(err);
      alert('Failed to delete project');
    }
  });
}

  // Search button click
  //onSearch() {
    //console.log('Search:', this.searchText);
    //this.applyFilters();
  //}
  // Assignee helpers (name + photo)
  getAssignee(issue: Issue) {
    const id = issue.assigneeId == null ? null : Number(issue.assigneeId);
    return id == null ? null : (this.userById.get(id) ?? null);
  }

  getAssigneeName(issue: Issue): string {
    return this.getAssignee(issue)?.name ?? 'Unassigned';
  }

  getAssigneePhoto(issue: Issue): string {
    return this.getAssignee(issue)?.profile || 'https://via.placeholder.com/40';
  }

  // Priority badge
  priorityBadgeClass(p: string): string {
    switch (p) {
      case 'HIGH': return 'bg-danger';
      case 'MEDIUM': return 'bg-warning text-dark';
      case 'LOW': return 'bg-success';
      default: return 'bg-secondary';
    }
  }

  trackByIssueId(_idx: number, issue: Issue) {
    return issue.issueId;
  }

  // Logout
  logout() {
    localStorage.clear();
    location.href = '/login';
  }

  
}

