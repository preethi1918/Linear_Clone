import React, { useMemo, useState } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, Download } from 'lucide-react';
import { useTrinex } from '../../context/TrinexContext';
import { Avatar, PriorityIcon, StatusIcon } from '../ui/Primitives';
import type { Issue } from '../../types';
import { cn, formatShortDate, isIssueOverdue, PRIORITY_ORDER, STATUS_ORDER } from '../../services/utils';

type SortKey = 'identifier' | 'title' | 'status' | 'priority' | 'dueDate';

export function IssueListTable({ issues, showExport = false }: { issues: Issue[]; showExport?: boolean }) {
  const { getMemberById, getProjectById, setSelectedIssueId } = useTrinex();
  const [sortKey, setSortKey] = useState<SortKey>('status');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const sorted = useMemo(() => {
    const arr = [...issues];
    const mult = sortDir === 'asc' ? 1 : -1;
    arr.sort((a, b) => {
      switch (sortKey) {
        case 'identifier':
          return a.identifier.localeCompare(b.identifier) * mult;
        case 'title':
          return a.title.localeCompare(b.title) * mult;
        case 'status':
          return (STATUS_ORDER[a.status] - STATUS_ORDER[b.status]) * mult;
        case 'priority':
          return (PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]) * mult;
        case 'dueDate': {
          const da = a.dueDate ?? '9999-12-31';
          const db = b.dueDate ?? '9999-12-31';
          return da.localeCompare(db) * mult;
        }
      }
    });
    return arr;
  }, [issues, sortKey, sortDir]);

  const exportCsv = () => {
    const headers = ['ID', 'Title', 'Status', 'Priority', 'Assignee', 'Project', 'Due Date'];
    const rows = sorted.map((i) => [
      i.identifier,
      `"${i.title.replace(/"/g, '""')}"`,
      i.status,
      i.priority,
      getMemberById(i.assigneeId)?.name ?? 'Unassigned',
      getProjectById(i.projectId)?.name ?? '',
      i.dueDate ?? '',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'linear-clone-issues.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ArrowUpDown className="h-3 w-3 text-slate-400" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-blue-600 dark:text-blue-400" />
    ) : (
      <ArrowDown className="h-3 w-3 text-blue-600 dark:text-blue-400" />
    );
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]">
      {showExport && (
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-slate-800">
          <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
            Showing {sorted.length} {sorted.length === 1 ? 'issue' : 'issues'}
          </span>
          <button
            type="button"
            onClick={exportCsv}
            disabled={sorted.length === 0}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      )}

      {/* Desktop & Tablet Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
              <th className="w-24 px-4 py-2.5">
                <button type="button" onClick={() => toggleSort('identifier')} className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100">
                  ID <SortIcon col="identifier" />
                </button>
              </th>
              <th className="px-4 py-2.5">
                <button type="button" onClick={() => toggleSort('title')} className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100">
                  Title <SortIcon col="title" />
                </button>
              </th>
              <th className="w-32 px-4 py-2.5">
                <button type="button" onClick={() => toggleSort('status')} className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100">
                  Status <SortIcon col="status" />
                </button>
              </th>
              <th className="w-28 px-4 py-2.5">
                <button type="button" onClick={() => toggleSort('priority')} className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100">
                  Priority <SortIcon col="priority" />
                </button>
              </th>
              <th className="w-40 px-4 py-2.5">Assignee</th>
              <th className="w-44 px-4 py-2.5">Project</th>
              <th className="w-32 px-4 py-2.5 text-right">
                <button type="button" onClick={() => toggleSort('dueDate')} className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100">
                  Due <SortIcon col="dueDate" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {sorted.map((issue) => {
              const assignee = getMemberById(issue.assigneeId);
              const project = getProjectById(issue.projectId);
              const overdue = isIssueOverdue(issue);
              return (
                <tr
                  key={issue.id}
                  onClick={() => setSelectedIssueId(issue.id)}
                  className="cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <td className="px-4 py-2.5 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {issue.identifier}
                  </td>
                  <td className="max-w-md px-4 py-2.5">
                    <span className="block truncate text-[13px] font-medium text-slate-900 dark:text-slate-100">
                      {issue.title}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-700 whitespace-nowrap dark:text-slate-300">
                      <StatusIcon status={issue.status} className="h-3.5 w-3.5" />
                      <span>{issue.status}</span>
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 whitespace-nowrap dark:text-slate-300">
                      <PriorityIcon priority={issue.priority} className="h-3.5 w-3.5" />
                      <span>{issue.priority}</span>
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    {assignee ? (
                      <span className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                        <Avatar name={assignee.name} src={assignee.avatarUrl} size="xs" />
                        <span className="truncate">{assignee.name}</span>
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">Unassigned</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="block truncate text-xs text-slate-600 dark:text-slate-400">
                      {project?.name ?? '—'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <span
                      className={cn(
                        'text-xs tabular-nums whitespace-nowrap',
                        overdue ? 'font-medium text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
                      )}
                    >
                      {formatShortDate(issue.dueDate)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
        {sorted.map((issue) => {
          const assignee = getMemberById(issue.assigneeId);
          const overdue = isIssueOverdue(issue);
          return (
            <button
              key={issue.id}
              type="button"
              onClick={() => setSelectedIssueId(issue.id)}
              className="flex w-full flex-col gap-2 px-4 py-3.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                  <StatusIcon status={issue.status} className="h-3.5 w-3.5" />
                  {issue.identifier}
                </span>
                <PriorityIcon priority={issue.priority} className="h-3.5 w-3.5" />
              </div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{issue.title}</p>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  {assignee && <Avatar name={assignee.name} src={assignee.avatarUrl} size="xs" />}
                  <span>{assignee?.name ?? 'Unassigned'}</span>
                </span>
                <span className={cn('tabular-nums', overdue && 'font-medium text-rose-600 dark:text-rose-400')}>
                  {formatShortDate(issue.dueDate)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
