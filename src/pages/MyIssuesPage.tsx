import React, { useMemo, useState } from 'react';
import { CheckSquare, Plus } from 'lucide-react';
import { useTrinex } from '../context/TrinexContext';
import { IssueListTable } from '../components/issues/IssueListTable';
import { EmptyState } from '../components/ui/Primitives';
import { cn, isIssueDueSoon, isIssueOverdue } from '../services/utils';

type MyTab = 'assigned' | 'created' | 'due_soon' | 'overdue' | 'completed';

export function MyIssuesPage() {
  const { issues, currentUser, setCreateIssueOpen } = useTrinex();
  const [tab, setTab] = useState<MyTab>('assigned');

  const buckets = useMemo(() => {
    const uid = currentUser?.id;
    if (!uid) return { assigned: [], created: [], due_soon: [], overdue: [], completed: [] };
    return {
      assigned: issues.filter((i) => i.assigneeId === uid && i.status !== 'Done' && i.status !== 'Cancelled'),
      created: issues.filter((i) => i.creatorId === uid),
      due_soon: issues.filter((i) => i.assigneeId === uid && isIssueDueSoon(i, 7)),
      overdue: issues.filter((i) => i.assigneeId === uid && isIssueOverdue(i)),
      completed: issues.filter((i) => i.assigneeId === uid && i.status === 'Done'),
    };
  }, [issues, currentUser]);

  const activeList = buckets[tab];

  const tabs: Array<{ key: MyTab; label: string; count: number }> = [
    { key: 'assigned', label: 'Assigned to me', count: buckets.assigned.length },
    { key: 'created', label: 'Created by me', count: buckets.created.length },
    { key: 'due_soon', label: 'Due soon', count: buckets.due_soon.length },
    { key: 'overdue', label: 'Overdue', count: buckets.overdue.length },
    { key: 'completed', label: 'Completed', count: buckets.completed.length },
  ];

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            My Issues
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Focus on work assigned to you, created by you, or approaching its deadline.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateIssueOpen(true)}
          className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New issue</span>
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-1 border-b border-slate-200 dark:border-slate-800">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              'inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors whitespace-nowrap',
              tab === t.key
                ? 'border-blue-600 text-slate-900 dark:border-blue-400 dark:text-slate-100'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            )}
          >
            <span>{t.label}</span>
            <span className="font-mono text-[11px] tabular-nums text-slate-400">{t.count}</span>
          </button>
        ))}
      </div>

      <div className="mt-5">
        {activeList.length === 0 ? (
          <EmptyState
            icon={<CheckSquare className="h-5 w-5" />}
            title="Nothing in this queue"
            description="Issues matching this personal filter will appear here automatically."
          />
        ) : (
          <IssueListTable issues={activeList} showExport />
        )}
      </div>
    </div>
  );
}
