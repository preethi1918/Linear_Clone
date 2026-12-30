import React, { useEffect, useState } from 'react';
import { Sun, Moon, Monitor, Trash2, Plus } from 'lucide-react';
import { useTrinex } from '../context/TrinexContext';
import { useTheme } from '../context/ThemeContext';
import { Avatar } from '../components/ui/Primitives';
import { cn } from '../services/utils';
import type { ThemePreference } from '../types';

export function SettingsPage() {
  const {
    currentUser,
    updateProfile,
    activeWorkspace,
    updateWorkspace,
    labels,
    createLabel,
    deleteLabel,
  } = useTrinex();
  const { preference, setPreference } = useTheme();

  const [tab, setTab] = useState<'profile' | 'appearance' | 'workspace'>('profile');

  // Profile fields
  const [userName, setUserName] = useState(currentUser?.name ?? '');
  const [userTitle, setUserTitle] = useState(currentUser?.title ?? '');

  // Workspace fields
  const [wsName, setWsName] = useState(activeWorkspace?.name ?? '');
  const [wsPrefix, setWsPrefix] = useState(activeWorkspace?.keyPrefix ?? '');
  const [wsDesc, setWsDesc] = useState(activeWorkspace?.description ?? '');

  // Labels
  const [newLabel, setNewLabel] = useState('');
  const [newLabelColor, setNewLabelColor] = useState('#2563EB');

  useEffect(() => {
    setUserName(currentUser?.name ?? '');
    setUserTitle(currentUser?.title ?? '');
  }, [currentUser]);

  useEffect(() => {
    setWsName(activeWorkspace?.name ?? '');
    setWsPrefix(activeWorkspace?.keyPrefix ?? '');
    setWsDesc(activeWorkspace?.description ?? '');
  }, [activeWorkspace]);

  const fieldClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) return;
    updateProfile({ name: userName.trim(), title: userTitle.trim() });
  };

  const handleSaveWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorkspace || !wsName.trim()) return;
    updateWorkspace(activeWorkspace.id, {
      name: wsName.trim(),
      keyPrefix: wsPrefix.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4) || activeWorkspace.keyPrefix,
      description: wsDesc.trim(),
    });
  };

  const handleCreateLabel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    createLabel(newLabel.trim(), newLabelColor);
    setNewLabel('');
  };

  return (
    <div className="mx-auto max-w-[960px] px-4 py-6 sm:px-6 lg:px-8">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Configure your profile, display theme, and workspace preferences.
        </p>
      </div>

      <div className="mt-6 flex items-center gap-1 border-b border-slate-200 dark:border-slate-800">
        {[
          { key: 'profile', label: 'Profile' },
          { key: 'appearance', label: 'Appearance' },
          { key: 'workspace', label: 'Workspace' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as 'profile' | 'appearance' | 'workspace')}
            className={cn(
              'border-b-2 px-3.5 py-2.5 text-xs font-medium transition-colors',
              tab === t.key
                ? 'border-blue-600 text-slate-900 dark:border-blue-400 dark:text-slate-100'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F172A]"
          >
            <div className="flex items-center gap-4">
              <Avatar name={currentUser?.name ?? 'User'} src={currentUser?.avatarUrl} size="lg" />
              <div>
                <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  {currentUser?.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{currentUser?.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Display name
                </label>
                <input
                  type="text"
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Job title
                </label>
                <input
                  type="text"
                  value={userTitle}
                  onChange={(e) => setUserTitle(e.target.value)}
                  className={fieldClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Email address
              </label>
              <input
                type="email"
                disabled
                value={currentUser?.email ?? ''}
                className={`${fieldClass} opacity-60 cursor-not-allowed`}
              />
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="submit"
                className="rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                Save profile
              </button>
            </div>
          </form>
        )}

        {tab === 'appearance' && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F172A]">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Interface theme
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Choose how Linear Clone appears on this device.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {([
                { key: 'light', label: 'Light', desc: 'Soft white canvas', icon: Sun },
                { key: 'dark', label: 'Dark', desc: 'Deep navy slate', icon: Moon },
                { key: 'system', label: 'System', desc: 'Match OS setting', icon: Monitor },
              ] as Array<{ key: ThemePreference; label: string; desc: string; icon: React.ComponentType<{ className?: string }> }>).map(
                ({ key, label, desc, icon: Icon }) => {
                  const active = preference === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPreference(key)}
                      className={cn(
                        'flex flex-col items-start rounded-xl border p-4 text-left transition-colors',
                        active
                          ? 'border-blue-600 bg-blue-50/40 dark:border-blue-500 dark:bg-blue-950/30'
                          : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
                      )}
                    >
                      <Icon className={cn('h-4 w-4', active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500')} />
                      <span className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">{label}</span>
                      <span className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{desc}</span>
                    </button>
                  );
                }
              )}
            </div>
          </div>
        )}

        {tab === 'workspace' && (
          <div className="space-y-6">
            <form
              onSubmit={handleSaveWorkspace}
              className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F172A]"
            >
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                General workspace details
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Workspace name
                  </label>
                  <input type="text" required value={wsName} onChange={(e) => setWsName(e.target.value)} className={fieldClass} />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Issue key prefix
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={wsPrefix}
                    onChange={(e) => setWsPrefix(e.target.value.toUpperCase())}
                    className={`${fieldClass} font-mono`}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Description
                </label>
                <textarea rows={2} value={wsDesc} onChange={(e) => setWsDesc(e.target.value)} className={fieldClass} />
              </div>
              <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="submit"
                  className="rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  Save workspace
                </button>
              </div>
            </form>

            {/* Labels */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F172A]">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Issue labels
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Organize and filter issues across this workspace.
              </p>

              <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {labels.map((lbl) => (
                  <div key={lbl.id} className="flex items-center justify-between py-2.5">
                    <span className="inline-flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: lbl.color }} />
                      <span>{lbl.name}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteLabel(lbl.id)}
                      aria-label={`Delete label ${lbl.name}`}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={handleCreateLabel} className="mt-4 flex flex-wrap items-center gap-2.5">
                <input
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="New label name"
                  className="min-w-[180px] flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <input
                  type="color"
                  aria-label="Label color"
                  value={newLabelColor}
                  onChange={(e) => setNewLabelColor(e.target.value)}
                  className="h-9 w-11 cursor-pointer rounded-md border border-slate-200 bg-transparent p-0.5 dark:border-slate-700"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add label</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
