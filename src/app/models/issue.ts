export class Issue {
  issueId!: number;
  projectId!: number;
  assigneeId!: number;
  createdBy!: number;
  summary!: string;
  description?: string;
  type!: string;
  priority!: string;
  status!: string;
  tags?: string;
  storyPoints?: number;
  sprint?: string;
  createdOn?: string;       
  lastUpdatedOn?: string;   
}
