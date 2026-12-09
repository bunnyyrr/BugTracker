import { BugCard } from './bug';

export type ReleaseStatus = 'PLANNED' | 'RELEASED';

export const RELEASE_STATUS_LABELS: Record<ReleaseStatus, string> = {
  PLANNED: 'Запланирован',
  RELEASED: 'Выпущен',
};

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

export interface ReleaseDetails extends Release {
  bugs: BugCard[];
}

export interface PublishPreview {
  unclosedBugs: BugCard[];
  nextRelease: Release | null;
}

export interface CreateReleaseRequest {
  name: string;
  plannedDate: string;
}

export interface ChangePlannedDateRequest {
  plannedDate: string;
}

export interface ReleaseBugsRequest {
  bugIds: number[];
}
