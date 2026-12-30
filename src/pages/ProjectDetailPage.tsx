import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Kanban, List, Trash2 } from 'lucide-react';
import { useTrinex } from '../context/TrinexContext';
import { Avatar, ConfirmDialog, EmptyState, projectStatusTextClass } from '../components/ui/Primitives';
import { ProjectIcon } from '../components/ui/ProjectIcon';
import { KanbanBoard } from '../components/issues/KanbanBoard';
import { IssueListTable } from '../components/issues/IssueListTable';
import { cn, formatRelativeTime, formatShortDate } from '../services/utils';
import { PROJECT_STATUSES, type ProjectStatus } from '../types';

export function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const {
    projects,
    issues,
    activity,
    getMemberById,
    updateProject,
    deleteProject,
    setCreateIssueOpen,
  } = useTrinex();

  const [tab, setTab] = useState<'list' | 'board' | 'activity'>('list');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const project = projects.find((p) => p.id === projectId);

  const projectIssues = useMemo(
    () => issues.filter((i) => i.projectId === projectId),
    [issues, projectId]
  );

  const projectActivity = useMemo(
    () => activity.filter((a) => a.projectId === projectId),
    [activity, projectId]
  );

  if (!project) {
    return (
      <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6">
        <EmptyState
          icon={<ArrowLeft className="h-5 w-5" />}
          title="Project not found"
          description="This project may have been removed or belongs to another workspace."
          action={
            <Link
              to="/projects"
              className="rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-blue-600"
            >
              Back to projects
            </Link>
          }
        />
      </div>
    );
  }

  const lead = getMemberById(project.leadId);
  const nonCancelled = projectIssues.filter((i) => i.status !== 'Cancelled');
  const completedCount = nonCancelled.filter((i) => i.status === 'Done').length;
  const pct =
    nonCancelled.length === 0
      ? project.status === 'Completed'
        ? 100
        : 0
      : Math.round((completedCount / nonCancelled.length) * 100);

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Projects</span>
      </Link>

      {/* Header */}
      <div className="mt-4 flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-start sm:justify-between dark:border-slate-800">
        <div className="flex min-w-0 items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <ProjectIcon name={project.icon} color={project.color} className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              {project.name}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
              {project.description || 'No description added yet.'}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span className={cn('font-medium', projectStatusTextClass(project.status))}>
                {project.status}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                {lead && <Avatar name={lead.name} src={lead.avatarUrl} size="xs" />}
                <span>Lead: {lead?.name ?? 'Unassigned'}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {formatShortDate(project.startDate)} – {formatShortDate(project.targetDate)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <select
            aria-label="Update project status"
            value={project.status}
            onChange={(e) => updateProject(project.id, { status: e.target.value as ProjectStatus })}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setCreateIssueOpen(true, { projectId: project.id })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add issue</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            aria-label="Delete project"
            className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Progress Strip */}
      <div className="mt-5 flex items-center gap-4">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${pct}%`, backgroundColor: project.color }}
          />
        </div>
        <span className="shrink-0 font-mono text-xs font-medium tabular-nums text-slate-600 dark:text-slate-300">
          {completedCount} of {nonCancelled.length} completed ({pct}%)
        </span>
      </div>

      {/* View Switch Tabs */}
      <div className="mt-6 flex items-center gap-1 border-b border-slate-200 dark:border-slate-800">
        {[
          { key: 'list', label: 'List', icon: List },
          { key: 'board', label: 'Board', icon: Kanban },
          { key: 'activity', label: 'Activity', icon: null },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key as 'list' | 'board' | 'activity')}
              className={cn(
                'inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors',
                tab === item.key
                  ? 'border-blue-600 text-slate-900 dark:border-blue-400 dark:text-slate-100'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              )}
            >
              {Icon && <Icon className="h-3.5 w-3.5" />}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        {tab === 'list' &&
          (projectIssues.length === 0 ? (
            <EmptyState
              icon={<Plus className="h-5 w-5" />}
              title="No issues in this project"
              description="Add your first issue to start tracking delivery progress."
              action={
                <button
                  type="button"
                  onClick={() => setCreateIssueOpen(true, { projectId: project.id })}
                  className="rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-blue-600"
                >
                  Create issue
                </button>
              }
            />
          ) : (
            <IssueListTable issues={projectIssues} showExport />
          ))}

        {tab === 'board' && <KanbanBoard issues={projectIssues} defaultProjectId={project.id} />}

        {tab === 'activity' && (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 dark:border-slate-800 dark:bg-[#0F172A] dark:divide-slate-800">
            {projectActivity.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No activity recorded for this project yet.
              </p>
            ) : (
              projectActivity.map((act) => {
                const actor = getMemberById(act.actorId);
                return (
                  <div key={act.id} className="flex items-start gap-3 px-5 py-3.5">
                    <Avatar name={actor?.name ?? 'User'} src={actor?.avatarUrl} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {actor?.name ?? 'Member'}
                        </span>{' '}
                        {act.summary}
                      </p>
                      {act.detail && (
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{act.detail}</p>
                      )}
                      <p className="mt-1 text-[11px] tabular-nums text-slate-400">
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

      <ConfirmDialog
        open={confirmDelete}
        title={`Delete "${project.name}"?`}
        message="Linked issues remain in your workspace and can be reassigned to another project."
        confirmLabel="Delete project"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteProject(project.id);
          navigate('/projects', { replace: true });
        }}
      />
    </div>
  );
}
