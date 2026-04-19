import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { Plus, X } from 'lucide-react';

interface MemberManagerProps {
  onClose: () => void;
}

export function MemberManager({ onClose }: MemberManagerProps) {
  const { members, tasks, addMember, updateMember, deleteMember } = useStore();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');

  const handleAdd = async () => {
    if (!newName.trim()) return;
    const colors = ['#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#22c55e', '#f97316'];
    await addMember({ name: newName.trim(), avatar_color: colors[Math.floor(Math.random() * colors.length)] });
    setNewName('');
    setShowAdd(false);
  };

  const handleEdit = (id: number) => {
    const m = members.find((m) => m.id === id);
    if (m) {
      setEditingId(id);
      setEditName(m.name);
    }
  };

  const handleSave = async (id: number) => {
    if (!editName.trim()) return;
    await updateMember(id, { name: editName.trim() });
    setEditingId(null);
  };

  const handleDelete = async (id: number) => {
    const memberTasks = tasks.filter((t) => t.assignee_id === id);
    if (memberTasks.length > 0 && !confirm(`该成员有 ${memberTasks.length} 个任务，确定删除？`)) return;
    await deleteMember(id);
  };

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">团队成员</h3>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="space-y-2 mb-4">
        {members.map((member) => (
          <div key={member.id} className="flex items-center gap-2 p-2 rounded-md hover:bg-accent/50">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-white text-sm flex-shrink-0"
              style={{ backgroundColor: member.avatar_color }}
            >
              {member.name.charAt(0)}
            </div>
            {editingId === member.id ? (
              <div className="flex-1 flex gap-1">
                <Input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSave(member.id)}
                  className="h-7 text-sm"
                  autoFocus
                />
                <Button size="sm" className="h-7 px-2" onClick={() => handleSave(member.id)}>保存</Button>
              </div>
            ) : (
              <div className="flex-1 min-w-0">
                <span className="text-sm truncate">{member.name}</span>
              </div>
            )}
            {editingId !== member.id && (
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => handleEdit(member.id)}>✏</Button>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-red-500" onClick={() => handleDelete(member.id)}>✕</Button>
              </div>
            )}
          </div>
        ))}
      </div>

      {showAdd ? (
        <div className="flex gap-2">
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="成员名称"
            className="h-8 text-sm"
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            autoFocus
          />
          <Button size="sm" className="h-8" onClick={handleAdd}>添加</Button>
          <Button variant="ghost" size="sm" className="h-8" onClick={() => { setShowAdd(false); setNewName(''); }}>取消</Button>
        </div>
      ) : (
        <Button variant="outline" size="sm" className="w-full" onClick={() => setShowAdd(true)}>
          <Plus className="w-3.5 h-3.5 mr-1" />
          添加成员
        </Button>
      )}
    </div>
  );
}
