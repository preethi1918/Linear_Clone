import React, { useMemo, useState } from 'react';
import { Kanban, List, Plus, SearchX } from 'lucide-react';
import { useTrinex } from '../context/TrinexContext';
import { IssueFilterBar } from '../components/issues/IssueFilterBar';
import { KanbanBoard } from '../components/issues/KanbanBoard';
import { IssueListTable } from '../components/issues/IssueListTable';
import { EmptyState } from '../components/ui/Primitives';
import { cn, DEFAULT_FILTERS, filterIssues } from '../services/utils';

export function ViewsPage() {
  const { issues, filters, setFilters, resetFilters, setCreateIssueOpen, currentUser } = useTrinex();
  const [mode, setMode] = useState<'board' | 'list'>('board');

  const filteredIssues = useMemo(() => filterIssues(issues, filters), [issues, filters]);

  const applyPreset = (preset: 'all' | 'urgent' | 'mine' | 'overdue' | 'unassigned') => {
    switch (preset) {
      case 'all':
        resetFilters();
        break;
      case 'urgent':
        setFilters({ ...DEFAULT_FILTERS, priorities: ['Urgent', 'High'] });
        break;
      case 'mine':
        setFilters({ ...DEFAULT_FILTERS, assigneeIds: currentUser ? [currentUser.id] : [] });
        break;
      case 'overdue':
        setFilters({ ...DEFAULT_FILTERS, dueFilter: 'overdue' });
        break;
      case 'unassigned':
        setFilters({ ...DEFAULT_FILTERS, assigneeIds: ['unassigned'] });
        break;
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Views
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Organize issues across Kanban workflow columns or a sortable table.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setMode('board')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                mode === 'board'
                  ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              )}
            >
              <Kanban className="h-3.5 w-3.5" />
              <span>Board</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('list')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                mode === 'list'
                  ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              )}
            >
              <List className="h-3.5 w-3.5" />
              <span>List</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCreateIssueOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New issue</span>
          </button>
        </div>
      </div>

      {/* Saved View Presets */}
      <div className="mt-5 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
        {[
          { key: 'all', label: 'All issues' },
          { key: 'mine', label: 'Assigned to me' },
          { key: 'urgent', label: 'Urgent & high' },
          { key: 'overdue', label: 'Overdue' },
          { key: 'unassigned', label: 'Unassigned' },
        ].map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => applyPreset(p.key as 'all' | 'urgent' | 'mine' | 'overdue' | 'unassigned')}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-slate-100 whitespace-nowrap"
          >
            {p.label}
          </button>
        ))}
        <span className="ml-auto font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {filteredIssues.length} of {issues.length} issues
        </span>
      </div>

      {/* Filter Bar */}
      <div className="mt-4">
        <IssueFilterBar filters={filters} onChange={setFilters} onReset={resetFilters} />
      </div>

      {/* Content */}
      <div className="mt-5">
        {filteredIssues.length === 0 ? (
          <EmptyState
            icon={<SearchX className="h-5 w-5" />}
            title="No issues match your filters"
            description="Try adjusting your search query or clearing active filters to view workspace issues."
            action={
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                Clear filters
              </button>
            }
          />
        ) : mode === 'board' ? (
          <KanbanBoard issues={filteredIssues} />
        ) : (
          <IssueListTable issues={filteredIssues} showExport />
        )}
      </div>
    </div>
  );
}
