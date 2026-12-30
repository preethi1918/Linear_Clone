import React, { useEffect, useState } from 'react';
import {
  Circle,
  CircleCheck,
  CircleDashed,
  CircleDot,
  CircleSlash,
  AlertOctagon,
  SignalHigh,
  SignalMedium,
  SignalLow,
  Minus,
  X,
} from 'lucide-react';
import { cn, getInitials } from '../../services/utils';
import type { IssuePriority, IssueStatus, ProjectStatus } from '../../types';

export function TrinexLogo({ className, showWordmark = true }: { className?: string; showWordmark?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0', className)}>
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#0F172A] text-white dark:bg-[#2563EB]">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5.5 15.5 8.5 18.5" />
          <path d="M6.5 11.5 12.5 17.5" />
          <path d="M9 8.5 15.5 15" />
          <path d="M13 6.5 17.5 11" />
        </svg>
      </span>
      {showWordmark && (
        <span className="font-display text-[15px] font-bold tracking-[-0.02em] text-slate-900 dark:text-slate-100">
          Linear Clone
        </span>
      )}
    </span>
  );
}

export function Avatar({
  name,
  src,
  size = 'sm',
  className,
}: {
  name: string;
  src?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const sizes = {
    xs: 'h-5 w-5 text-[10px]',
    sm: 'h-6 w-6 text-[11px]',
    md: 'h-8 w-8 text-xs',
    lg: 'h-12 w-12 text-sm',
  };
  const showImg = src && !failed;
  return (
    <span
      title={name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-200 font-medium text-slate-700 ring-1 ring-slate-200/80 dark:bg-slate-700 dark:text-slate-100 dark:ring-slate-700',
        sizes[size],
        className
      )}
    >
      {showImg ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}

export function StatusIcon({ status, className }: { status: IssueStatus; className?: string }) {
  const base = cn('h-4 w-4 shrink-0', className);
  switch (status) {
    case 'Backlog':
      return <CircleDashed className={cn(base, 'text-slate-400 dark:text-slate-500')} />;
    case 'Todo':
      return <Circle className={cn(base, 'text-slate-500 dark:text-slate-400')} />;
    case 'In Progress':
      return <CircleDot className={cn(base, 'text-blue-600 dark:text-blue-400')} />;
    case 'Done':
      return <CircleCheck className={cn(base, 'text-emerald-600 dark:text-emerald-400')} />;
    case 'Cancelled':
      return <CircleSlash className={cn(base, 'text-slate-400 dark:text-slate-500')} />;
  }
}

export function PriorityIcon({ priority, className }: { priority: IssuePriority; className?: string }) {
  const base = cn('h-4 w-4 shrink-0', className);
  switch (priority) {
    case 'Urgent':
      return <AlertOctagon className={cn(base, 'text-rose-600 dark:text-rose-400')} />;
    case 'High':
      return <SignalHigh className={cn(base, 'text-amber-600 dark:text-amber-400')} />;
    case 'Medium':
      return <SignalMedium className={cn(base, 'text-blue-600 dark:text-blue-400')} />;
    case 'Low':
      return <SignalLow className={cn(base, 'text-slate-500 dark:text-slate-400')} />;
    case 'No Priority':
      return <Minus className={cn(base, 'text-slate-400 dark:text-slate-500')} />;
  }
}

export function projectStatusTextClass(status: ProjectStatus): string {
  switch (status) {
    case 'In Progress':
      return 'text-blue-700 dark:text-blue-400';
    case 'Completed':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'Cancelled':
      return 'text-slate-500 dark:text-slate-400';
    case 'Planned':
    default:
      return 'text-indigo-700 dark:text-indigo-400';
  }
}

export function Modal({
  open,
  onClose,
  title,
  description,
  maxWidth = 'max-w-lg',
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
      />
      <div
        className={cn(
          'relative z-10 flex max-h-[88vh] w-full flex-col overflow-hidden rounded-xl border bg-white shadow-xl dark:bg-[#0F172A]',
          'border-slate-200 dark:border-slate-800',
          maxWidth
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              {title}
            </h2>
            {description && (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  destructive = true,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} maxWidth="max-w-md">
      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{message}</p>
      <div className="mt-6 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={cn(
            'rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors',
            destructive
              ? 'bg-rose-600 hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500'
              : 'bg-blue-600 hover:bg-blue-700'
          )}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white/60 px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900/40">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-400">
        {icon}
      </div>
      <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
