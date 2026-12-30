import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  ArrowRight,
  Clock,
  CheckCircle2,
  ListTodo,
  AlertTriangle,
  Repeat,
} from 'lucide-react';
import { useTrinex } from '../context/TrinexContext';
import { Avatar, PriorityIcon, StatusIcon, projectStatusTextClass } from '../components/ui/Primitives';
import { ProjectIcon } from '../components/ui/ProjectIcon';
import {
  cn,
  formatCompactDate,
  formatRelativeTime,
  formatShortDate,
  getCycleStatus,
  isIssueOverdue,
  PRIORITY_ORDER,
} from '../services/utils';

export function OverviewPage() {
  const {
    currentUser,
    activeWorkspace,
    issues,
    projects,
    cycles,
    activity,
    getMemberById,
    setSelectedIssueId,
    setCreateIssueOpen,
  } = useTrinex();

  const stats = useMemo(() => {
    const total = issues.length;
    const completed = issues.filter((i) => i.status === 'Done').length;
    const inProgress = issues.filter((i) => i.status === 'In Progress').length;
    const overdue = issues.filter((i) => isIssueOverdue(i)).length;
    return { total, completed, inProgress, overdue };
  }, [issues]);

  const myAssigned = useMemo(() => {
    if (!currentUser) return [];
    return issues
      .filter((i) => i.assigneeId === currentUser.id && i.status !== 'Done' && i.status !== 'Cancelled')
      .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
      .slice(0, 6);
  }, [issues, currentUser]);

  const upcomingDeadlines = useMemo(() => {
    return issues
      .filter((i) => i.dueDate && i.status !== 'Done' && i.status !== 'Cancelled')
      .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''))
      .slice(0, 5);
  }, [issues]);

  const activeCycle = useMemo(() => {
    return cycles.find((c) => getCycleStatus(c) === 'Active') ?? cycles[0] ?? null;
  }, [cycles]);

  const activeCycleStats = useMemo(() => {
    if (!activeCycle) return null;
    const cycIssues = issues.filter((i) => i.cycleId === activeCycle.id && i.status !== 'Cancelled');
    const done = cycIssues.filter((i) => i.status === 'Done').length;
    const inProg = cycIssues.filter((i) => i.status === 'In Progress').length;
    const total = cycIssues.length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    return { total, done, inProg, remaining: total - done, pct };
  }, [activeCycle, issues]);

  const projectProgress = useMemo(() => {
    return projects.slice(0, 4).map((p) => {
      const pIssues = issues.filter((i) => i.projectId === p.id && i.status !== 'Cancelled');
      const done = pIssues.filter((i) => i.status === 'Done').length;
      const pct = pIssues.length === 0 ? (p.status === 'Completed' ? 100 : 0) : Math.round((done / pIssues.length) * 100);
      return { project: p, total: pIssues.length, done, pct };
    });
  }, [projects, issues]);

  const firstName = currentUser?.name.split(' ')[0] ?? 'there';

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Greeting Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Linear Clone · {activeWorkspace?.name ?? 'Workspace'}
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Welcome back, {firstName}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setCreateIssueOpen(true)}
          className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          <span>Create issue</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Total issues</span>
            <ListTodo className="h-4 w-4" />
          </div>
          <p className="mt-3 font-display text-3xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
            {stats.total}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across {projects.length} {projects.length === 1 ? 'project' : 'projects'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Completed</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-3 font-display text-3xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
            {stats.completed}
          </p>
          <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}% completion rate
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">In progress</span>
            <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <p className="mt-3 font-display text-3xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
            {stats.inProgress}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Active work items</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Overdue</span>
            <AlertTriangle
              className={cn(
                'h-4 w-4',
                stats.overdue > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'
              )}
            />
          </div>
          <p
            className={cn(
              'mt-3 font-display text-3xl font-semibold tabular-nums tracking-tight',
              stats.overdue > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-slate-50'
            )}
          >
            {stats.overdue}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {stats.overdue > 0 ? 'Needs attention' : 'All on schedule'}
          </p>
        </div>
      </div>

      {/* Main Two-Column Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-7">
          {/* My Assigned Issues */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                My assigned issues
              </h2>
              <Link
                to="/my-issues"
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                <span>View all</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {myAssigned.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No open issues assigned to you right now.
                </p>
              ) : (
                myAssigned.map((issue) => {
                  const overdue = isIssueOverdue(issue);
                  return (
                    <button
                      key={issue.id}
                      type="button"
                      onClick={() => setSelectedIssueId(issue.id)}
                      className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <StatusIcon status={issue.status} />
                      <span className="w-16 shrink-0 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {issue.identifier}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-slate-900 dark:text-slate-100">
                        {issue.title}
                      </span>
                      <PriorityIcon priority={issue.priority} className="hidden sm:block" />
                      <span
                        className={cn(
                          'w-14 shrink-0 text-right text-xs tabular-nums',
                          overdue ? 'font-medium text-rose-600 dark:text-rose-400' : 'text-slate-400'
                        )}
                      >
                        {issue.dueDate ? formatCompactDate(issue.dueDate) : '—'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* Project Progress */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Project progress
              </h2>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                <span>All projects</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {projectProgress.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No projects created yet.
                </p>
              ) : (
                projectProgress.map(({ project, total, done, pct }) => (
                  <Link
                    key={project.id}
                    to={`/projects/${project.id}`}
                    className="block px-5 py-3.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <ProjectIcon name={project.icon} color={project.color} />
                        <span className="truncate text-[13px] font-medium text-slate-900 dark:text-slate-100">
                          {project.name}
                        </span>
                      </div>
                      <span className={cn('shrink-0 text-xs font-medium', projectStatusTextClass(project.status))}>
                        {project.status}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: project.color }}
                        />
                      </div>
                      <span className="w-20 shrink-0 text-right font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        {done}/{total} · {pct}%
                      </span>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-6 lg:col-span-5">
          {/* Current Cycle Summary */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Repeat className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Current cycle
                </h2>
              </div>
              <Link to="/cycles" className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400">
                Manage
              </Link>
            </div>
            {activeCycle && activeCycleStats ? (
              <div className="mt-4">
                <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  {activeCycle.name}
                </p>
                <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {formatShortDate(activeCycle.startDate)} – {formatShortDate(activeCycle.endDate)}
                </p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all dark:bg-blue-500"
                    style={{ width: `${activeCycleStats.pct}%` }}
                  />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                      {activeCycleStats.done}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">Completed</p>
                  </div>
                  <div>
                    <p className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                      {activeCycleStats.inProg}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">In progress</p>
                  </div>
                  <div>
                    <p className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                      {activeCycleStats.remaining}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">Remaining</p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                No active cycle scheduled yet.
              </p>
            )}
          </section>

          {/* Upcoming Deadlines */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]">
            <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Upcoming deadlines
              </h2>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {upcomingDeadlines.length === 0 ? (
                <p className="px-5 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  No upcoming due dates set.
                </p>
              ) : (
                upcomingDeadlines.map((issue) => {
                  const overdue = isIssueOverdue(issue);
                  return (
                    <button
                      key={issue.id}
                      type="button"
                      onClick={() => setSelectedIssueId(issue.id)}
                      className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-slate-900 dark:text-slate-100">
                          {issue.title}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                          {issue.identifier} · {issue.status}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'shrink-0 text-xs tabular-nums',
                          overdue ? 'font-semibold text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
                        )}
                      >
                        {overdue ? 'Overdue' : formatCompactDate(issue.dueDate)}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* Recent Activity */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]">
            <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Recent activity
              </h2>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {activity.slice(0, 6).length === 0 ? (
                <p className="px-5 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  Workspace activity will appear here as your team works.
                </p>
              ) : (
                activity.slice(0, 6).map((act) => {
                  const actor = getMemberById(act.actorId);
                  return (
                    <div key={act.id} className="flex items-start gap-3 px-5 py-3">
                      <Avatar name={actor?.name ?? 'User'} src={actor?.avatarUrl} size="xs" className="mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs leading-snug text-slate-700 dark:text-slate-300">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {actor?.name ?? 'Member'}
                          </span>{' '}
                          {act.summary}
                        </p>
                        <p className="mt-0.5 text-[11px] tabular-nums text-slate-400">
                          {formatRelativeTime(act.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
