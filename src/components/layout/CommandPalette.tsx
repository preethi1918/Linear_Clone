import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Kanban,
  Repeat,
  Users,
  Settings,
  ArrowRight,
  Moon,
  Sun,
} from 'lucide-react';
import { useTrinex } from '../../context/TrinexContext';
import { useTheme } from '../../context/ThemeContext';
import { Avatar, StatusIcon } from '../ui/Primitives';
import { ProjectIcon } from '../ui/ProjectIcon';
import { cn } from '../../services/utils';

export function CommandPalette() {
  const navigate = useNavigate();
  const {
    isCommandOpen,
    setCommandOpen,
    issues,
    projects,
    members,
    setSelectedIssueId,
    setCreateIssueOpen,
  } = useTrinex();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCommandOpen) {
      setQuery('');
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isCommandOpen]);

  useEffect(() => {
    if (!isCommandOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isCommandOpen, setCommandOpen]);

  const q = query.trim().toLowerCase();

  const matchingIssues = useMemo(() => {
    if (!q) return issues.slice(0, 5);
    return issues
      .filter(
        (i) =>
          i.identifier.toLowerCase().includes(q) ||
          i.title.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [issues, q]);

  const matchingProjects = useMemo(() => {
    if (!q) return projects.slice(0, 3);
    return projects
      .filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
      .slice(0, 4);
  }, [projects, q]);

  const matchingMembers = useMemo(() => {
    if (!q) return [];
    return members
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          (m.title ?? '').toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [members, q]);

  const quickActions = useMemo(
    () => [
      { label: 'Create new issue', hint: 'C', icon: Plus, action: () => setCreateIssueOpen(true) },
      { label: 'Go to Overview', hint: '', icon: LayoutDashboard, action: () => navigate('/') },
      { label: 'Go to Issues & Views', hint: 'G I', icon: Kanban, action: () => navigate('/views') },
      { label: 'Go to My Issues', hint: '', icon: ListTodo, action: () => navigate('/my-issues') },
      { label: 'Go to Projects', hint: 'G P', icon: FolderKanban, action: () => navigate('/projects') },
      { label: 'Go to Cycles', hint: '', icon: Repeat, action: () => navigate('/cycles') },
      { label: 'Go to Team', hint: '', icon: Users, action: () => navigate('/team') },
      { label: 'Go to Settings', hint: '', icon: Settings, action: () => navigate('/settings') },
      {
        label: resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode',
        hint: '',
        icon: resolvedTheme === 'dark' ? Sun : Moon,
        action: toggleTheme,
      },
    ].filter((a) => !q || a.label.toLowerCase().includes(q)),
    [navigate, q, resolvedTheme, setCreateIssueOpen, toggleTheme]
  );

  if (!isCommandOpen) return null;

  const hasResults =
    matchingIssues.length > 0 ||
    matchingProjects.length > 0 ||
    matchingMembers.length > 0 ||
    quickActions.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Command search"
    >
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[1px]"
        onClick={() => setCommandOpen(false)}
      />
      <div className="relative z-10 flex max-h-[70vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700/80 dark:bg-[#0F172A]">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search issues, projects, team members, or actions..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <kbd className="hidden rounded border border-slate-200 px-1.5 py-0.5 font-mono text-[11px] text-slate-500 sm:inline-block dark:border-slate-700 dark:text-slate-400">
            Esc
          </kbd>
        </div>

        <div className="overflow-y-auto p-2">
          {!hasResults && (
            <div className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No matching issues, projects, members, or commands found.
            </div>
          )}

          {matchingIssues.length > 0 && (
            <div className="mb-2">
              <p className="px-2.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">Issues</p>
              {matchingIssues.map((issue) => (
                <button
                  key={issue.id}
                  type="button"
                  onClick={() => {
                    setCommandOpen(false);
                    setSelectedIssueId(issue.id);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/80"
                >
                  <StatusIcon status={issue.status} />
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {issue.identifier}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-slate-900 dark:text-slate-100">{issue.title}</span>
                  <span className="text-xs text-slate-400">{issue.status}</span>
                </button>
              ))}
            </div>
          )}

          {matchingProjects.length > 0 && (
            <div className="mb-2">
              <p className="px-2.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">Projects</p>
              {matchingProjects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    setCommandOpen(false);
                    navigate(`/projects/${project.id}`);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/80"
                >
                  <ProjectIcon name={project.icon} color={project.color} />
                  <span className="min-w-0 flex-1 truncate font-medium text-slate-900 dark:text-slate-100">
                    {project.name}
                  </span>
                  <span className="text-xs text-slate-400">{project.status}</span>
                </button>
              ))}
            </div>
          )}

          {matchingMembers.length > 0 && (
            <div className="mb-2">
              <p className="px-2.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">Members</p>
              {matchingMembers.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => {
                    setCommandOpen(false);
                    navigate('/team');
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/80"
                >
                  <Avatar name={member.name} src={member.avatarUrl} size="xs" />
                  <span className="font-medium text-slate-900 dark:text-slate-100">{member.name}</span>
                  <span className="min-w-0 flex-1 truncate text-xs text-slate-500 dark:text-slate-400">
                    {member.email}
                  </span>
                  <span className="text-xs text-slate-400">{member.role}</span>
                </button>
              ))}
            </div>
          )}

          {quickActions.length > 0 && (
            <div>
              <p className="px-2.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">Actions</p>
              {quickActions.map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.label}
                    type="button"
                    onClick={() => {
                      setCommandOpen(false);
                      act.action();
                    }}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-slate-100'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="flex-1">{act.label}</span>
                    {act.hint ? (
                      <kbd className="rounded border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
                        {act.hint}
                      </kbd>
                    ) : (
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
