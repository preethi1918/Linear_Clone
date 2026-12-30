import { format, formatDistanceToNow, isAfter, isBefore, parseISO, startOfDay, addDays } from 'date-fns';
import type { Cycle, CycleStatus, Issue, IssueFilters, IssuePriority, IssueStatus } from '../types';

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'workspace';
}

export function deriveKeyPrefix(name: string): string {
  const letters = name.replace(/[^a-zA-Z]/g, '').toUpperCase();
  return (letters.slice(0, 3) || 'TRX').padEnd(3, 'X');
}

export function formatIssueIdentifier(prefix: string, num: number): string {
  return `${prefix}-${String(num).padStart(3, '0')}`;
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return 'No date';
  try {
    return format(parseISO(iso), 'MMM d, yyyy');
  } catch {
    return iso;
  }
}

export function formatCompactDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  try {
    return format(parseISO(iso), 'MMM d');
  } catch {
    return iso;
  }
}

export function formatRelativeTime(iso: string): string {
  try {
    return formatDistanceToNow(parseISO(iso), { addSuffix: true });
  } catch {
    return 'just now';
  }
}

export function isIssueOverdue(issue: Issue): boolean {
  if (!issue.dueDate || issue.status === 'Done' || issue.status === 'Cancelled') {
    return false;
  }
  try {
    const due = startOfDay(parseISO(issue.dueDate));
    const today = startOfDay(new Date());
    return isBefore(due, today);
  } catch {
    return false;
  }
}

export function isIssueDueSoon(issue: Issue, days = 7): boolean {
  if (!issue.dueDate || issue.status === 'Done' || issue.status === 'Cancelled') {
    return false;
  }
  try {
    const due = startOfDay(parseISO(issue.dueDate));
    const today = startOfDay(new Date());
    const limit = addDays(today, days);
    return !isBefore(due, today) && !isAfter(due, limit);
  } catch {
    return false;
  }
}

export function getCycleStatus(cycle: Cycle): CycleStatus {
  try {
    const today = startOfDay(new Date());
    const start = startOfDay(parseISO(cycle.startDate));
    const end = startOfDay(parseISO(cycle.endDate));
    if (isBefore(end, today)) return 'Completed';
    if (isAfter(start, today)) return 'Upcoming';
    return 'Active';
  } catch {
    return 'Upcoming';
  }
}

export const PRIORITY_ORDER: Record<IssuePriority, number> = {
  Urgent: 0,
  High: 1,
  Medium: 2,
  Low: 3,
  'No Priority': 4,
};

export const STATUS_ORDER: Record<IssueStatus, number> = {
  'In Progress': 0,
  Todo: 1,
  Backlog: 2,
  Done: 3,
  Cancelled: 4,
};

export const DEFAULT_FILTERS: IssueFilters = {
  search: '',
  statuses: [],
  priorities: [],
  assigneeIds: [],
  projectIds: [],
  labelIds: [],
  cycleIds: [],
  dueFilter: 'all',
};

export function hasActiveFilters(filters: IssueFilters): boolean {
  return (
    filters.search.trim().length > 0 ||
    filters.statuses.length > 0 ||
    filters.priorities.length > 0 ||
    filters.assigneeIds.length > 0 ||
    filters.projectIds.length > 0 ||
    filters.labelIds.length > 0 ||
    filters.cycleIds.length > 0 ||
    filters.dueFilter !== 'all'
  );
}

export function filterIssues(issues: Issue[], filters: IssueFilters): Issue[] {
  const q = filters.search.trim().toLowerCase();
  return issues.filter((issue) => {
    if (q) {
      const hay = `${issue.identifier} ${issue.title} ${issue.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (filters.statuses.length > 0 && !filters.statuses.includes(issue.status)) {
      return false;
    }
    if (filters.priorities.length > 0 && !filters.priorities.includes(issue.priority)) {
      return false;
    }
    if (filters.assigneeIds.length > 0) {
      const target = issue.assigneeId ?? 'unassigned';
      if (!filters.assigneeIds.includes(target)) return false;
    }
    if (filters.projectIds.length > 0) {
      const target = issue.projectId ?? 'none';
      if (!filters.projectIds.includes(target)) return false;
    }
    if (filters.labelIds.length > 0) {
      const matchesAny = filters.labelIds.some((lid) => issue.labelIds.includes(lid));
      if (!matchesAny) return false;
    }
    if (filters.cycleIds.length > 0) {
      const target = issue.cycleId ?? 'none';
      if (!filters.cycleIds.includes(target)) return false;
    }
    if (filters.dueFilter === 'overdue' && !isIssueOverdue(issue)) return false;
    if (filters.dueFilter === 'due_soon' && !isIssueDueSoon(issue)) return false;
    if (filters.dueFilter === 'has_due' && !issue.dueDate) return false;
    if (filters.dueFilter === 'no_due' && issue.dueDate) return false;
    return true;
  });
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export async function hashPassword(password: string, salt = 'trinex_local_v1'): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const data = new TextEncoder().encode(input);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const bytes = Array.from(new Uint8Array(hashBuffer));
    return bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Deterministic non-crypto fallback for restricted origins
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fb_${(h >>> 0).toString(16)}`;
}
