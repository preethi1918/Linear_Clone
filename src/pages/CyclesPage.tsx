import React, { useMemo, useState } from 'react';
import { addDays, format } from 'date-fns';
import { Plus, Repeat, Trash2, Pencil } from 'lucide-react';
import { useTrinex } from '../context/TrinexContext';
import { ConfirmDialog, EmptyState, Modal, StatusIcon } from '../components/ui/Primitives';
import { cn, formatShortDate, getCycleStatus } from '../services/utils';
import type { Cycle } from '../types';

export function CyclesPage() {
  const {
    cycles,
    issues,
    createCycle,
    updateCycle,
    deleteCycle,
    updateIssue,
    setSelectedIssueId,
    setCreateIssueOpen,
  } = useTrinex();

  const [selectedCycleId, setSelectedCycleId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Cycle | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Cycle | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(addDays(new Date(), 13), 'yyyy-MM-dd'));

  const categorized = useMemo(() => {
    return {
      Active: cycles.filter((c) => getCycleStatus(c) === 'Active'),
      Upcoming: cycles.filter((c) => getCycleStatus(c) === 'Upcoming'),
      Completed: cycles.filter((c) => getCycleStatus(c) === 'Completed'),
    };
  }, [cycles]);

  const activeCycle =
    cycles.find((c) => c.id === selectedCycleId) ??
    categorized.Active[0] ??
    categorized.Upcoming[0] ??
    cycles[0] ??
    null;

  const openCreate = () => {
    setEditing(null);
    setName(`Cycle ${cycles.length + 1}`);
    setDescription('');
    setStartDate(format(new Date(), 'yyyy-MM-dd'));
    setEndDate(format(addDays(new Date(), 13), 'yyyy-MM-dd'));
    setModalOpen(true);
  };

  const openEdit = (c: Cycle) => {
    setEditing(c);
    setName(c.name);
    setDescription(c.description);
    setStartDate(c.startDate);
    setEndDate(c.endDate);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editing) {
      updateCycle(editing.id, { name: name.trim(), description: description.trim(), startDate, endDate });
    } else {
      const created = createCycle({ name: name.trim(), description: description.trim(), startDate, endDate });
      if (created) setSelectedCycleId(created.id);
    }
    setModalOpen(false);
  };

  const getCycleMetrics = (c: Cycle) => {
    const list = issues.filter((i) => i.cycleId === c.id && i.status !== 'Cancelled');
    const done = list.filter((i) => i.status === 'Done').length;
    const pct = list.length === 0 ? 0 : Math.round((done / list.length) * 100);
    return { list, total: list.length, done, remaining: list.length - done, pct };
  };

  const unassignedIssues = useMemo(
    () => issues.filter((i) => !i.cycleId && i.status !== 'Done' && i.status !== 'Cancelled'),
    [issues]
  );

  const fieldClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Cycles
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Time-boxed development sprints to keep delivery focused and measurable.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New cycle</span>
        </button>
      </div>

      {cycles.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={<Repeat className="h-5 w-5" />}
            title="No cycles yet"
            description="Create your first cycle to plan sprint scope and monitor completion velocity."
            action={
              <button
                type="button"
                onClick={openCreate}
                className="rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-blue-600"
              >
                Create cycle
              </button>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Cycle List */}
          <div className="space-y-5 lg:col-span-5">
            {(['Active', 'Upcoming', 'Completed'] as const).map((group) => {
              const items = categorized[group];
              if (items.length === 0) return null;
              return (
                <div key={group}>
                  <h2 className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">{group}</h2>
                  <div className="space-y-2.5">
                    {items.map((c) => {
                      const m = getCycleMetrics(c);
                      const isSelected = activeCycle?.id === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setSelectedCycleId(c.id)}
                          className={cn(
                            'block w-full rounded-xl border p-4 text-left transition-colors',
                            isSelected
                              ? 'border-blue-600 bg-white dark:border-blue-500 dark:bg-[#111A2C]'
                              : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-slate-700'
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {c.name}
                            </p>
                            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                              {m.pct}%
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                            {formatShortDate(c.startDate)} – {formatShortDate(c.endDate)}
                          </p>
                          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full bg-blue-600 transition-all dark:bg-blue-500"
                              style={{ width: `${m.pct}%` }}
                            />
                          </div>
                          <p className="mt-2 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                            {m.done} completed · {m.remaining} remaining
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Selected Cycle Details */}
          {activeCycle && (
            <div className="lg:col-span-7">
              {(() => {
                const m = getCycleMetrics(activeCycle);
                const status = getCycleStatus(activeCycle);
                return (
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]">
                    <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-5 dark:border-slate-800">
                      <div>
                        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">{status} cycle</p>
                        <h2 className="mt-1 font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
                          {activeCycle.name}
                        </h2>
                        <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          {formatShortDate(activeCycle.startDate)} – {formatShortDate(activeCycle.endDate)}
                        </p>
                        {activeCycle.description && (
                          <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300">
                            {activeCycle.description}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(activeCycle)}
                          aria-label="Edit cycle"
                          className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(activeCycle)}
                          aria-label="Delete cycle"
                          className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Metrics */}
                    <div className="grid grid-cols-3 divide-x divide-slate-200 border-b border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                      <div className="px-5 py-3.5">
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Total scoped</p>
                        <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                          {m.total}
                        </p>
                      </div>
                      <div className="px-5 py-3.5">
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Completed</p>
                        <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                          {m.done}
                        </p>
                      </div>
                      <div className="px-5 py-3.5">
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Remaining</p>
                        <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                          {m.remaining}
                        </p>
                      </div>
                    </div>

                    {/* Cycle Issues */}
                    <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 dark:border-slate-800">
                      <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Issues in this cycle
                      </h3>
                      <button
                        type="button"
                        onClick={() => setCreateIssueOpen(true, { cycleId: activeCycle.id })}
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add new issue</span>
                      </button>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {m.list.length === 0 ? (
                        <p className="px-5 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                          No issues assigned to this cycle yet.
                        </p>
                      ) : (
                        m.list.map((issue) => (
                          <div
                            key={issue.id}
                            className="flex items-center justify-between gap-3 px-5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedIssueId(issue.id)}
                              className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                            >
                              <StatusIcon status={issue.status} className="h-3.5 w-3.5" />
                              <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                                {issue.identifier}
                              </span>
                              <span className="truncate text-[13px] font-medium text-slate-900 dark:text-slate-100">
                                {issue.title}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => updateIssue(issue.id, { cycleId: null })}
                              className="shrink-0 text-[11px] text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                            >
                              Remove
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Quick assign backlog */}
                    {unassignedIssues.length > 0 && (
                      <div className="border-t border-slate-200 bg-slate-50/60 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/40">
                        <p className="mb-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Add existing issue to cycle
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {unassignedIssues.slice(0, 5).map((issue) => (
                            <button
                              key={issue.id}
                              type="button"
                              onClick={() => updateIssue(issue.id, { cycleId: activeCycle.id })}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-blue-500 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                              <Plus className="h-3 w-3" />
                              <span className="font-mono">{issue.identifier}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit cycle' : 'Create cycle'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">Cycle name</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">Description</label>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={fieldClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">Start date</label>
              <input type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">End date</label>
              <input type="date" required value={endDate} onChange={(e) => setEndDate(e.target.value)} className={fieldClass} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-blue-600"
            >
              {editing ? 'Save cycle' : 'Create cycle'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name ?? 'cycle'}"?`}
        message="Issues in this cycle will remain in your workspace without a cycle assignment."
        confirmLabel="Delete cycle"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteCycle(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
