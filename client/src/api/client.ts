const BASE = '';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) => request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  del: (path: string) => request(path, { method: 'DELETE' }),
};

export async function exportExcel() {
  const res = await fetch(`${BASE}/api/export/excel`);
  if (!res.ok) throw new Error(`导出失败: ${res.status}`);
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  a.download = `项目进度_${dateStr}.xlsx`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

export interface Project {
  id: number;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface Member {
  id: number;
  name: string;
  avatar_color: string;
  created_at: string;
}

export interface Task {
  id: number;
  project_id: number;
  assignee_id: number | null;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed';
  depends_on: number | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}
