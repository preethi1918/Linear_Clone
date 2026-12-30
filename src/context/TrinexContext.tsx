import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  ActivityEntry,
  Cycle,
  Issue,
  IssueComment,
  IssueFilters,
  IssuePriority,
  IssueStatus,
  Label,
  MemberRole,
  NotificationItem,
  Project,
  ProjectStatus,
  TrinexDatabase,
  UserProfile,
  Workspace,
  WorkspaceMember,
} from '../types';
import {
  DB_STORAGE_KEY,
  getStoredActiveWorkspaceId,
  getStoredSessionUserId,
  loadDatabase,
  saveDatabase,
  setStoredActiveWorkspaceId,
  setStoredSessionUserId,
} from '../services/storage';
import {
  DEFAULT_FILTERS,
  deriveKeyPrefix,
  formatIssueIdentifier,
  generateId,
  hashPassword,
  slugify,
} from '../services/utils';
import { useToast } from './ToastContext';

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface TrinexContextValue {
  // Auth
  currentUser: UserProfile | null;
  authReady: boolean;
  loginWithEmail: (email: string, password: string) => Promise<AuthResult>;
  signupWithEmail: (name: string, email: string, password: string) => Promise<AuthResult>;
  loginWithDemoAccount: (userId?: string) => void;
  resetPasswordLocal: (email: string, newPassword: string) => Promise<AuthResult>;
  logout: () => void;
  updateProfile: (updates: Partial<Pick<UserProfile, 'name' | 'title' | 'avatarUrl' | 'preferences'>>) => void;

  // Workspaces (isolated per active workspace)
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  switchWorkspace: (workspaceId: string) => void;
  createWorkspace: (input: { name: string; description?: string; keyPrefix?: string; logoColor?: string }) => Workspace | null;
  updateWorkspace: (workspaceId: string, updates: Partial<Pick<Workspace, 'name' | 'description' | 'keyPrefix' | 'logoColor'>>) => void;
  currentRole: MemberRole | null;

  // Scoped workspace entities
  members: WorkspaceMember[];
  projects: Project[];
  issues: Issue[];
  cycles: Cycle[];
  labels: Label[];
  activity: ActivityEntry[];
  notifications: NotificationItem[];
  unreadCount: number;
  getIssueComments: (issueId: string) => IssueComment[];
  getMemberById: (userId: string | null | undefined) => WorkspaceMember | undefined;
  getProjectById: (projectId: string | null | undefined) => Project | undefined;
  getCycleById: (cycleId: string | null | undefined) => Cycle | undefined;
  getLabelById: (labelId: string) => Label | undefined;

  // Member actions
  inviteMember: (input: { name: string; email: string; role: MemberRole; title?: string }) => { ok: boolean; error?: string };
  updateMemberRole: (memberId: string, role: MemberRole) => void;
  removeMember: (memberId: string) => void;

  // Project CRUD
  createProject: (input: {
    name: string;
    description: string;
    icon: string;
    color: string;
    leadId: string;
    status: ProjectStatus;
    startDate: string;
    targetDate: string;
  }) => Project | null;
  updateProject: (projectId: string, updates: Partial<Omit<Project, 'id' | 'workspaceId' | 'createdAt'>>) => void;
  deleteProject: (projectId: string) => void;

  // Issue CRUD
  createIssue: (input: {
    title: string;
    description?: string;
    projectId?: string | null;
    cycleId?: string | null;
    status?: IssueStatus;
    priority?: IssuePriority;
    assigneeId?: string | null;
    labelIds?: string[];
    dueDate?: string | null;
  }) => Issue | null;
  updateIssue: (issueId: string, updates: Partial<Omit<Issue, 'id' | 'identifier' | 'workspaceId' | 'createdAt' | 'creatorId'>>) => void;
  deleteIssue: (issueId: string) => void;
  duplicateIssue: (issueId: string) => Issue | null;
  moveIssueStatus: (issueId: string, status: IssueStatus, targetOrder?: number) => void;

  // Labels
  createLabel: (name: string, color: string) => Label | null;
  deleteLabel: (labelId: string) => void;

  // Cycles
  createCycle: (input: { name: string; description: string; startDate: string; endDate: string }) => Cycle | null;
  updateCycle: (cycleId: string, updates: Partial<Omit<Cycle, 'id' | 'workspaceId' | 'createdAt'>>) => void;
  deleteCycle: (cycleId: string) => void;

  // Comments
  addComment: (issueId: string, body: string) => void;

  // Notifications
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;

  // UI & Global state
  filters: IssueFilters;
  setFilters: React.Dispatch<React.SetStateAction<IssueFilters>>;
  resetFilters: () => void;
  selectedIssueId: string | null;
  setSelectedIssueId: (id: string | null) => void;
  isCreateIssueOpen: boolean;
  setCreateIssueOpen: (open: boolean, defaults?: CreateIssueDefaults) => void;
  createIssueDefaults: CreateIssueDefaults;
  isCommandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
}

