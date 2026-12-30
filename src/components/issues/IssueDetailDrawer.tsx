import React, { useEffect, useState } from 'react';
import { X, Copy, Trash2, Send, Clock, MessageSquare, History } from 'lucide-react';
import { useTrinex } from '../../context/TrinexContext';
import { Avatar, ConfirmDialog, PriorityIcon, StatusIcon } from '../ui/Primitives';
import { ISSUE_PRIORITIES, ISSUE_STATUSES, type IssuePriority, type IssueStatus } from '../../types';
import { cn, formatRelativeTime, formatShortDate, isIssueOverdue } from '../../services/utils';

export function IssueDetailDrawer() {
  const {
    selectedIssueId,
    setSelectedIssueId,
    issues,
    members,
    projects,
    cycles,
    labels,
    activity,
    getIssueComments,
    getMemberById,
    updateIssue,
    deleteIssue,
    duplicateIssue,
    addComment,
  } = useTrinex();

  const issue = issues.find((i) => i.id === selectedIssueId) ?? null;

  const [titleDraft, setTitleDraft] = useState('');
  const [descDraft, setDescDraft] = useState('');
  const [commentText, setCommentText] = useState('');
  const [activeTab, setActiveTab] = useState<'comments' | 'activity'>('comments');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  useEffect(() => {
    if (issue) {
      setTitleDraft(issue.title);
      setDescDraft(issue.description);
    }
  }, [issue?.id, issue?.title, issue?.description]);

  useEffect(() => {
    if (!issue) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !confirmDeleteOpen) {
        setSelectedIssueId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [issue, confirmDeleteOpen, setSelectedIssueId]);

  if (!issue) return null;

  const comments = getIssueComments(issue.id);
  const issueActivity = activity.filter((a) => a.issueId === issue.id);
  const overdue = isIssueOverdue(issue);

  const commitTitle = () => {
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== issue.title) {
      updateIssue(issue.id, { title: trimmed });
    } else {
      setTitleDraft(issue.title);
    }
  };

  const commitDesc = () => {
    if (descDraft.trim() !== issue.description) {
      updateIssue(issue.id, { description: descDraft.trim() });
    }
  };

  const toggleLabel = (labelId: string) => {
    const next = issue.labelIds.includes(labelId)
      ? issue.labelIds.filter((id) => id !== labelId)
      : [...issue.labelIds, labelId];
    updateIssue(issue.id, { labelIds: next });
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(issue.id, commentText.trim());
    setCommentText('');
  };

  const selectClass =
    'w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-slate-300 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-label={`Issue ${issue.identifier}`}>
      <div
        className="fixed inset-0 bg-slate-950/35 backdrop-blur-[1px]"
        onClick={() => setSelectedIssueId(null)}
      />

      <aside className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0F172A]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <StatusIcon status={issue.status} />
            <span className="font-mono text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
              {issue.identifier}
            </span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              /
            </span>
            <span className="truncate text-xs text-slate-500 dark:text-slate-400">
              Updated {formatRelativeTime(issue.updatedAt)}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                const copy = duplicateIssue(issue.id);
                if (copy) setSelectedIssueId(copy.id);
              }}
              title="Duplicate issue"
              className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <Copy className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              title="Delete issue"
              className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSelectedIssueId(null)}
              aria-label="Close issue panel"
              className="ml-1 rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* Editable Title */}
          <input
            type="text"
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
            }}
            aria-label="Issue title"
            className="w-full border-0 bg-transparent px-0 py-1 font-display text-xl font-semibold tracking-tight text-slate-900 focus:outline-none dark:text-slate-50"
          />

          {/* Editable Description */}
          <textarea
            rows={4}
            value={descDraft}
            onChange={(e) => setDescDraft(e.target.value)}
            onBlur={commitDesc}
            placeholder="Add a detailed description..."
            aria-label="Issue description"
            className="mt-2 w-full resize-y rounded-lg border border-transparent bg-slate-50/70 px-3 py-2.5 text-sm leading-relaxed text-slate-700 transition-colors hover:border-slate-200 focus:border-blue-600 focus:bg-white focus:outline-none dark:bg-slate-900/50 dark:text-slate-200 dark:hover:border-slate-700 dark:focus:bg-slate-900"
          />

          {/* Properties Grid */}
          <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-4 border-y border-slate-200 py-5 sm:grid-cols-3 dark:border-slate-800">
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <StatusIcon status={issue.status} className="h-3.5 w-3.5" />
                <span>Status</span>
              </label>
              <select
                value={issue.status}
                onChange={(e) => updateIssue(issue.id, { status: e.target.value as IssueStatus })}
                className={selectClass}
              >
                {ISSUE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <PriorityIcon priority={issue.priority} className="h-3.5 w-3.5" />
                <span>Priority</span>
              </label>
              <select
                value={issue.priority}
                onChange={(e) => updateIssue(issue.id, { priority: e.target.value as IssuePriority })}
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
              <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Assignee
              </label>
              <select
                value={issue.assigneeId ?? ''}
                onChange={(e) => updateIssue(issue.id, { assigneeId: e.target.value || null })}
                className={selectClass}
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Project
              </label>
              <select
                value={issue.projectId ?? ''}
                onChange={(e) => updateIssue(issue.id, { projectId: e.target.value || null })}
                className={selectClass}
              >
                <option value="">No project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Cycle
              </label>
              <select
                value={issue.cycleId ?? ''}
                onChange={(e) => updateIssue(issue.id, { cycleId: e.target.value || null })}
                className={selectClass}
              >
                <option value="">No cycle</option>
                {cycles.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Clock className="h-3 w-3" />
                <span>Due date</span>
                {overdue && <span className="text-rose-600 dark:text-rose-400">· Overdue</span>}
              </label>
              <input
                type="date"
                value={issue.dueDate ?? ''}
                onChange={(e) => updateIssue(issue.id, { dueDate: e.target.value || null })}
                className={selectClass}
              />
            </div>

            <div className="col-span-2 sm:col-span-3">
              <span className="mb-1.5 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Labels
              </span>
              <div className="flex flex-wrap gap-1.5">
                {labels.map((lbl) => {
                  const active = issue.labelIds.includes(lbl.id);
                  return (
                    <button
                      key={lbl.id}
                      type="button"
                      onClick={() => toggleLabel(lbl.id)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition-colors',
                        active
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                          : 'border-slate-200 bg-white text-slate-500 hover:text-slate-800 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400 dark:hover:text-slate-200'
                      )}
                    >
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: lbl.color }} />
                      <span>{lbl.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Metadata strip */}
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            <span>Created {formatShortDate(issue.createdAt)}</span>
            <span aria-hidden="true">·</span>
            <span>Reporter: {getMemberById(issue.creatorId)?.name ?? 'Team member'}</span>
          </div>

          {/* Comments / Activity Tabs */}
          <div className="mt-6">
            <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab('comments')}
                className={cn(
                  'inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition-colors',
                  activeTab === 'comments'
                    ? 'border-blue-600 text-slate-900 dark:border-blue-400 dark:text-slate-100'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                )}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Comments</span>
                <span className="font-mono tabular-nums text-slate-400">{comments.length}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('activity')}
                className={cn(
                  'inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition-colors',
                  activeTab === 'activity'
                    ? 'border-blue-600 text-slate-900 dark:border-blue-400 dark:text-slate-100'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                )}
              >
                <History className="h-3.5 w-3.5" />
                <span>Activity</span>
                <span className="font-mono tabular-nums text-slate-400">{issueActivity.length}</span>
              </button>
            </div>

            {activeTab === 'comments' ? (
              <div className="mt-4 space-y-4">
                {comments.length === 0 ? (
                  <p className="py-4 text-xs text-slate-500 dark:text-slate-400">
                    No comments yet. Start the discussion below.
                  </p>
                ) : (
                  comments.map((cmt) => {
                    const author = getMemberById(cmt.authorId);
                    return (
                      <div key={cmt.id} className="flex gap-3">
                        <Avatar name={author?.name ?? 'User'} src={author?.avatarUrl} size="sm" className="mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              {author?.name ?? 'Team member'}
                            </span>
                            <span className="text-slate-400 tabular-nums">
                              {formatRelativeTime(cmt.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                            {cmt.body}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}

                <form onSubmit={handleAddComment} className="pt-2">
                  <textarea
                    rows={2}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a comment..."
                    className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <div className="mt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={!commentText.trim()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-40 dark:bg-blue-600 dark:hover:bg-blue-500"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Comment</span>
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {issueActivity.length === 0 ? (
                  <p className="py-4 text-xs text-slate-500 dark:text-slate-400">No history recorded yet.</p>
                ) : (
                  issueActivity.map((act) => {
                    const actor = getMemberById(act.actorId);
                    return (
                      <div key={act.id} className="flex items-start gap-2.5 text-xs">
                        <Avatar name={actor?.name ?? 'User'} src={actor?.avatarUrl} size="xs" className="mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <p className="text-slate-700 dark:text-slate-300">
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              {actor?.name ?? 'Member'}
                            </span>{' '}
                            {act.summary}
                          </p>
                          <p className="mt-0.5 tabular-nums text-[11px] text-slate-400">
                            {formatRelativeTime(act.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      </aside>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title={`Delete ${issue.identifier}?`}
        message="This will permanently remove the issue and its comments from this workspace."
        confirmLabel="Delete issue"
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={() => {
          setConfirmDeleteOpen(false);
          deleteIssue(issue.id);
        }}
      />
    </div>
  );
}
