import { useRef, useState, useCallback } from 'react';
import { eachDayOfInterval, addDays } from 'date-fns';
import { DAY_WIDTH, ROW_HEIGHT, isOverdue, formatDate } from '../../lib/date';
import type { Task } from '../../api/client';
import { Check } from 'lucide-react';

interface TaskBlockProps {
  task: Task;
  startDate: Date;
  endDate: Date;
  projectColor: string;
  memberName?: string;
  memberColor?: string;
  onUpdate: (id: number, data: Partial<Task>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onEdit: (task: Task) => void;
  allTasks: Task[];
}

export function TaskBlock({ task, startDate, endDate, projectColor, memberName, memberColor, onUpdate, onDelete, onEdit, allTasks }: TaskBlockProps) {
  const blockRef = useRef<HTMLDivElement>(null);

  // Ref holds live drag state — no stale closures
  const dragRef = useRef<{
    type: 'drag' | 'resize-left' | 'resize-right';
    startX: number;
    origStart: string;
    origEnd: string;
    previewStart: string | null;
    previewEnd: string | null;
  } | null>(null);

  // Force re-render during drag
  const [dragState, setDragState] = useState<{ previewStart: string | null; previewEnd: string | null; active: boolean }>({
    previewStart: null,
    previewEnd: null,
    active: false,
  });

  const effectiveStart = dragState.previewStart ?? task.start_date;
  const effectiveEnd = dragState.previewEnd ?? task.end_date;
  const active = dragState.active;

  const offsetDays = eachDayOfInterval({ start: startDate, end: new Date(effectiveStart) }).length - 1;
  const taskDays = eachDayOfInterval({ start: new Date(effectiveStart), end: new Date(effectiveEnd) }).length;
  const left = offsetDays * DAY_WIDTH;
  const width = Math.max(taskDays * DAY_WIDTH, DAY_WIDTH);
  const overdue = isOverdue(effectiveEnd);

  const priorityBg: Record<string, string> = {
    high: '#fecaca',
    medium: '#bfdbfe',
    low: '#bbf7d0',
  };

  const priorityBorder: Record<string, string> = {
    high: 'border-red-500',
    medium: 'border-blue-500',
    low: 'border-green-500',
  };

  const onMove = useCallback((e: MouseEvent) => {
    const drag = dragRef.current;
    if (!drag) return;

    const dx = e.clientX - drag.startX;
    const dayShift = Math.round(dx / DAY_WIDTH);
    let ps = drag.previewStart;
    let pe = drag.previewEnd;

    if (drag.type === 'drag') {
      ps = formatDate(addDays(new Date(drag.origStart), dayShift));
      pe = formatDate(addDays(new Date(drag.origEnd), dayShift));
    } else if (drag.type === 'resize-right') {
      const newEnd = addDays(new Date(drag.origEnd), dayShift);
      if (newEnd >= new Date(drag.origStart)) {
        pe = formatDate(newEnd);
      }
    } else if (drag.type === 'resize-left') {
      const newStart = addDays(new Date(drag.origStart), dayShift);
      if (newStart <= new Date(drag.origEnd)) {
        ps = formatDate(newStart);
      }
    }

    drag.previewStart = ps;
    drag.previewEnd = pe;
    setDragState({ previewStart: ps, previewEnd: pe, active: true });
  }, []);

  const onUp = useCallback(() => {
    const drag = dragRef.current;
    if (!drag) return;

    if (drag.previewStart || drag.previewEnd) {
      onUpdate(task.id, {
        ...(drag.previewStart && { start_date: drag.previewStart }),
        ...(drag.previewEnd && { end_date: drag.previewEnd }),
      });
    }

    dragRef.current = null;
    setDragState({ previewStart: null, previewEnd: null, active: false });
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onUp);
  }, [task.id, onUpdate, onMove]);

  const startInteraction = useCallback((type: 'drag' | 'resize-left' | 'resize-right', e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    dragRef.current = {
      type,
      startX: e.clientX,
      origStart: task.start_date,
      origEnd: task.end_date,
      previewStart: null,
      previewEnd: null,
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, [task.start_date, task.end_date, onMove, onUp]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.resize-handle')) return;
    startInteraction('drag', e);
  }, [startInteraction]);

  const handleResizeStart = useCallback((side: 'left' | 'right', e: React.MouseEvent) => {
    startInteraction(side === 'left' ? 'resize-left' : 'resize-right', e);
  }, [startInteraction]);

  return (
    <div
      ref={blockRef}
      className={`absolute top-1 rounded-md border-l-4 shadow-sm cursor-grab active:cursor-grabbing transition-shadow hover:shadow-md ${
        priorityBorder[task.priority]
      } ${overdue ? 'opacity-70' : ''} ${active ? 'shadow-lg z-10 opacity-90' : ''} ${
        task.status === 'completed' ? 'opacity-60' : ''
      }`}
      style={{
        left,
        width,
        height: ROW_HEIGHT - 8,
        backgroundColor: overdue ? '#fecaca' : priorityBg[task.priority],
      }}
      onMouseDown={handleMouseDown}
      onDoubleClick={() => onEdit(task)}
    >
      {/* Left resize handle */}
      <div
        className="resize-handle absolute left-0 top-0 w-1.5 h-full cursor-col-resize hover:bg-blue-400/30 rounded-l"
        onMouseDown={(e) => handleResizeStart('left', e)}
      />

      {/* Task content */}
      <div className="px-2 py-1 h-full flex items-center overflow-hidden gap-1">
        {task.status === 'completed' && (
          <Check className="w-3.5 h-3.5 text-green-600 flex-shrink-0" />
        )}
        <span className={`text-xs font-semibold truncate select-none text-foreground ${task.status === 'completed' ? 'line-through' : ''}`}>
          {task.title}
        </span>
        {memberName && (
          <span
            className="ml-1 flex-shrink-0 w-5 h-5 rounded-full text-white text-[10px] flex items-center justify-center"
            style={{ backgroundColor: memberColor }}
          >
            {memberName.charAt(0)}
          </span>
        )}
      </div>

      {/* Right resize handle */}
      <div
        className="resize-handle absolute right-0 top-0 w-1.5 h-full cursor-col-resize hover:bg-blue-400/30 rounded-r"
        onMouseDown={(e) => handleResizeStart('right', e)}
      />

      {/* Priority indicator */}
      <div
        className="absolute top-0.5 right-1 w-1.5 h-1.5 rounded-full"
        style={{
          backgroundColor: task.priority === 'high' ? '#ef4444' : task.priority === 'medium' ? '#3b82f6' : '#22c55e',
        }}
      />
    </div>
  );
}
