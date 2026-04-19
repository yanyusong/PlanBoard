import { useState, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import type { Task } from '../../api/client';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { Select } from '../shared/Select';
import { Label } from '../shared/Label';
import { Dialog, DialogTitle, DialogFooter } from '../shared/Dialog';
import { Trash2, CheckCircle2, Circle } from 'lucide-react';

interface TaskFormProps {
  task: Task | null;
  defaultProjectId?: number;
  open: boolean;
  onClose: () => void;
}

export function TaskForm({ task, defaultProjectId, open, onClose }: TaskFormProps) {
  const { projects, members, tasks, addTask, updateTask, deleteTask } = useStore();
  const isNew = !task;

  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [status, setStatus] = useState<Task['status']>('pending');
  const [description, setDescription] = useState('');
  const [dependsOn, setDependsOn] = useState('');

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setProjectId(task.project_id?.toString() || '');
      setAssigneeId(task.assignee_id?.toString() || '');
      setStartDate(task.start_date);
      setEndDate(task.end_date);
      setPriority(task.priority);
      setStatus(task.status || 'pending');
      setDescription(task.description || '');
      setDependsOn(task.depends_on?.toString() || '');
    } else {
      setTitle('');
      setProjectId(defaultProjectId?.toString() || '');
      setAssigneeId('');
      setStartDate('');
      setEndDate('');
      setPriority('medium');
      setStatus('pending');
      setDescription('');
      setDependsOn('');
    }
  }, [task, defaultProjectId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !projectId || !startDate || !endDate) return;

    if (isNew) {
      await addTask({
        project_id: Number(projectId),
        assignee_id: assigneeId ? Number(assigneeId) : null,
        title,
        description,
        start_date: startDate,
        end_date: endDate,
        priority,
        status,
        depends_on: dependsOn ? Number(dependsOn) : null,
        sort_order: 0,
      });
    } else if (task) {
      await updateTask(task.id, {
        title,
        description,
        project_id: Number(projectId),
        assignee_id: assigneeId ? Number(assigneeId) : null,
        start_date: startDate,
        end_date: endDate,
        priority,
        status,
        depends_on: dependsOn ? Number(dependsOn) : null,
      });
    }
    onClose();
  };

  const handleDelete = async () => {
    if (task && confirm('确定删除此任务？')) {
      await deleteTask(task.id);
      onClose();
    }
  };

  const handleToggleStatus = async () => {
    if (!task) return;
    const newStatus = status === 'completed' ? 'pending' : 'completed';
    setStatus(newStatus);
    await updateTask(task.id, { status: newStatus });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <div className="flex items-center justify-between">
        <DialogTitle>{isNew ? '新建任务' : '编辑任务'}</DialogTitle>
        {!isNew && (
          <Button
            variant={status === 'completed' ? 'default' : 'outline'}
            size="sm"
            className="gap-1"
            style={status === 'completed' ? { backgroundColor: '#22c55e', color: '#fff' } : undefined}
            onClick={handleToggleStatus}
          >
            {status === 'completed' ? (
              <><CheckCircle2 className="w-3.5 h-3.5" /> 已完成</>
            ) : (
              <><Circle className="w-3.5 h-3.5" /> 标记完成</>
            )}
          </Button>
        )}
      </div>
      <form onSubmit={handleSubmit} className="space-y-3 mt-4">
        <div>
          <Label>任务名称</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="输入任务名称" required />
        </div>
        <div>
          <Label>任务详情</Label>
          <textarea
            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="输入任务描述、备注等详情信息"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label>所属项目</Label>
            <Select value={projectId} onChange={(e) => setProjectId(e.target.value)} required>
              <option value="">选择项目</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>负责人</Label>
            <Select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
              <option value="">未分配</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label>开始日期</Label>
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
          </div>
          <div>
            <Label>结束日期</Label>
            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <Label>优先级</Label>
            <Select value={priority} onChange={(e) => setPriority(e.target.value as Task['priority'])}>
              <option value="low">低</option>
              <option value="medium">中</option>
              <option value="high">高</option>
            </Select>
          </div>
          <div>
            <Label>状态</Label>
            <Select value={status} onChange={(e) => setStatus(e.target.value as Task['status'])}>
              <option value="pending">进行中</option>
              <option value="completed">已完成</option>
            </Select>
          </div>
          <div>
            <Label>前置任务</Label>
            <Select value={dependsOn} onChange={(e) => setDependsOn(e.target.value)}>
              <option value="">无</option>
              {tasks.filter((t) => t.id !== task?.id).map((t) => {
                const proj = projects.find((p) => p.id === t.project_id);
                return (
                  <option key={t.id} value={t.id}>[{proj?.name || ''}] {t.title}</option>
                );
              })}
            </Select>
          </div>
        </div>
        <DialogFooter>
          {!isNew && (
            <Button type="button" variant="destructive" size="sm" onClick={handleDelete}>
              <Trash2 className="w-3 h-3 mr-1" />
              删除
            </Button>
          )}
          <Button type="button" variant="outline" onClick={onClose}>取消</Button>
          <Button type="submit">{isNew ? '创建' : '保存'}</Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
