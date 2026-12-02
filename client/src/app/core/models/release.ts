export type ReleaseStatus = 'PLANNED' | 'RELEASED';

export interface ReleaseSummary {
  id: number;
  name: string;
  plannedDate: string;
  status: ReleaseStatus;
  bugCount: number;
  closedBugCount: number;
}
