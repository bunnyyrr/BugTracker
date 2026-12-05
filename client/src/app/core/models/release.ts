export type ReleaseStatus = 'PLANNED' | 'RELEASED';

export interface Release {
  id: number;
  projectId: number;
  name: string;
  plannedDate: string;
  status: ReleaseStatus;
}

export interface ReleaseSummary {
  id: number;
  name: string;
  plannedDate: string;
  status: ReleaseStatus;
  bugCount: number;
  closedBugCount: number;
}

export interface CreateReleaseRequest {
  name: string;
  plannedDate: string;
}
