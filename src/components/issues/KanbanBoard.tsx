import React, { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useDroppable,
  useDraggable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { Plus } from 'lucide-react';
import { useTrinex } from '../../context/TrinexContext';
import { Avatar, PriorityIcon, StatusIcon } from '../ui/Primitives';
import { ISSUE_STATUSES, type Issue, type IssueStatus } from '../../types';
import { cn, formatCompactDate, isIssueOverdue } from '../../services/utils';

function IssueCardContent({ issue, isDragging }: { issue: Issue; isDragging?: boolean }) {
  const { getMemberById, getLabelById } = useTrinex();
  const assignee = getMemberById(issue.assigneeId);
  const overdue = isIssueOverdue(issue);

  return (
    <div
      className={cn(
        'rounded-lg border bg-white p-3.5 text-left transition-shadow dark:bg-[#111A2C]',
        isDragging
          ? 'border-blue-500 shadow-lg ring-1 ring-blue-500/30'
          : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-medium tabular-nums text-slate-500 dark:text-slate-400">
          {issue.identifier}
        </span>
        <PriorityIcon priority={issue.priority} className="h-3.5 w-3.5" />
      </div>

      <p className="mt-2 line-clamp-2 text-[13px] font-medium leading-snug text-slate-900 dark:text-slate-100">
        {issue.title}
      </p>

      {issue.labelIds.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
          {issue.labelIds.slice(0, 3).map((lid) => {
            const lbl = getLabelById(lid);
            if (!lbl) return null;
            return (
              <span key={lid} className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: lbl.color }} />
                <span>{lbl.name}</span>
              </span>
            );
          })}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
        <span
          className={cn(
            'text-[11px] tabular-nums',
            overdue ? 'font-medium text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
          )}
        >
          {issue.dueDate ? formatCompactDate(issue.dueDate) : 'No due date'}
        </span>
        {assignee ? (
          <Avatar name={assignee.name} src={assignee.avatarUrl} size="xs" />
        ) : (
          <span className="text-[11px] text-slate-400">Unassigned</span>
        )}
      </div>
    </div>
  );
}

function DraggableIssueCard({ issue, onSelect }: { issue: Issue; onSelect: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: issue.id,
    data: { status: issue.status },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={() => onSelect(issue.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(issue.id);
        }
      }}
      className={cn(
        'cursor-grab touch-manipulation rounded-lg active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
        isDragging && 'opacity-30'
      )}
    >
      <IssueCardContent issue={issue} />
    </div>
  );
}

function KanbanColumn({
  status,
  issues,
  onSelectIssue,
  onAddIssue,
}: {
  status: IssueStatus;
  issues: Issue[];
  onSelectIssue: (id: string) => void;
  onAddIssue: (status: IssueStatus) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex w-[284px] shrink-0 flex-col rounded-xl border p-3 transition-colors',
        isOver
          ? 'border-blue-500/70 bg-blue-50/40 dark:border-blue-500/60 dark:bg-blue-950/20'
          : 'border-slate-200/90 bg-slate-100/60 dark:border-slate-800/80 dark:bg-[#0D1526]'
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2 min-w-0">
          <StatusIcon status={status} />
          <h3 className="truncate font-display text-xs font-semibold text-slate-800 dark:text-slate-100">
            {status}
          </h3>
          <span className="font-mono text-xs tabular-nums text-slate-400">{issues.length}</span>
        </div>
        <button
          type="button"
          onClick={() => onAddIssue(status)}
          aria-label={`Add issue to ${status}`}
          className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex min-h-[160px] flex-1 flex-col gap-2.5">
        {issues.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-slate-200/90 px-3 py-8 text-center text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500">
            Drop issue here
          </div>
        ) : (
          issues.map((issue) => (
            <DraggableIssueCard key={issue.id} issue={issue} onSelect={onSelectIssue} />
          ))
        )}
      </div>
    </div>
  );
}

export function KanbanBoard({
  issues,
  defaultProjectId,
  defaultCycleId,
}: {
  issues: Issue[];
  defaultProjectId?: string;
  defaultCycleId?: string;
}) {
  const { moveIssueStatus, setSelectedIssueId, setCreateIssueOpen } = useTrinex();
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } })
  );

  const grouped = useMemo(() => {
    const map: Record<IssueStatus, Issue[]> = {
      Backlog: [],
      Todo: [],
      'In Progress': [],
      Done: [],
      Cancelled: [],
    };
    for (const issue of issues) {
      map[issue.status].push(issue);
    }
    return map;
  }, [issues]);

  const activeIssue = useMemo(() => issues.find((i) => i.id === activeId) ?? null, [issues, activeId]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;
    const issueId = String(active.id);
    const targetStatus = String(over.id) as IssueStatus;
    if (!ISSUE_STATUSES.includes(targetStatus)) return;
    const current = issues.find((i) => i.id === issueId);
    if (current && current.status !== targetStatus) {
      moveIssueStatus(issueId, targetStatus);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-3.5 overflow-x-auto pb-4">
        {ISSUE_STATUSES.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            issues={grouped[status]}
            onSelectIssue={setSelectedIssueId}
            onAddIssue={(st) =>
              setCreateIssueOpen(true, {
                status: st,
                projectId: defaultProjectId ?? null,
                cycleId: defaultCycleId ?? null,
              })
            }
          />
        ))}
      </div>

      <DragOverlay>
        {activeIssue ? (
          <div className="w-[260px] rotate-1">
            <IssueCardContent issue={activeIssue} isDragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
