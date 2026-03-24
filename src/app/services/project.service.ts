import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Project } from '../models/project';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {

  constructor(private http: HttpClient) {}

  private API="/api/projects";

  // Get projects by ownerId
  getProjectsByOwner(ownerId: number): Observable<Project[]> {
    return this.http.get<Project[]>(
      `${this.API}/owner/${ownerId}`
    );
  }
  createProject(project: any) {
  return this.http.post(
    `${this.API}`,
    project
  );
}
deleteProject(projectId: number) {
  return this.http.delete(
    `${this.API}/${projectId}`,
        {responseType: 'text'}
  );
}     
}