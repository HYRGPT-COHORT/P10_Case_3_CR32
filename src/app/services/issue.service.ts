import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Issue } from '../models/issue';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class IssueService {

  constructor(private http: HttpClient) {}

  private API="/api/issues";

  getIssuesByProject(projectId: number): Observable<Issue[]> {
    return this.http.get<Issue[]>(
      `${this.API}/project/${projectId}`
    );
  }
  getIssueById(issueId: number): Observable<Issue> {
    return this.http.get<Issue>(`${this.API}/${issueId}`);
  }
  createIssue(payload: Partial<Issue>): Observable<Issue> {
    return this.http.post<Issue>(
      `${this.API}`,
      payload
    );
  }
   updateIssue(issueId: number, payload: Partial<Issue>): Observable<Issue> {
    return this.http.put<Issue>(`${this.API}/${issueId}`, payload);
  }
  getIssuesByUserId(userId: number): Observable<Issue[]> {
  return this.http.get<Issue[]>(
    `${this.API}/user/${userId}/issues`
  );
} 
getIssuesByAssigneeId(assigneeId: number): Observable<Issue[]> {
  return this.http.get<Issue[]>(
    `${this.API}/assignee/${assigneeId}`
  );
} 
}
