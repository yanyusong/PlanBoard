import { create } from 'zustand';
import type { Project, Member, Task } from '../api/client';

interface State {
  projects: Project[];
  members: Member[];
  tasks: Task[];
  loading: boolean;
  error: string | null;

  // Actions
  fetchAll: () => Promise<void>;
  addProject: (data: { name: string; color?: string }) => Promise<void>;
  updateProject: (id: number, data: Partial<Project>) => Promise<void>;
  deleteProject: (id: number) => Promise<void>;
  addMember: (data: { name: string; avatar_color?: string }) => Promise<void>;
  updateMember: (id: number, data: Partial<Member>) => Promise<void>;
  deleteMember: (id: number) => Promise<void>;
  addTask: (data: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateTask: (id: number, data: Partial<Task>) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;
}

export const useStore = create<State>((set, get) => ({
  projects: [],
  members: [],
  tasks: [],
  loading: false,
  error: null,

  fetchAll: async () => {
    set({ loading: true, error: null });
    try {
      const [projects, members, tasks] = await Promise.all([
        import('../api/client').then(({ api }) => api.get<Project[]>('/api/projects')),
        import('../api/client').then(({ api }) => api.get<Member[]>('/api/members')),
        import('../api/client').then(({ api }) => api.get<Task[]>('/api/tasks')),
      ]);
      set({ projects, members, tasks, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  addProject: async (data) => {
    const { api } = await import('../api/client');
    const project = await api.post<Project>('/api/projects', data);
    set((s) => ({ projects: [...s.projects, project] }));
  },

  updateProject: async (id, data) => {
    const { api } = await import('../api/client');
    const project = await api.put<Project>(`/api/projects/${id}`, data);
    set((s) => ({ projects: s.projects.map((p) => (p.id === id ? project : p)) }));
  },

  deleteProject: async (id) => {
    const { api } = await import('../api/client');
    await api.del(`/api/projects/${id}`);
    set((s) => ({ projects: s.projects.filter((p) => p.id !== id) }));
  },

  addMember: async (data) => {
    const { api } = await import('../api/client');
    const member = await api.post<Member>('/api/members', data);
    set((s) => ({ members: [...s.members, member] }));
  },

  updateMember: async (id, data) => {
    const { api } = await import('../api/client');
    const member = await api.put<Member>(`/api/members/${id}`, data);
    set((s) => ({ members: s.members.map((m) => (m.id === id ? member : m)) }));
  },

  deleteMember: async (id) => {
    const { api } = await import('../api/client');
    await api.del(`/api/members/${id}`);
    set((s) => ({ members: s.members.filter((m) => m.id !== id) }));
  },

  addTask: async (data) => {
    const { api } = await import('../api/client');
    const task = await api.post<Task>('/api/tasks', data);
    set((s) => ({ tasks: [...s.tasks, task] }));
  },

  updateTask: async (id, data) => {
    const { api } = await import('../api/client');
    const task = await api.put<Task>(`/api/tasks/${id}`, data);
    set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? task : t)) }));
  },

  deleteTask: async (id) => {
    const { api } = await import('../api/client');
    await api.del(`/api/tasks/${id}`);
    set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
  },
}));
