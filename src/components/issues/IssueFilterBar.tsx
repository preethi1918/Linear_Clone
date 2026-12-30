import React from 'react';
import { Search, X } from 'lucide-react';
import { useTrinex } from '../../context/TrinexContext';
import { ISSUE_PRIORITIES, ISSUE_STATUSES, type IssueFilters, type IssuePriority, type IssueStatus } from '../../types';
import { hasActiveFilters } from '../../services/utils';

export function IssueFilterBar({
  filters,
  onChange,
  onReset,
  hideProjectFilter = false,
  hideCycleFilter = false,
}: {
  filters: IssueFilters;
  onChange: (next: IssueFilters) => void;
  onReset: () => void;
  hideProjectFilter?: boolean;
  hideCycleFilter?: boolean;
}) {
  const { members, projects, labels, cycles } = useTrinex();
  const active = hasActiveFilters(filters);

  const selectClass =
    'rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-[180px] flex-1 sm:max-w-[260px]">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          placeholder="Filter issues..."
          className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
      </div>

      <select
        aria-label="Filter by status"
        value={filters.statuses[0] ?? ''}
        onChange={(e) =>
          onChange({ ...filters, statuses: e.target.value ? [e.target.value as IssueStatus] : [] })
        }
        className={selectClass}
      >
        <option value="">All statuses</option>
        {ISSUE_STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by priority"
        value={filters.priorities[0] ?? ''}
        onChange={(e) =>
          onChange({ ...filters, priorities: e.target.value ? [e.target.value as IssuePriority] : [] })
        }
        className={selectClass}
      >
        <option value="">All priorities</option>
        {ISSUE_PRIORITIES.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by assignee"
        value={filters.assigneeIds[0] ?? ''}
        onChange={(e) =>
          onChange({ ...filters, assigneeIds: e.target.value ? [e.target.value] : [] })
        }
        className={selectClass}
      >
        <option value="">All assignees</option>
        <option value="unassigned">Unassigned</option>
        {members.map((m) => (
          <option key={m.userId} value={m.userId}>
            {m.name}
          </option>
        ))}
      </select>

      {!hideProjectFilter && (
        <select
          aria-label="Filter by project"
          value={filters.projectIds[0] ?? ''}
          onChange={(e) =>
            onChange({ ...filters, projectIds: e.target.value ? [e.target.value] : [] })
          }
          className={selectClass}
        >
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      )}

      {!hideCycleFilter && cycles.length > 0 && (
        <select
          aria-label="Filter by cycle"
          value={filters.cycleIds[0] ?? ''}
          onChange={(e) =>
            onChange({ ...filters, cycleIds: e.target.value ? [e.target.value] : [] })
          }
          className={selectClass}
        >
          <option value="">All cycles</option>
          {cycles.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      )}

      <select
        aria-label="Filter by label"
        value={filters.labelIds[0] ?? ''}
        onChange={(e) =>
          onChange({ ...filters, labelIds: e.target.value ? [e.target.value] : [] })
        }
        className={selectClass}
      >
        <option value="">All labels</option>
        {labels.map((l) => (
          <option key={l.id} value={l.id}>
            {l.name}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by due date"
        value={filters.dueFilter}
        onChange={(e) =>
          onChange({ ...filters, dueFilter: e.target.value as IssueFilters['dueFilter'] })
        }
        className={selectClass}
      >
        <option value="all">Any due date</option>
        <option value="overdue">Overdue</option>
        <option value="due_soon">Due soon (7d)</option>
        <option value="has_due">Has due date</option>
        <option value="no_due">No due date</option>
      </select>

      {active && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 whitespace-nowrap"
        >
          <X className="h-3.5 w-3.5" />
          <span>Clear</span>
        </button>
      )}
    </div>
  );
}
