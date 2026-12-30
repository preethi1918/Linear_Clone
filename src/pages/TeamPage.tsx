import React, { useState } from 'react';
import { UserPlus, Trash2 } from 'lucide-react';
import { useTrinex } from '../context/TrinexContext';
import { Avatar, ConfirmDialog, Modal } from '../components/ui/Primitives';
import type { MemberRole, WorkspaceMember } from '../types';
import { formatShortDate } from '../services/utils';

export function TeamPage() {
  const {
    members,
    issues,
    currentUser,
    currentRole,
    activeWorkspace,
    inviteMember,
    updateMemberRole,
    removeMember,
  } = useTrinex();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [role, setRole] = useState<MemberRole>('Member');
  const [error, setError] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<WorkspaceMember | null>(null);

  const canManage = currentRole === 'Owner' || currentRole === 'Admin';

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = inviteMember({ name, email, role, title });
    if (res.ok) {
      setInviteOpen(false);
      setName('');
      setEmail('');
      setTitle('');
      setRole('Member');
    } else {
      setError(res.error ?? 'Could not add member.');
    }
  };

  const fieldClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Team
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage members and roles inside {activeWorkspace?.name ?? 'this workspace'}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          <UserPlus className="h-3.5 w-3.5" />
          <span>Add member</span>
        </button>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                <th className="px-5 py-3">Member</th>
                <th className="w-40 px-4 py-3">Role</th>
                <th className="w-28 px-4 py-3">Open issues</th>
                <th className="w-36 px-4 py-3">Joined</th>
                <th className="w-16 px-4 py-3 text-right" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {members.map((m) => {
                const openCount = issues.filter(
                  (i) => i.assigneeId === m.userId && i.status !== 'Done' && i.status !== 'Cancelled'
                ).length;
                const isSelf = m.userId === currentUser?.id;
                return (
                  <tr key={m.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={m.name} src={m.avatarUrl} size="md" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                            {m.name}{' '}
                            {isSelf && <span className="text-xs font-normal text-slate-400">(You)</span>}
                          </p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {m.email}
                            {m.title ? ` · ${m.title}` : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {canManage && m.role !== 'Owner' && !isSelf ? (
                        <select
                          aria-label={`Change role for ${m.name}`}
                          value={m.role}
                          onChange={(e) => updateMemberRole(m.id, e.target.value as MemberRole)}
                          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          <option value="Admin">Admin</option>
                          <option value="Member">Member</option>
                        </select>
                      ) : (
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{m.role}</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                      {openCount}
                    </td>
                    <td className="px-4 py-3.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {formatShortDate(m.joinedAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {canManage && m.role !== 'Owner' && !isSelf && (
                        <button
                          type="button"
                          onClick={() => setRemoveTarget(m)}
                          aria-label={`Remove ${m.name}`}
                          className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Add workspace member">
        <form onSubmit={handleInvite} className="space-y-4">
          {error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </p>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">Full name</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={fieldClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value as MemberRole)} className={fieldClass}>
                <option value="Member">Member</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">Title (optional)</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Engineer" className={fieldClass} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-blue-600"
            >
              Add member
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title={`Remove ${removeTarget?.name ?? 'member'}?`}
        message="They will lose access to this workspace. Existing issues assigned to them will remain intact."
        confirmLabel="Remove member"
        onCancel={() => setRemoveTarget(null)}
        onConfirm={() => {
          if (removeTarget) removeMember(removeTarget.id);
          setRemoveTarget(null);
        }}
      />
    </div>
  );
}
