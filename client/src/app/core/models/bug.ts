import { User } from './user';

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