export interface CreateIssueDefaults {
  status?: IssueStatus;
  projectId?: string | null;
  cycleId?: string | null;
  priority?: IssuePriority;
}

const TrinexContext = createContext<TrinexContextValue | null>(null);

export function TrinexProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const [db, setDb] = useState<TrinexDatabase>(() => loadDatabase());
  const [sessionUserId, setSessionUserId] = useState<string | null>(() => getStoredSessionUserId());
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string | null>(() => getStoredActiveWorkspaceId());
  const [authReady, setAuthReady] = useState(false);

  // Global UI state
  const [filters, setFilters] = useState<IssueFilters>(DEFAULT_FILTERS);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [isCreateIssueOpen, setIsCreateIssueOpenState] = useState(false);
  const [createIssueDefaults, setCreateIssueDefaults] = useState<CreateIssueDefaults>({});
  const [isCommandOpen, setCommandOpen] = useState(false);

  // Persist helper
  const mutateDb = useCallback((updater: (prev: TrinexDatabase) => TrinexDatabase) => {
    setDb((prev) => {
      const next = updater(prev);
      saveDatabase(next);
      return next;
    });
  }, []);

  // Cross-tab live sync via storage event
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === DB_STORAGE_KEY && e.newValue) {
        try {
          setDb(JSON.parse(e.newValue) as TrinexDatabase);
        } catch {
          // ignore malformed event
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Finish hydration check
  useEffect(() => {
    setAuthReady(true);
  }, []);

  const currentUser = useMemo(
    () => db.users.find((u) => u.id === sessionUserId) ?? null,
    [db.users, sessionUserId]
  );

  // Accessible workspaces for the signed-in user
  const workspaces = useMemo(() => {
    if (!currentUser) return [];
    const memberWsIds = new Set(
      db.members.filter((m) => m.userId === currentUser.id).map((m) => m.workspaceId)
    );
    return db.workspaces.filter((w) => memberWsIds.has(w.id));
  }, [db.members, db.workspaces, currentUser]);

  const activeWorkspace = useMemo(() => {
    if (workspaces.length === 0) return null;
    return workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];
  }, [workspaces, activeWorkspaceId]);

  useEffect(() => {
    if (activeWorkspace && activeWorkspace.id !== activeWorkspaceId) {
      setActiveWorkspaceId(activeWorkspace.id);
      setStoredActiveWorkspaceId(activeWorkspace.id);
    }
  }, [activeWorkspace, activeWorkspaceId]);

  const switchWorkspace = useCallback(
    (workspaceId: string) => {
      setActiveWorkspaceId(workspaceId);
      setStoredActiveWorkspaceId(workspaceId);
      setSelectedIssueId(null);
      setFilters(DEFAULT_FILTERS);
      const ws = db.workspaces.find((w) => w.id === workspaceId);
      if (ws) {
        toast({ title: `Switched to ${ws.name}`, variant: 'default' });
      }
    },
    [db.workspaces, toast]
  );

  const setCreateIssueOpen = useCallback((open: boolean, defaults?: CreateIssueDefaults) => {
    if (open && defaults) {
      setCreateIssueDefaults(defaults);
    } else if (!open) {
      setCreateIssueDefaults({});
    }
    setIsCreateIssueOpenState(open);
  }, []);

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  // Auth actions
  const loginWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase();
      const user = db.users.find((u) => u.email.toLowerCase() === normalized);
      if (!user) {
        return { ok: false, error: 'No account found for this email address.' };
      }
      if (user.passwordHash) {
        const digest = await hashPassword(password, user.id);
        if (digest !== user.passwordHash) {
          return { ok: false, error: 'Incorrect password. Please try again.' };
        }
      }
      setSessionUserId(user.id);
      setStoredSessionUserId(user.id);
      toast({ title: `Welcome back, ${user.name.split(' ')[0]}`, variant: 'success' });
      return { ok: true };
    },
    [db.users, toast]
  );

  const signupWithEmail = useCallback(
    async (name: string, email: string, password: string): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase();
      if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const userId = generateId('usr');
      const passwordHash = await hashPassword(password, userId);
      const now = new Date().toISOString();
      const newUser: UserProfile = {
        id: userId,
        name: name.trim(),
        email: normalized,
        passwordHash,
        title: 'Product Builder',
        createdAt: now,
        preferences: {
          compactList: false,
          showCompletedInBoards: true,
          notifyAssignments: true,
          notifyComments: true,
          notifyDueSoon: true,
        },
      };
      const wsId = generateId('ws');
      const wsName = `${name.trim().split(' ')[0]}'s Workspace`;
      const newWs: Workspace = {
        id: wsId,
        name: wsName,
        slug: slugify(wsName),
        keyPrefix: deriveKeyPrefix(name),
        description: 'Private engineering workspace created on signup.',
        logoColor: '#2563EB',
        issueCounter: 1,
        createdAt: now,
        updatedAt: now,
        ownerId: userId,
      };
      const newMember: WorkspaceMember = {
        id: `${wsId}_${userId}`,
        workspaceId: wsId,
        userId,
        name: newUser.name,
        email: newUser.email,
        title: newUser.title,
        role: 'Owner',
        joinedAt: now,
      };
      const defaultLabels: Label[] = [
        { id: generateId('lbl'), workspaceId: wsId, name: 'Bug', color: '#DC2626', createdAt: now },
        { id: generateId('lbl'), workspaceId: wsId, name: 'Feature', color: '#2563EB', createdAt: now },
        { id: generateId('lbl'), workspaceId: wsId, name: 'Design', color: '#6366F1', createdAt: now },
      ];
      mutateDb((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        workspaces: [...prev.workspaces, newWs],
        members: [...prev.members, newMember],
        labels: [...prev.labels, ...defaultLabels],
      }));
      setSessionUserId(userId);
      setStoredSessionUserId(userId);
      setActiveWorkspaceId(wsId);
      setStoredActiveWorkspaceId(wsId);
      toast({ title: 'Account created', description: `Workspace "${wsName}" is ready.`, variant: 'success' });
      return { ok: true };
    },
    [db.users, mutateDb, toast]
  );

  const loginWithDemoAccount = useCallback(
    (userId = 'usr_maya_chen') => {
      const target = db.users.find((u) => u.id === userId) ?? db.users[0];
      if (!target) return;
      setSessionUserId(target.id);
      setStoredSessionUserId(target.id);
      const firstWs = db.members.find((m) => m.userId === target.id)?.workspaceId ?? null;
      if (firstWs) {
        setActiveWorkspaceId(firstWs);
        setStoredActiveWorkspaceId(firstWs);
      }
      toast({
        title: `Signed in as ${target.name}`,
        description: 'Using local browser storage for this session.',
        variant: 'success',
      });
    },
    [db.members, db.users, toast]
  );

  const resetPasswordLocal = useCallback(
    async (email: string, newPassword: string): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase();
      const user = db.users.find((u) => u.email.toLowerCase() === normalized);
      if (!user) {
        return { ok: false, error: 'No account found with that email address.' };
      }
      const passwordHash = await hashPassword(newPassword, user.id);
      mutateDb((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === user.id ? { ...u, passwordHash } : u)),
      }));
      toast({ title: 'Password updated', description: 'You can now sign in with your new password.', variant: 'success' });
      return { ok: true };
    },
    [db.users, mutateDb, toast]
  );

  const logout = useCallback(() => {
    setSessionUserId(null);
    setStoredSessionUserId(null);
    setSelectedIssueId(null);
    setFilters(DEFAULT_FILTERS);
    toast({ title: 'Signed out', variant: 'default' });
  }, [toast]);

  const updateProfile = useCallback(
    (updates: Partial<Pick<UserProfile, 'name' | 'title' | 'avatarUrl' | 'preferences'>>) => {
      if (!currentUser) return;
      mutateDb((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? { ...u, ...updates, preferences: updates.preferences ? { ...u.preferences, ...updates.preferences } : u.preferences }
            : u
        ),
        members: prev.members.map((m) =>
          m.userId === currentUser.id
            ? {
                ...m,
                name: updates.name ?? m.name,
                title: updates.title ?? m.title,
                avatarUrl: updates.avatarUrl ?? m.avatarUrl,
              }
            : m
        ),
      }));
      toast({ title: 'Profile updated', variant: 'success' });
    },
    [currentUser, mutateDb, toast]
  );

  // Scoped workspace views
  const wsId = activeWorkspace?.id ?? '';

  const members = useMemo(
    () => db.members.filter((m) => m.workspaceId === wsId),
    [db.members, wsId]
  );

  const currentRole = useMemo(
    () => members.find((m) => m.userId === currentUser?.id)?.role ?? null,
    [members, currentUser]
  );

  const projects = useMemo(
    () => db.projects.filter((p) => p.workspaceId === wsId),
    [db.projects, wsId]
  );

  const issues = useMemo(
    () => db.issues.filter((i) => i.workspaceId === wsId),
    [db.issues, wsId]
  );

  const cycles = useMemo(
    () =>
      db.cycles
        .filter((c) => c.workspaceId === wsId)
        .sort((a, b) => b.startDate.localeCompare(a.startDate)),
    [db.cycles, wsId]
  );

  const labels = useMemo(
    () => db.labels.filter((l) => l.workspaceId === wsId),
    [db.labels, wsId]
  );

  const activity = useMemo(
    () =>
      db.activity
        .filter((a) => a.workspaceId === wsId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [db.activity, wsId]
  );

  const notifications = useMemo(
    () =>
      db.notifications
        .filter((n) => n.workspaceId === wsId && n.recipientId === currentUser?.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [db.notifications, wsId, currentUser]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const getIssueComments = useCallback(
    (issueId: string) =>
      db.comments
        .filter((c) => c.workspaceId === wsId && c.issueId === issueId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [db.comments, wsId]
  );

  const getMemberById = useCallback(
    (userId: string | null | undefined) => (userId ? members.find((m) => m.userId === userId) : undefined),
    [members]
  );

  const getProjectById = useCallback(
    (projectId: string | null | undefined) => (projectId ? projects.find((p) => p.id === projectId) : undefined),
    [projects]
  );

  const getCycleById = useCallback(
    (cycleId: string | null | undefined) => (cycleId ? cycles.find((c) => c.id === cycleId) : undefined),
    [cycles]
  );

  const getLabelById = useCallback(
    (labelId: string) => labels.find((l) => l.id === labelId),
    [labels]
  );

  // Workspace CRUD
  const createWorkspace = useCallback(
    (input: { name: string; description?: string; keyPrefix?: string; logoColor?: string }): Workspace | null => {
      if (!currentUser) return null;
      const now = new Date().toISOString();
      const newWs: Workspace = {
        id: generateId('ws'),
        name: input.name.trim(),
        slug: slugify(input.name),
        keyPrefix: (input.keyPrefix?.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4) || deriveKeyPrefix(input.name)),
        description: input.description?.trim() ?? '',
        logoColor: input.logoColor || '#2563EB',
        issueCounter: 1,
        createdAt: now,
        updatedAt: now,
        ownerId: currentUser.id,
      };
      const newMember: WorkspaceMember = {
        id: `${newWs.id}_${currentUser.id}`,
        workspaceId: newWs.id,
        userId: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        avatarUrl: currentUser.avatarUrl,
        title: currentUser.title,
        role: 'Owner',
        joinedAt: now,
      };
      const defaultLabels: Label[] = [
        { id: generateId('lbl'), workspaceId: newWs.id, name: 'Bug', color: '#DC2626', createdAt: now },
        { id: generateId('lbl'), workspaceId: newWs.id, name: 'Feature', color: '#2563EB', createdAt: now },
        { id: generateId('lbl'), workspaceId: newWs.id, name: 'Design', color: '#6366F1', createdAt: now },
      ];
      mutateDb((prev) => ({
        ...prev,
        workspaces: [...prev.workspaces, newWs],
        members: [...prev.members, newMember],
        labels: [...prev.labels, ...defaultLabels],
      }));
      setActiveWorkspaceId(newWs.id);
      setStoredActiveWorkspaceId(newWs.id);
      setSelectedIssueId(null);
      setFilters(DEFAULT_FILTERS);
      toast({ title: `Workspace "${newWs.name}" created`, variant: 'success' });
      return newWs;
    },
    [currentUser, mutateDb, toast]
  );

  const updateWorkspace = useCallback(
    (workspaceId: string, updates: Partial<Pick<Workspace, 'name' | 'description' | 'keyPrefix' | 'logoColor'>>) => {
      const now = new Date().toISOString();
      mutateDb((prev) => ({
        ...prev,
        workspaces: prev.workspaces.map((w) =>
          w.id === workspaceId
            ? {
                ...w,
                ...updates,
                slug: updates.name ? slugify(updates.name) : w.slug,
                updatedAt: now,
              }
            : w
        ),
      }));
      toast({ title: 'Workspace settings saved', variant: 'success' });
    },
    [mutateDb, toast]
  );

  // Member actions
  const inviteMember = useCallback(
    (input: { name: string; email: string; role: MemberRole; title?: string }) => {
      if (!activeWorkspace || !currentUser) return { ok: false, error: 'No active workspace.' };
      const normalized = input.email.trim().toLowerCase();
      if (members.some((m) => m.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'That email is already a member of this workspace.' };
      }
      const now = new Date().toISOString();
      const existingUser = db.users.find((u) => u.email.toLowerCase() === normalized);
      const userId = existingUser?.id ?? generateId('usr');
      const newMember: WorkspaceMember = {
        id: `${activeWorkspace.id}_${userId}`,
        workspaceId: activeWorkspace.id,
        userId,
        name: existingUser?.name ?? input.name.trim(),
        email: normalized,
        avatarUrl: existingUser?.avatarUrl,
        title: input.title?.trim() || existingUser?.title || 'Team Member',
        role: input.role,
        joinedAt: now,
      };
      const act: ActivityEntry = {
        id: generateId('act'),
        workspaceId: activeWorkspace.id,
        actorId: currentUser.id,
        type: 'member_added',
        summary: `added ${newMember.name} as ${newMember.role}`,
        createdAt: now,
      };
      mutateDb((prev) => ({
        ...prev,
        members: [...prev.members, newMember],
        activity: [act, ...prev.activity],
      }));
      toast({ title: `${newMember.name} added to workspace`, variant: 'success' });
      return { ok: true };
    },
    [activeWorkspace, currentUser, db.users, members, mutateDb, toast]
  );

  const updateMemberRole = useCallback(
    (memberId: string, role: MemberRole) => {
      mutateDb((prev) => ({
        ...prev,
        members: prev.members.map((m) => (m.id === memberId ? { ...m, role } : m)),
      }));
      toast({ title: 'Member role updated', variant: 'success' });
    },
    [mutateDb, toast]
  );

  const removeMember = useCallback(
    (memberId: string) => {
      mutateDb((prev) => ({
        ...prev,
        members: prev.members.filter((m) => m.id !== memberId),
      }));
      toast({ title: 'Member removed', variant: 'default' });
    },
    [mutateDb, toast]
  );

  // Project CRUD
  const createProject = useCallback(
    (input: {
      name: string;
      description: string;
      icon: string;
      color: string;
      leadId: string;
      status: ProjectStatus;
      startDate: string;
      targetDate: string;
    }): Project | null => {
      if (!activeWorkspace || !currentUser) return null;
      const now = new Date().toISOString();
      const project: Project = {
        id: generateId('prj'),
        workspaceId: activeWorkspace.id,
        ...input,
        name: input.name.trim(),
        description: input.description.trim(),
        createdAt: now,
        updatedAt: now,
      };
      const act: ActivityEntry = {
        id: generateId('act'),
        workspaceId: activeWorkspace.id,
        projectId: project.id,
        actorId: currentUser.id,
        type: 'project_created',
        summary: `created project ${project.name}`,
        createdAt: now,
      };
      mutateDb((prev) => ({
        ...prev,
        projects: [project, ...prev.projects],
        activity: [act, ...prev.activity],
      }));
      toast({ title: `Project "${project.name}" created`, variant: 'success' });
      return project;
    },
    [activeWorkspace, currentUser, mutateDb, toast]
  );

  const updateProject = useCallback(
    (projectId: string, updates: Partial<Omit<Project, 'id' | 'workspaceId' | 'createdAt'>>) => {
      if (!activeWorkspace || !currentUser) return;
      const now = new Date().toISOString();
      const existing = projects.find((p) => p.id === projectId);
      const act: ActivityEntry | null = existing
        ? {
            id: generateId('act'),
            workspaceId: activeWorkspace.id,
            projectId,
            actorId: currentUser.id,
            type: 'project_updated',
            summary: `updated project ${updates.name ?? existing.name}`,
            createdAt: now,
          }
        : null;
      mutateDb((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === projectId ? { ...p, ...updates, updatedAt: now } : p)),
        activity: act ? [act, ...prev.activity] : prev.activity,
      }));
      toast({ title: 'Project updated', variant: 'success' });
    },
    [activeWorkspace, currentUser, mutateDb, projects, toast]
  );

  const deleteProject = useCallback(
    (projectId: string) => {
      mutateDb((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== projectId),
        issues: prev.issues.map((i) => (i.projectId === projectId ? { ...i, projectId: null } : i)),
      }));
      toast({ title: 'Project deleted', description: 'Linked issues remain accessible in Issues.', variant: 'default' });
    },
    [mutateDb, toast]
  );

  // Issue CRUD
  const createIssue = useCallback(
    (input: {
      title: string;
      description?: string;
      projectId?: string | null;
      cycleId?: string | null;
      status?: IssueStatus;
      priority?: IssuePriority;
      assigneeId?: string | null;
      labelIds?: string[];
      dueDate?: string | null;
    }): Issue | null => {
      if (!activeWorkspace || !currentUser) return null;
      const now = new Date().toISOString();
      let created: Issue | null = null;
      mutateDb((prev) => {
        const ws = prev.workspaces.find((w) => w.id === activeWorkspace.id);
        if (!ws) return prev;
        const nextNum = ws.issueCounter;
        const identifier = formatIssueIdentifier(ws.keyPrefix, nextNum);
        const status = input.status ?? 'Todo';
        const colMaxOrder = prev.issues
          .filter((i) => i.workspaceId === ws.id && i.status === status)
          .reduce((m, i) => Math.max(m, i.order), -1);
        const issue: Issue = {
          id: generateId('iss'),
          identifier,
          workspaceId: ws.id,
          title: input.title.trim(),
          description: input.description?.trim() ?? '',
          projectId: input.projectId ?? null,
          cycleId: input.cycleId ?? null,
          status,
          priority: input.priority ?? 'Medium',
          assigneeId: input.assigneeId ?? null,
          creatorId: currentUser.id,
          labelIds: input.labelIds ?? [],
          dueDate: input.dueDate ?? null,
          order: colMaxOrder + 1,
          createdAt: now,
          updatedAt: now,
        };
        created = issue;
        const act: ActivityEntry = {
          id: generateId('act'),
          workspaceId: ws.id,
          issueId: issue.id,
          projectId: issue.projectId ?? undefined,
          actorId: currentUser.id,
          type: 'issue_created',
          summary: `created ${issue.identifier}`,
          detail: issue.title,
          createdAt: now,
        };
        const newNotifications: NotificationItem[] = [];
        if (issue.assigneeId && issue.assigneeId !== currentUser.id) {
          newNotifications.push({
            id: generateId('ntf'),
            workspaceId: ws.id,
            recipientId: issue.assigneeId,
            actorId: currentUser.id,
            issueId: issue.id,
            type: 'assignment',
            title: `${currentUser.name} assigned you ${issue.identifier}`,
            body: issue.title,
            read: false,
            createdAt: now,
          });
        }
        return {
          ...prev,
          workspaces: prev.workspaces.map((w) =>
            w.id === ws.id ? { ...w, issueCounter: nextNum + 1, updatedAt: now } : w
          ),
          issues: [issue, ...prev.issues],
          activity: [act, ...prev.activity],
          notifications: [...newNotifications, ...prev.notifications],
        };
      });
      if (created) {
        const c = created as Issue;
        toast({ title: `Created ${c.identifier}`, description: c.title, variant: 'success' });
      }
      return created;
    },
    [activeWorkspace, currentUser, mutateDb, toast]
  );

  const updateIssue = useCallback(
    (
      issueId: string,
      updates: Partial<Omit<Issue, 'id' | 'identifier' | 'workspaceId' | 'createdAt' | 'creatorId'>>
    ) => {
      if (!activeWorkspace || !currentUser) return;
      const now = new Date().toISOString();
      mutateDb((prev) => {
        const existing = prev.issues.find((i) => i.id === issueId);
        if (!existing) return prev;
        const activities: ActivityEntry[] = [];
        const newNotifs: NotificationItem[] = [];

        if (updates.status && updates.status !== existing.status) {
          activities.push({
            id: generateId('act'),
            workspaceId: activeWorkspace.id,
            issueId,
            projectId: (updates.projectId ?? existing.projectId) ?? undefined,
            actorId: currentUser.id,
            type: 'status_changed',
            summary: `moved ${existing.identifier} to ${updates.status}`,
            detail: `From ${existing.status} to ${updates.status}`,
            createdAt: now,
          });
          if (existing.assigneeId && existing.assigneeId !== currentUser.id) {
            newNotifs.push({
              id: generateId('ntf'),
              workspaceId: activeWorkspace.id,
              recipientId: existing.assigneeId,
              actorId: currentUser.id,
              issueId,
              type: 'update',
              title: `${existing.identifier} moved to ${updates.status}`,
              body: existing.title,
              read: false,
              createdAt: now,
            });
          }
        } else if (updates.priority && updates.priority !== existing.priority) {
          activities.push({
            id: generateId('act'),
            workspaceId: activeWorkspace.id,
            issueId,
            projectId: (updates.projectId ?? existing.projectId) ?? undefined,
            actorId: currentUser.id,
            type: 'priority_changed',
            summary: `set priority of ${existing.identifier} to ${updates.priority}`,
            detail: existing.title,
            createdAt: now,
          });
        } else if (updates.assigneeId !== undefined && updates.assigneeId !== existing.assigneeId) {
          const assigneeName =
            prev.members.find((m) => m.workspaceId === activeWorkspace.id && m.userId === updates.assigneeId)?.name ??
            'Unassigned';
          activities.push({
            id: generateId('act'),
            workspaceId: activeWorkspace.id,
            issueId,
            projectId: (updates.projectId ?? existing.projectId) ?? undefined,
            actorId: currentUser.id,
            type: 'assignee_changed',
            summary: `assigned ${existing.identifier} to ${assigneeName}`,
            detail: existing.title,
            createdAt: now,
          });
          if (updates.assigneeId && updates.assigneeId !== currentUser.id) {
            newNotifs.push({
              id: generateId('ntf'),
              workspaceId: activeWorkspace.id,
              recipientId: updates.assigneeId,
              actorId: currentUser.id,
              issueId,
              type: 'assignment',
              title: `${currentUser.name} assigned you ${existing.identifier}`,
              body: existing.title,
              read: false,
              createdAt: now,
            });
          }
        } else if (updates.title || updates.description !== undefined || updates.dueDate !== undefined) {
          activities.push({
            id: generateId('act'),
            workspaceId: activeWorkspace.id,
            issueId,
            projectId: (updates.projectId ?? existing.projectId) ?? undefined,
            actorId: currentUser.id,
            type: 'issue_updated',
            summary: `updated ${existing.identifier}`,
            detail: updates.title ?? existing.title,
            createdAt: now,
          });
        }

        return {
          ...prev,
          issues: prev.issues.map((i) => (i.id === issueId ? { ...i, ...updates, updatedAt: now } : i)),
          activity: [...activities, ...prev.activity],
          notifications: [...newNotifs, ...prev.notifications],
        };
      });
    },
    [activeWorkspace, currentUser, mutateDb]
  );

  const moveIssueStatus = useCallback(
    (issueId: string, status: IssueStatus, targetOrder?: number) => {
      updateIssue(issueId, {
        status,
        ...(typeof targetOrder === 'number' ? { order: targetOrder } : {}),
      });
    },
    [updateIssue]
  );

  const deleteIssue = useCallback(
    (issueId: string) => {
      const target = issues.find((i) => i.id === issueId);
      mutateDb((prev) => ({
        ...prev,
        issues: prev.issues.filter((i) => i.id !== issueId),
        comments: prev.comments.filter((c) => c.issueId !== issueId),
        notifications: prev.notifications.filter((n) => n.issueId !== issueId),
      }));
      if (selectedIssueId === issueId) setSelectedIssueId(null);
      toast({
        title: target ? `Deleted ${target.identifier}` : 'Issue deleted',
        variant: 'default',
      });
    },
    [issues, mutateDb, selectedIssueId, toast]
  );

  const duplicateIssue = useCallback(
    (issueId: string): Issue | null => {
      const src = issues.find((i) => i.id === issueId);
      if (!src) return null;
      return createIssue({
        title: `${src.title} (Copy)`,
        description: src.description,
        projectId: src.projectId,
        cycleId: src.cycleId,
        status: 'Todo',
        priority: src.priority,
        assigneeId: src.assigneeId,
        labelIds: [...src.labelIds],
        dueDate: src.dueDate,
      });
    },
    [createIssue, issues]
  );

  // Labels
  const createLabel = useCallback(
    (name: string, color: string): Label | null => {
      if (!activeWorkspace) return null;
      const trimmed = name.trim();
      if (!trimmed) return null;
      const existing = labels.find((l) => l.name.toLowerCase() === trimmed.toLowerCase());
      if (existing) return existing;
      const label: Label = {
        id: generateId('lbl'),
        workspaceId: activeWorkspace.id,
        name: trimmed,
        color,
        createdAt: new Date().toISOString(),
      };
      mutateDb((prev) => ({ ...prev, labels: [...prev.labels, label] }));
      return label;
    },
    [activeWorkspace, labels, mutateDb]
  );

  const deleteLabel = useCallback(
    (labelId: string) => {
      mutateDb((prev) => ({
        ...prev,
        labels: prev.labels.filter((l) => l.id !== labelId),
        issues: prev.issues.map((i) => ({ ...i, labelIds: i.labelIds.filter((id) => id !== labelId) })),
      }));
    },
    [mutateDb]
  );

  // Cycles
  const createCycle = useCallback(
    (input: { name: string; description: string; startDate: string; endDate: string }): Cycle | null => {
      if (!activeWorkspace || !currentUser) return null;
      const now = new Date().toISOString();
      const cycle: Cycle = {
        id: generateId('cyc'),
        workspaceId: activeWorkspace.id,
        name: input.name.trim(),
        description: input.description.trim(),
        startDate: input.startDate,
        endDate: input.endDate,
        createdAt: now,
        updatedAt: now,
      };
      const act: ActivityEntry = {
        id: generateId('act'),
        workspaceId: activeWorkspace.id,
        actorId: currentUser.id,
        type: 'cycle_created',
        summary: `created cycle ${cycle.name}`,
        createdAt: now,
      };
      mutateDb((prev) => ({
        ...prev,
        cycles: [cycle, ...prev.cycles],
        activity: [act, ...prev.activity],
      }));
      toast({ title: `Cycle "${cycle.name}" created`, variant: 'success' });
      return cycle;
    },
    [activeWorkspace, currentUser, mutateDb, toast]
  );

  const updateCycle = useCallback(
    (cycleId: string, updates: Partial<Omit<Cycle, 'id' | 'workspaceId' | 'createdAt'>>) => {
      const now = new Date().toISOString();
      mutateDb((prev) => ({
        ...prev,
        cycles: prev.cycles.map((c) => (c.id === cycleId ? { ...c, ...updates, updatedAt: now } : c)),
      }));
      toast({ title: 'Cycle updated', variant: 'success' });
    },
    [mutateDb, toast]
  );

  const deleteCycle = useCallback(
    (cycleId: string) => {
      mutateDb((prev) => ({
        ...prev,
        cycles: prev.cycles.filter((c) => c.id !== cycleId),
        issues: prev.issues.map((i) => (i.cycleId === cycleId ? { ...i, cycleId: null } : i)),
      }));
      toast({ title: 'Cycle deleted', variant: 'default' });
    },
    [mutateDb, toast]
  );

  // Comments
  const addComment = useCallback(
    (issueId: string, body: string) => {
      if (!activeWorkspace || !currentUser || !body.trim()) return;
      const now = new Date().toISOString();
      const issue = issues.find((i) => i.id === issueId);
      const comment: IssueComment = {
        id: generateId('cmt'),
        workspaceId: activeWorkspace.id,
        issueId,
        authorId: currentUser.id,
        body: body.trim(),
        createdAt: now,
        updatedAt: now,
      };
      const act: ActivityEntry = {
        id: generateId('act'),
        workspaceId: activeWorkspace.id,
        issueId,
        projectId: issue?.projectId ?? undefined,
        actorId: currentUser.id,
        type: 'comment_added',
        summary: `commented on ${issue?.identifier ?? 'issue'}`,
        detail: body.trim().slice(0, 80),
        createdAt: now,
      };
      const newNotifs: NotificationItem[] = [];
      if (issue && issue.assigneeId && issue.assigneeId !== currentUser.id) {
        newNotifs.push({
          id: generateId('ntf'),
          workspaceId: activeWorkspace.id,
          recipientId: issue.assigneeId,
          actorId: currentUser.id,
          issueId,
          type: 'comment',
          title: `${currentUser.name} commented on ${issue.identifier}`,
          body: body.trim().slice(0, 120),
          read: false,
          createdAt: now,
        });
      }
      mutateDb((prev) => ({
        ...prev,
        comments: [...prev.comments, comment],
        activity: [act, ...prev.activity],
        notifications: [...newNotifs, ...prev.notifications],
      }));
    },
    [activeWorkspace, currentUser, issues, mutateDb]
  );

  // Notifications
  const markNotificationRead = useCallback(
    (notificationId: string) => {
      mutateDb((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === notificationId ? { ...n, read: true } : n)),
      }));
    },
    [mutateDb]
  );

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser || !activeWorkspace) return;
    mutateDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.workspaceId === activeWorkspace.id && n.recipientId === currentUser.id ? { ...n, read: true } : n
      ),
    }));
    toast({ title: 'All notifications marked as read', variant: 'default' });
  }, [activeWorkspace, currentUser, mutateDb, toast]);

  const value: TrinexContextValue = {
    currentUser,
    authReady,
    loginWithEmail,
    signupWithEmail,
    loginWithDemoAccount,
    resetPasswordLocal,
    logout,
    updateProfile,
    workspaces,
    activeWorkspace,
    switchWorkspace,
    createWorkspace,
    updateWorkspace,
    currentRole,
    members,
    projects,
    issues,
    cycles,
    labels,
    activity,
    notifications,
    unreadCount,
    getIssueComments,
    getMemberById,
    getProjectById,
    getCycleById,
    getLabelById,
    inviteMember,
    updateMemberRole,
    removeMember,
    createProject,
    updateProject,
    deleteProject,
    createIssue,
    updateIssue,
    deleteIssue,
    duplicateIssue,
    moveIssueStatus,
    createLabel,
    deleteLabel,
    createCycle,
    updateCycle,
    deleteCycle,
    addComment,
    markNotificationRead,
    markAllNotificationsRead,
    filters,
    setFilters,
    resetFilters,
    selectedIssueId,
    setSelectedIssueId,
    isCreateIssueOpen,
    setCreateIssueOpen,
    createIssueDefaults,
    isCommandOpen,
    setCommandOpen,
  };

  return <TrinexContext.Provider value={value}>{children}</TrinexContext.Provider>;
}

export function useTrinex() {
  const ctx = useContext(TrinexContext);
  if (!ctx) throw new Error('useTrinex must be used inside TrinexProvider');
  return ctx;
}
