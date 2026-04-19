import { useState, useMemo } from 'react';
import { subDays, addDays, eachDayOfInterval, startOfWeek, endOfWeek, max, min } from 'date-fns';
import { useStore } from '../../store/useStore';
import { TimelineHeader } from '../Timeline/TimelineHeader';
import { TaskBlock } from '../Task/TaskBlock';
import { TaskForm } from '../Task/TaskForm';
import { DAY_WIDTH, ROW_HEIGHT, SIDEBAR_WIDTH } from '../../lib/date';
import { computeLanes } from '../../lib/lane';
import type { Project, Task } from '../../api/client';
import { Plus, Trash2, Edit3 } from 'lucide-react';

const LANE_PADDING = 2;

export function ProjectTimeline() {
  const { projects, tasks, members, updateTask, updateProject, addProject, deleteProject } = useStore();
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [newTaskProjectId, setNewTaskProjectId] = useState<number | undefined>(undefined);
  const [showForm, setShowForm] = useState(false);
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [editProjectName, setEditProjectName] = useState('');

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

  const handleEdit = (task: Task) => { setEditingTask(task); setNewTaskProjectId(undefined); setShowForm(true); };
  const handleNewTask = (projectId: number) => {
    setEditingTask(null);
    setNewTaskProjectId(projectId);
    setShowForm(true);
  };

  const handleAddProject = async () => {
    if (!newProjectName.trim()) return;
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];
    await addProject({ name: newProjectName.trim(), color: colors[Math.floor(Math.random() * colors.length)] });
    setNewProjectName('');
    setShowAddProject(false);
  };

  const handleEditProject = (project: Project) => {
    setEditingProjectId(project.id);
    setEditProjectName(project.name);
  };

  const handleSaveProject = async (id: number) => {
    if (!editProjectName.trim()) return;
    await updateProject(id, { name: editProjectName.trim() });
    setEditingProjectId(null);
  };

  const handleDeleteProject = async (id: number) => {
    const projectTasks = tasks.filter((t) => t.project_id === id);
    if (projectTasks.length > 0 && !confirm(`该项目有 ${projectTasks.length} 个任务，确定删除？`)) return;
    await deleteProject(id);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-auto">
        <TimelineHeader startDate={dateRange.start} endDate={dateRange.end} totalWidth={totalWidth} />

        <div style={{ width: totalWidth }}>
          {projects.map((project) => {
            const projectTasks = tasks
              .filter((t) => t.project_id === project.id)
              .sort((a, b) => a.sort_order - b.sort_order);
            const lanes = computeLanes(projectTasks);
            const numLanes = lanes.length || 1;
            const projectHeight = numLanes * ROW_HEIGHT + (numLanes - 1) * LANE_PADDING;

            return (
              <div key={project.id} className="flex border-b" style={{ height: projectHeight }}>
                {/* Sidebar label */}
                <div
                  className="flex-shrink-0 border-r bg-card flex items-center justify-between px-2 hover:bg-accent/50 sticky left-0 z-10 group"
                  style={{ width: SIDEBAR_WIDTH }}
                >
                  {editingProjectId === project.id ? (
                    <div className="flex items-center gap-1 flex-1 min-w-0">
                      <input
                        className="flex h-6 w-full rounded border border-input bg-background px-1 text-xs"
                        value={editProjectName}
                        onChange={(e) => setEditProjectName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveProject(project.id)}
                        onBlur={() => handleSaveProject(project.id)}
                        autoFocus
                      />
                    </div>
                  ) : (
                    <div
                      className="flex items-center gap-1.5 min-w-0 flex-1 cursor-pointer"
                      onDoubleClick={() => handleEditProject(project)}
                    >
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: project.color }} />
                      <span className="text-sm font-medium truncate">{project.name}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-0.5 flex-shrink-0">
                    <button
                      className="text-muted-foreground hover:text-foreground p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleNewTask(project.id)}
                      title="添加任务"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    {editingProjectId !== project.id && (
                      <>
                        <button
                          className="text-muted-foreground hover:text-foreground p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => handleEditProject(project)}
                          title="重命名"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button
                          className="text-red-400 hover:text-red-600 p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => handleDeleteProject(project.id)}
                          title="删除项目"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Timeline area with multiple lanes */}
                <div className="relative" style={{ width: timelineWidth, height: projectHeight }}>
                  {/* Grid lines spanning all lanes */}
                  {eachDayOfInterval({ start: dateRange.start, end: dateRange.end }).map((_, i) => (
                    <div
                      key={i}
                      className="absolute top-0 border-r"
                      style={{ left: i * DAY_WIDTH, width: DAY_WIDTH, height: projectHeight }}
                    />
                  ))}

                  {/* Today line */}
                  {todayIndex >= 0 && (
                    <div
                      className="absolute top-0 w-0.5 bg-red-400 z-10 pointer-events-none"
                      style={{ left: todayIndex * DAY_WIDTH, height: projectHeight }}
                    />
                  )}

                  {/* Lane rows */}
                  {lanes.map((lane, laneIdx) => {
                    const laneTop = laneIdx * (ROW_HEIGHT + LANE_PADDING);
                    return (
                      <div key={laneIdx} className="absolute" style={{ top: laneTop, width: timelineWidth, height: ROW_HEIGHT }}>
                        {lane.map((task) => {
                          const member = members.find((m) => m.id === task.assignee_id);
                          return (
                            <TaskBlock
                              key={task.id}
                              task={task}
                              startDate={dateRange.start}
                              endDate={dateRange.end}
                              projectColor={project.color}
                              memberName={member?.name}
                              memberColor={member?.avatar_color}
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

          {/* Add project row */}
          <div className="flex border-b" style={{ height: ROW_HEIGHT }}>
            <div
              className="flex-shrink-0 border-r bg-card flex items-center sticky left-0 z-10"
              style={{ width: SIDEBAR_WIDTH }}
            >
              {showAddProject ? (
                <div className="flex items-center gap-1 px-2 w-full">
                  <input
                    className="flex h-6 w-full rounded border border-input bg-background px-1 text-xs"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleAddProject(); if (e.key === 'Escape') { setShowAddProject(false); setNewProjectName(''); } }}
                    placeholder="项目名称"
                    autoFocus
                  />
                  <button className="text-xs text-blue-500 hover:text-blue-700 flex-shrink-0" onClick={handleAddProject}>确定</button>
                  <button className="text-xs text-muted-foreground hover:text-foreground flex-shrink-0" onClick={() => { setShowAddProject(false); setNewProjectName(''); }}>取消</button>
                </div>
              ) : (
                <button
                  className="flex items-center gap-1 px-3 text-sm text-muted-foreground hover:text-foreground w-full"
                  onClick={() => setShowAddProject(true)}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>添加项目</span>
                </button>
              )}
            </div>
            <div style={{ width: timelineWidth }} />
          </div>
        </div>
      </div>

      <TaskForm
        task={editingTask}
        defaultProjectId={newTaskProjectId}
        open={showForm}
        onClose={() => { setShowForm(false); setEditingTask(null); setNewTaskProjectId(undefined); }}
      />
    </div>
  );
}
