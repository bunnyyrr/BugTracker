import { User } from './user';
import { Role } from './project';

export type BugPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type BugStatus = 'NEW' | 'IN_PROGRESS' | 'IN_REVIEW' | 'CLOSED';
export type BugFilter = 'ACTUAL' | 'MINE' | 'CLOSED';

export const PRIORITY_LABELS: Record<BugPriority, string> = {
  LOW: 'Низкий',
  MEDIUM: 'Средний',
  HIGH: 'Высокий',
  CRITICAL: 'Критический',
};

export const STATUS_LABELS: Record<BugStatus, string> = {
  NEW: 'Новый',
  IN_PROGRESS: 'В работе',
  IN_REVIEW: 'На проверке',
  CLOSED: 'Закрыт',
};

export type BugLinkType = 'COMMIT' | 'MERGE_REQUEST';
export type BugHistoryEvent =
  | 'CREATED'
  | 'TAKEN_IN_WORK'
  | 'ABANDONED'
  | 'ASSIGNEE_RELEASED'
  | 'SUBMITTED_FOR_REVIEW'
  | 'RETURNED_TO_WORK'
  | 'CLOSED'
  | 'RELEASE_CHANGED';

export interface BugCard {
  id: number;
  title: string;
  priority: BugPriority;
  status: BugStatus;
  assignee?: User | null;
  deadline?: string | null;
  createdAt: string;
}

export interface BugPage {
  items: BugCard[];
  page: number;
  pageSize: number;
  total: number;
}

export interface Bug {
  id: number;
  projectId: number;
  title: string;
  priority: BugPriority;
  status: BugStatus;
  description: string;
  stepsToReproduce: string;
  expectedResult?: string | null;
  actualResult?: string | null;
  createdAt: string;
  author: User;
  assignee?: User | null;
  release?: { id: number; name: string; plannedDate: string } | null;
  deadline?: string | null;
}

export interface CreateBugRequest {
  title: string;
  priority: BugPriority;
  description: string;
  stepsToReproduce: string;
  expectedResult?: string;
  actualResult?: string;
  files: File[];
}

export interface Attachment {
  id: number;
  fileName: string;
  contentType: string;
  sizeBytes: number;
}

export interface BugLink {
  id: number;
  type: BugLinkType;
  url: string;
}

export interface BugComment {
  id: number;
  author: User;
  text: string;
  createdAt: string;
  attachments: Attachment[];
}

export interface BugHistoryItem {
  id: number;
  changedAt: string;
  actor: User;
  event: BugHistoryEvent;
  field?: string | null;
  oldValue?: string | null;
  newValue?: string | null;
}

export interface BugDetails extends Bug {
  myRole: Role;
  attachments: Attachment[];
  links: BugLink[];
  comments: BugComment[];
  history: BugHistoryItem[];
}

export interface SubmitBugRequest {
  urls: string[];
}

export interface CloseBugRequest {
  comment?: string;
}

export interface ReturnBugRequest {
  comment: string;
}
