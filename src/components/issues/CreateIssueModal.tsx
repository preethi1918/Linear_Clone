import React, { useEffect, useState } from 'react';
import { useTrinex } from '../../context/TrinexContext';
import { Modal } from '../ui/Primitives';
import { ISSUE_PRIORITIES, ISSUE_STATUSES, type IssuePriority, type IssueStatus } from '../../types';
import { cn } from '../../services/utils';

export function CreateIssueModal() {
  const {
    isCreateIssueOpen,
    setCreateIssueOpen,
    createIssueDefaults,
    createIssue,
    projects,
    cycles,
    members,
    labels,
    createLabel,
    activeWorkspace,
  } = useTrinex();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<IssueStatus>('Todo');
  const [priority, setPriority] = useState<IssuePriority>('Medium');
  const [projectId, setProjectId] = useState<string>('');
  const [cycleId, setCycleId] = useState<string>('');
  const [assigneeId, setAssigneeId] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [newLabelName, setNewLabelName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isCreateIssueOpen) {
      setTitle('');
      setDescription('');
      setStatus(createIssueDefaults.status ?? 'Todo');
      setPriority(createIssueDefaults.priority ?? 'Medium');
      setProjectId(createIssueDefaults.projectId ?? '');
      setCycleId(createIssueDefaults.cycleId ?? '');
      setAssigneeId('');
      setDueDate('');
      setSelectedLabels([]);
      setNewLabelName('');
      setError(null);
    }
  }, [isCreateIssueOpen, createIssueDefaults]);

  const toggleLabel = (id: string) => {
    setSelectedLabels((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAddLabel = () => {
    if (!newLabelName.trim()) return;
    const palette = ['#2563EB', '#4F46E5', '#0D9488', '#D97706', '#DC2626', '#475569'];
    const created = createLabel(newLabelName.trim(), palette[labels.length % palette.length]);
    if (created) {
      setSelectedLabels((prev) => (prev.includes(created.id) ? prev : [...prev, created.id]));
      setNewLabelName('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) {
      setError('Please enter a concise issue title.');
      return;
    }
    createIssue({
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      projectId: projectId || null,
      cycleId: cycleId || null,
      assigneeId: assigneeId || null,
      dueDate: dueDate || null,
      labelIds: selectedLabels,
    });
    setCreateIssueOpen(false);
  };

  const selectClass =
    'w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  return (
    <Modal
      open={isCreateIssueOpen}
      onClose={() => setCreateIssueOpen(false)}
      title="New issue"
      description={activeWorkspace ? `Will be assigned the next ${activeWorkspace.keyPrefix} identifier.` : undefined}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </p>
        )}

        <div>
          <input
            type="text"
            autoFocus
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Issue title"
            className="w-full border-0 bg-transparent px-0 py-1 font-display text-lg font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add context, acceptance criteria, or implementation notes..."
            className="mt-2 w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as IssueStatus)} className={selectClass}>
              {ISSUE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as IssuePriority)}
              className={selectClass}
            >
              {ISSUE_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">Assignee</label>
            <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} className={selectClass}>
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.userId} value={m.userId}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">Project</label>
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className={selectClass}>
              <option value="">No project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">Cycle</label>
            <select value={cycleId} onChange={(e) => setCycleId(e.target.value)} className={selectClass}>
              <option value="">No cycle</option>
              {cycles.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">Due date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={selectClass}
            />
          </div>
        </div>

        {/* Labels */}
        <div>
          <label className="mb-1.5 block text-[11px] font-medium text-slate-500 dark:text-slate-400">Labels</label>
          <div className="flex flex-wrap items-center gap-1.5">
            {labels.map((lbl) => {
              const active = selectedLabels.includes(lbl.id);
              return (
                <button
                  key={lbl.id}
                  type="button"
                  onClick={() => toggleLabel(lbl.id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                    active
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300'
                  )}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: lbl.color }} />
                  <span>{lbl.name}</span>
                </button>
              );
            })}
            <div className="flex items-center gap-1">
              <input
                type="text"
                value={newLabelName}
                onChange={(e) => setNewLabelName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddLabel();
                  }
                }}
                placeholder="+ Label"
                className="w-24 rounded-md border border-dashed border-slate-300 bg-transparent px-2 py-1 text-xs text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:text-slate-200"
              />
              {newLabelName.trim() && (
                <button
                  type="button"
                  onClick={handleAddLabel}
                  className="rounded-md bg-slate-900 px-2 py-1 text-[11px] font-medium text-white dark:bg-blue-600"
                >
                  Add
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setCreateIssueOpen(false)}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            Create issue
          </button>
        </div>
      </form>
    </Modal>
  );
}
