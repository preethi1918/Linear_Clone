export type ThemePreference = 'light' | 'dark' | 'system';

export type MemberRole = 'Owner' | 'Admin' | 'Member';

export type ProjectStatus = 'Planned' | 'In Progress' | 'Completed' | 'Cancelled';

export type IssueStatus = 'Backlog' | 'Todo' | 'In Progress' | 'Done' | 'Cancelled';

export type IssuePriority = 'Urgent' | 'High' | 'Medium' | 'Low' | 'No Priority';

export type CycleStatus = 'Upcoming' | 'Active' | 'Completed';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  passwordHash?: string; // Local-only credential verification (salted base64 digest)
  avatarUrl?: string;
  title?: string;
  createdAt: string;
  preferences: {
    compactList: boolean;
    showCompletedInBoards: boolean;
    notifyAssignments: boolean;
    notifyComments: boolean;
    notifyDueSoon: boolean;
  };
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  keyPrefix: string; // e.g., "TRI"
  description: string;
  logoColor: string;
  issueCounter: number;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
}

export interface WorkspaceMember {
  id: string; // matches userId
  workspaceId: string;
  userId: string;
  name: string;
  email: string;
  avatarUrl?: string;
  title?: string;
  role: MemberRole;
  joinedAt: string;
}

export interface Label {
  id: string;
  workspaceId: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface Project {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  icon: string; // lucide icon key
  color: string;
  leadId: string;
  status: ProjectStatus;
  startDate: string; // ISO yyyy-MM-dd
  targetDate: string; // ISO yyyy-MM-dd
  createdAt: string;
  updatedAt: string;
}

export interface Cycle {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  startDate: string; // ISO yyyy-MM-dd
  endDate: string; // ISO yyyy-MM-dd
  createdAt: string;
  updatedAt: string;
}

export interface Issue {
  id: string;
  identifier: string; // e.g. TRI-001
  workspaceId: string;
  title: string;
  description: string;
  projectId: string | null;
  cycleId: string | null;
  status: IssueStatus;
  priority: IssuePriority;
  assigneeId: string | null;
  creatorId: string;
  labelIds: string[];
  dueDate: string | null; // ISO yyyy-MM-dd
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface IssueComment {
  id: string;
  workspaceId: string;
  issueId: string;
  authorId: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export type ActivityType =
  | 'issue_created'
  | 'issue_updated'
  | 'status_changed'
  | 'priority_changed'
  | 'assignee_changed'
  | 'comment_added'
  | 'project_created'
  | 'project_updated'
  | 'cycle_created'
  | 'member_added';

export interface ActivityEntry {
  id: string;
  workspaceId: string;
  issueId?: string;
  projectId?: string;
  actorId: string;
  type: ActivityType;
  summary: string;
  detail?: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  workspaceId: string;
  recipientId: string;
  actorId: string;
  issueId?: string;
  type: 'assignment' | 'update' | 'comment' | 'due_soon';
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface IssueFilters {
  search: string;
  statuses: IssueStatus[];
  priorities: IssuePriority[];
  assigneeIds: string[];
  projectIds: string[];
  labelIds: string[];
  cycleIds: string[];
  dueFilter: 'all' | 'overdue' | 'due_soon' | 'has_due' | 'no_due';
}

export interface TrinexDatabase {
  version: number;
  users: UserProfile[];
  workspaces: Workspace[];
  members: WorkspaceMember[];
  projects: Project[];
  issues: Issue[];
  cycles: Cycle[];
  labels: Label[];
  comments: IssueComment[];
  activity: ActivityEntry[];
  notifications: NotificationItem[];
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'default' | 'success' | 'error' | 'warning';
}

export const ISSUE_STATUSES: IssueStatus[] = [
  'Backlog',
  'Todo',
  'In Progress',
  'Done',
  'Cancelled',
];

export const ISSUE_PRIORITIES: IssuePriority[] = [
  'Urgent',
  'High',
  'Medium',
  'Low',
  'No Priority',
];

export const PROJECT_STATUSES: ProjectStatus[] = [
  'Planned',
  'In Progress',
  'Completed',
  'Cancelled',
];
