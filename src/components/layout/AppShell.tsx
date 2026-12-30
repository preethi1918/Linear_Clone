import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  FolderKanban,
  SlidersHorizontal,
  Repeat,
  Users,
  Settings,
  Search,
  Plus,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  Menu,
  X,
  LogOut,
  Check,
  Building2,
} from 'lucide-react';
import { useTrinex } from '../../context/TrinexContext';
import { useTheme } from '../../context/ThemeContext';
import { Avatar, Modal, TrinexLogo } from '../ui/Primitives';
import { cn, formatRelativeTime } from '../../services/utils';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/my-issues', label: 'My Issues', icon: CheckSquare },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/views', label: 'Views', icon: SlidersHorizontal },
  { to: '/cycles', label: 'Cycles', icon: Repeat },
  { to: '/team', label: 'Team', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    currentUser,
    workspaces,
    activeWorkspace,
    switchWorkspace,
    createWorkspace,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    setSelectedIssueId,
    setCreateIssueOpen,
    setCommandOpen,
    logout,
  } = useTrinex();
  const { resolvedTheme, toggleTheme } = useTheme();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [wsMenuOpen, setWsMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [createWsOpen, setCreateWsOpen] = useState(false);
  const [newWsName, setNewWsName] = useState('');
  const [newWsPrefix, setNewWsPrefix] = useState('');
  const [newWsDesc, setNewWsDesc] = useState('');

  const wsRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close popovers on outside click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wsRef.current && !wsRef.current.contains(e.target as Node)) setWsMenuOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Global keyboard shortcuts: /, Cmd/Ctrl+K, C, G+P, G+I
  useEffect(() => {
    let gPending = false;
    let gTimer: number | undefined;

    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen(true);
        return;
      }

      if (isEditing || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        setCommandOpen(true);
        return;
      }

      const key = e.key.toLowerCase();
      if (gPending) {
        gPending = false;
        window.clearTimeout(gTimer);
        if (key === 'p') {
          e.preventDefault();
          navigate('/projects');
          return;
        }
        if (key === 'i') {
          e.preventDefault();
          navigate('/views');
          return;
        }
      }

      if (key === 'g') {
        gPending = true;
        window.clearTimeout(gTimer);
        gTimer = window.setTimeout(() => {
          gPending = false;
        }, 900);
        return;
      }

      if (key === 'c') {
        e.preventDefault();
        setCreateIssueOpen(true);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(gTimer);
    };
  }, [navigate, setCommandOpen, setCreateIssueOpen]);

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWsName.trim()) return;
    createWorkspace({
      name: newWsName.trim(),
      keyPrefix: newWsPrefix.trim() || undefined,
      description: newWsDesc.trim(),
    });
    setNewWsName('');
    setNewWsPrefix('');
    setNewWsDesc('');
    setCreateWsOpen(false);
    setWsMenuOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#0F172A]">
      <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
        <NavLink to="/" className="focus:outline-none">
          <TrinexLogo />
        </NavLink>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Workspace Selector */}
      <div ref={wsRef} className="relative px-3 pt-3 pb-2">
        <button
          type="button"
          onClick={() => setWsMenuOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-left transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:bg-slate-800"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-semibold text-white"
              style={{ backgroundColor: activeWorkspace?.logoColor || '#2563EB' }}
            >
              {activeWorkspace?.keyPrefix.slice(0, 2) || 'TR'}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                {activeWorkspace?.name ?? 'Select Workspace'}
              </p>
              <p className="truncate font-mono text-[10px] text-slate-500 dark:text-slate-400">
                {activeWorkspace?.keyPrefix ?? 'TRI'}
              </p>
            </div>
          </div>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        </button>

        {wsMenuOpen && (
          <div className="absolute left-3 right-3 top-full z-40 mt-1 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-[#151F32]">
            <div className="border-b border-slate-100 px-3 py-2 text-[11px] font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
              Workspaces
            </div>
            <div className="max-h-52 overflow-y-auto p-1">
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => {
                    switchWorkspace(ws.id);
                    setWsMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[10px] font-semibold text-white"
                    style={{ backgroundColor: ws.logoColor }}
                  >
                    {ws.keyPrefix.slice(0, 2)}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium text-slate-800 dark:text-slate-100">
                    {ws.name}
                  </span>
                  {ws.id === activeWorkspace?.id && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                  )}
                </button>
              ))}
            </div>
            <div className="border-t border-slate-100 p-1 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setWsMenuOpen(false);
                  setCreateWsOpen(true);
                }}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40"
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>Create workspace</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav aria-label="Primary navigation" className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors whitespace-nowrap',
                isActive
                  ? 'bg-slate-100 text-slate-900 dark:bg-slate-800/90 dark:text-slate-50'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/40 dark:hover:text-slate-200'
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Shortcut Hint Footer */}
      <div className="border-t border-slate-200 px-4 py-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <div className="flex items-center justify-between">
          <span>Quick search</span>
          <kbd className="rounded border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700">
            /
          </kbd>
        </div>
        <div className="mt-1.5 flex items-center justify-between">
          <span>New issue</span>
          <kbd className="rounded border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700">
            C
          </kbd>
        </div>
        <div className="mt-3 border-t border-slate-100 pt-2.5 text-[10px] text-slate-400 dark:border-slate-800/80 dark:text-slate-500">
          Linear Clone · Team TriNex
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[248px] shrink-0 border-r border-slate-200 lg:sticky lg:top-0 lg:block lg:h-screen dark:border-slate-800">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[85vw] border-r border-slate-200 dark:border-slate-800">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 dark:border-slate-800 dark:bg-[#0F172A]/95">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="flex w-full max-w-sm items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-xs text-slate-500 transition-colors hover:border-slate-300 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-600"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Search issues, projects, members...</span>
              <kbd className="ml-auto hidden rounded border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] sm:inline-block dark:border-slate-700">
                /
              </kbd>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setCreateIssueOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Issue</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 font-mono text-[10px] font-semibold text-white tabular-nums">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="fixed right-4 top-14 z-40 w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:absolute sm:right-0 sm:top-full sm:mt-2 dark:border-slate-700 dark:bg-[#151F32]">
                  <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Notifications
                    </h3>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                        You are all caught up.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            if (n.issueId) {
                              setSelectedIssueId(n.issueId);
                              setNotifOpen(false);
                            }
                          }}
                          className={cn(
                            'flex w-full flex-col gap-0.5 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60',
                            !n.read && 'bg-blue-50/50 dark:bg-blue-950/20'
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={cn(
                                'text-xs leading-snug',
                                n.read
                                  ? 'font-medium text-slate-700 dark:text-slate-300'
                                  : 'font-semibold text-slate-900 dark:text-slate-100'
                              )}
                            >
                              {n.title}
                            </span>
                            {!n.read && (
                              <span className="shrink-0 font-mono text-[10px] font-medium text-blue-600 dark:text-blue-400">
                                New
                              </span>
                            )}
                          </div>
                          <p className="line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{n.body}</p>
                          <span className="mt-0.5 text-[11px] tabular-nums text-slate-400">
                            {formatRelativeTime(n.createdAt)}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                aria-label="User profile menu"
                className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Avatar name={currentUser?.name ?? 'User'} src={currentUser?.avatarUrl} size="sm" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full z-40 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[#151F32]">
                  <div className="border-b border-slate-100 px-3.5 py-3 dark:border-slate-800">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {currentUser?.name}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">{currentUser?.email}</p>
                  </div>
                  <div className="p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/settings');
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Settings className="h-3.5 w-3.5" />
                      <span>Account &amp; Workspace Settings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                        navigate('/login');
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      {/* Create Workspace Modal */}
      <Modal
        open={createWsOpen}
        onClose={() => setCreateWsOpen(false)}
        title="Create workspace"
        description="Every workspace keeps isolated projects, issues, cycles, and team members."
      >
        <form onSubmit={handleCreateWorkspace} className="space-y-4">
          <div>
            <label htmlFor="ws-name" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Workspace name
            </label>
            <input
              id="ws-name"
              type="text"
              required
              value={newWsName}
              onChange={(e) => setNewWsName(e.target.value)}
              placeholder="e.g. Platform Core"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="ws-prefix" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Issue key prefix (optional)
            </label>
            <input
              id="ws-prefix"
              type="text"
              maxLength={4}
              value={newWsPrefix}
              onChange={(e) => setNewWsPrefix(e.target.value.toUpperCase())}
              placeholder="e.g. PLT"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="ws-desc" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Description
            </label>
            <textarea
              id="ws-desc"
              rows={2}
              value={newWsDesc}
              onChange={(e) => setNewWsDesc(e.target.value)}
              placeholder="Brief summary of what this workspace tracks."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateWsOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              Create workspace
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
