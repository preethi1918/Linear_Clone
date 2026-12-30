import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { addDays, format } from 'date-fns';
import { Plus, LayoutGrid, List, Pencil, Trash2, FolderKanban } from 'lucide-react';
import { useTrinex } from '../context/TrinexContext';
import { Avatar, ConfirmDialog, EmptyState, Modal, projectStatusTextClass } from '../components/ui/Primitives';
import { PROJECT_ICON_OPTIONS, ProjectIcon } from '../components/ui/ProjectIcon';
import { PROJECT_STATUSES, type Project, type ProjectStatus } from '../types';
import { cn, formatShortDate } from '../services/utils';

const COLOR_OPTIONS = ['#2563EB', '#4F46E5', '#0D9488', '#D97706', '#DC2626', '#475569'];

export function ProjectsPage() {
  const {
    projects,
    issues,
    members,
    currentUser,
    getMemberById,
    createProject,
    updateProject,
    deleteProject,
  } = useTrinex();

  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('layout');
  const [color, setColor] = useState('#2563EB');
  const [leadId, setLeadId] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('Planned');
  const [startDate, setStartDate] = useState('');
  const [targetDate, setTargetDate] = useState('');

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setIcon('layout');
    setColor('#2563EB');
    setLeadId(currentUser?.id ?? members[0]?.userId ?? '');
    setStatus('Planned');
    setStartDate(format(new Date(), 'yyyy-MM-dd'));
    setTargetDate(format(addDays(new Date(), 30), 'yyyy-MM-dd'));
    setModalOpen(true);
  };

  const openEdit = (p: Project) => {
    setEditing(p);
    setName(p.name);
    setDescription(p.description);
    setIcon(p.icon);
    setColor(p.color);
    setLeadId(p.leadId);
    setStatus(p.status);
    setStartDate(p.startDate);
    setTargetDate(p.targetDate);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editing) {
      updateProject(editing.id, { name: name.trim(), description: description.trim(), icon, color, leadId, status, startDate, targetDate });
    } else {
      createProject({ name: name.trim(), description: description.trim(), icon, color, leadId, status, startDate, targetDate });
    }
    setModalOpen(false);
  };

  const visibleProjects = projects.filter((p) => statusFilter === 'All' || p.status === statusFilter);

  const getProgress = (p: Project) => {
    const list = issues.filter((i) => i.projectId === p.id && i.status !== 'Cancelled');
    const done = list.filter((i) => i.status === 'Done').length;
    const pct = list.length === 0 ? (p.status === 'Completed' ? 100 : 0) : Math.round((done / list.length) * 100);
    return { total: list.length, done, pct };
  };

  const fieldClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Projects
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track milestones, owners, and completion across active initiatives.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          <span>New project</span>
        </button>
      </div>

      {/* Controls */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/70">
          {(['All', ...PROJECT_STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                statusFilter === st
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              )}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setView('grid')}
            aria-label="Grid view"
            className={cn(
              'rounded-md p-1.5 transition-colors',
              view === 'grid'
                ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            )}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setView('list')}
            aria-label="List view"
            className={cn(
              'rounded-md p-1.5 transition-colors',
              view === 'list'
                ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            )}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="mt-5">
        {visibleProjects.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="h-5 w-5" />}
            title="No matching projects"
            description="Create a project to organize related issues, owners, and target delivery dates."
            action={
              <button
                type="button"
                onClick={openCreate}
                className="rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                Create project
              </button>
            }
          />
        ) : view === 'grid' ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleProjects.map((p) => {
              const lead = getMemberById(p.leadId);
              const prog = getProgress(p);
              return (
                <div
                  key={p.id}
                  className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-slate-700"
                >
                  <div className="flex items-start justify-between gap-3">
                    <Link to={`/projects/${p.id}`} className="flex min-w-0 items-center gap-2.5 group">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800"
                      >
                        <ProjectIcon name={p.icon} color={p.color} className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-sm font-semibold text-slate-900 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                          {p.name}
                        </h3>
                        <p className={cn('text-xs font-medium', projectStatusTextClass(p.status))}>{p.status}</p>
                      </div>
                    </Link>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        aria-label={`Edit ${p.name}`}
                        className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        aria-label={`Delete ${p.name}`}
                        className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {p.description || 'No project description provided.'}
                  </p>

                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400">Progress</span>
                      <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                        {prog.done}/{prog.total} · {prog.pct}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${prog.pct}%`, backgroundColor: p.color }}
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <span className="inline-flex items-center gap-2 min-w-0">
                      {lead && <Avatar name={lead.name} src={lead.avatarUrl} size="xs" />}
                      <span className="truncate">{lead?.name ?? 'Unassigned'}</span>
                    </span>
                    <span className="shrink-0 tabular-nums">Target {formatShortDate(p.targetDate)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                    <th className="px-4 py-2.5">Project</th>
                    <th className="w-32 px-4 py-2.5">Status</th>
                    <th className="w-40 px-4 py-2.5">Lead</th>
                    <th className="w-44 px-4 py-2.5">Progress</th>
                    <th className="w-36 px-4 py-2.5">Target</th>
                    <th className="w-24 px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {visibleProjects.map((p) => {
                    const lead = getMemberById(p.leadId);
                    const prog = getProgress(p);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3">
                          <Link
                            to={`/projects/${p.id}`}
                            className="inline-flex items-center gap-2.5 font-medium text-slate-900 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400"
                          >
                            <ProjectIcon name={p.icon} color={p.color} />
                            <span className="text-[13px]">{p.name}</span>
                          </Link>
                        </td>
                        <td className={cn('px-4 py-3 text-xs font-medium', projectStatusTextClass(p.status))}>
                          {p.status}
                        </td>
                        <td className="px-4 py-3">
                          {lead ? (
                            <span className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                              <Avatar name={lead.name} src={lead.avatarUrl} size="xs" />
                              <span>{lead.name}</span>
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">Unassigned</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                              <div
                                className="h-full rounded-full"
                                style={{ width: `${prog.pct}%`, backgroundColor: p.color }}
                              />
                            </div>
                            <span className="w-9 font-mono text-[11px] tabular-nums text-slate-500">
                              {prog.pct}%
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          {formatShortDate(p.targetDate)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(p)}
                              aria-label={`Edit ${p.name}`}
                              className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(p)}
                              aria-label={`Delete ${p.name}`}
                              className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit Project Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit project' : 'Create project'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">Project name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Web Performance Initiative"
              className={fieldClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Scope, goals, and key deliverables..."
              className={fieldClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as ProjectStatus)} className={fieldClass}>
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">Project lead</label>
              <select value={leadId} onChange={(e) => setLeadId(e.target.value)} className={fieldClass}>
                {members.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">Start date</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">Target date</label>
              <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className={fieldClass} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">Icon</label>
              <select value={icon} onChange={(e) => setIcon(e.target.value)} className={fieldClass}>
                {PROJECT_ICON_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">Accent color</label>
              <div className="flex items-center gap-2 pt-1.5">
                {COLOR_OPTIONS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setColor(hex)}
                    aria-label={`Select color ${hex}`}
                    className={cn(
                      'h-6 w-6 rounded-full transition-transform',
                      color === hex && 'ring-2 ring-offset-2 ring-slate-900 scale-105 dark:ring-white dark:ring-offset-slate-900'
                    )}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {editing ? 'Save changes' : 'Create project'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name ?? 'project'}"?`}
        message="Linked issues will not be deleted; they will simply be detached from this project."
        confirmLabel="Delete project"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteProject(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
