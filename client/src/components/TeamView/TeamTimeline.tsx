import { useState, useMemo } from 'react';
import { subDays, addDays, eachDayOfInterval, startOfWeek, endOfWeek, max, min } from 'date-fns';
import { useStore } from '../../store/useStore';
import { TimelineHeader } from '../Timeline/TimelineHeader';
import { TaskBlock } from '../Task/TaskBlock';
import { TaskForm } from '../Task/TaskForm';
import { DAY_WIDTH, ROW_HEIGHT, SIDEBAR_WIDTH } from '../../lib/date';
import { computeLanes } from '../../lib/lane';
import type { Task } from '../../api/client';

const LANE_PADDING = 2;

export function TeamTimeline() {
  const { projects, tasks, members, updateTask } = useStore();
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showForm, setShowForm] = useState(false);

  const dateRange = useMemo(() => {
    if (tasks.length === 0) {
      const today = new Date();
      return { start: subDays(today, 7), end: addDays(today, 21) };
    }
    const allStarts = tasks.map((t) => new Date(t.start_date));
    const allEnds = tasks.map((t) => new Date(t.end_date));
    const start = subDays(startOfWeek(min(allStarts)!, { weekStartsOn: 1 }), 0);
    const end = addDays(endOfWeek(max(allEnds)!, { weekStartsOn: 1 }), 7);
    return { start, end };
  }, [tasks]);

  const totalDays = eachDayOfInterval({ start: dateRange.start, end: dateRange.end }).length;
  const timelineWidth = totalDays * DAY_WIDTH;
  const totalWidth = SIDEBAR_WIDTH + timelineWidth;
  const todayIndex = eachDayOfInterval({ start: dateRange.start, end: dateRange.end }).findIndex(
    (d) => d.toDateString() === new Date().toDateString()
  );

  const handleEdit = (task: Task) => { setEditingTask(task); setShowForm(true); };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-auto">
        <TimelineHeader startDate={dateRange.start} endDate={dateRange.end} totalWidth={totalWidth} />

        <div style={{ width: totalWidth }}>
          {members.map((member) => {
            const memberTasks = tasks
              .filter((t) => t.assignee_id === member.id)
              .sort((a, b) => a.sort_order - b.sort_order);
            const lanes = computeLanes(memberTasks);
            const numLanes = lanes.length || 1;
            const memberHeight = numLanes * ROW_HEIGHT + (numLanes - 1) * LANE_PADDING;

            return (
              <div key={member.id} className="flex border-b" style={{ height: memberHeight }}>
                {/* Sidebar label */}
                <div
                  className="flex-shrink-0 border-r bg-card flex items-center gap-2 px-3 sticky left-0 z-10"
                  style={{ width: SIDEBAR_WIDTH }}
                >
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs flex-shrink-0"
                    style={{ backgroundColor: member.avatar_color }}
                  >
                    {member.name.charAt(0)}
                  </div>
                  <span className="text-sm font-medium truncate">{member.name}</span>
                </div>

                {/* Timeline area with multiple lanes */}
                <div className="relative" style={{ width: timelineWidth, height: memberHeight }}>
                  {eachDayOfInterval({ start: dateRange.start, end: dateRange.end }).map((_, i) => (
                    <div
                      key={i}
                      className="absolute top-0 border-r"
                      style={{ left: i * DAY_WIDTH, width: DAY_WIDTH, height: memberHeight }}
                    />
                  ))}

                  {todayIndex >= 0 && (
                    <div
                      className="absolute top-0 w-0.5 bg-red-400 z-10 pointer-events-none"
                      style={{ left: todayIndex * DAY_WIDTH, height: memberHeight }}
                    />
                  )}

                  {lanes.map((lane, laneIdx) => {
                    const laneTop = laneIdx * (ROW_HEIGHT + LANE_PADDING);
                    return (
                      <div key={laneIdx} className="absolute" style={{ top: laneTop, width: timelineWidth, height: ROW_HEIGHT }}>
                        {lane.map((task) => {
                          const project = projects.find((p) => p.id === task.project_id);
                          return (
                            <TaskBlock
                              key={task.id}
                              task={task}
                              startDate={dateRange.start}
                              endDate={dateRange.end}
                              projectColor={project?.color || '#94a3b8'}
                              onUpdate={updateTask}
                              onDelete={async () => {}}
                              onEdit={handleEdit}
                              allTasks={tasks}
                            />
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <TaskForm
        task={editingTask}
        open={showForm}
        onClose={() => { setShowForm(false); setEditingTask(null); }}
      />
    </div>
  );
}
