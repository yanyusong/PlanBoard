import { useEffect, useState } from 'react';
import { useStore } from '../../store/useStore';
import { ViewToggle } from './ViewToggle';
import { ProjectTimeline } from '../ProjectView/ProjectTimeline';
import { TeamTimeline } from '../TeamView/TeamTimeline';
import { MemberManager } from '../MemberManager/MemberManager';
import { Button } from '../shared/Button';
import { Plus, Users, Download } from 'lucide-react';
import { exportExcel } from '../../api/client';

type ViewType = 'project' | 'team';

export function AppLayout() {
  const [view, setView] = useState<ViewType>('project');
  const [showMemberManager, setShowMemberManager] = useState(false);
  const [exporting, setExporting] = useState(false);
  const { fetchAll, loading } = useStore();

  useEffect(() => {
    fetchAll();
  }, []);

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b bg-card">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold">项目管理工具</h1>
          <ViewToggle view={view} onViewChange={setView} />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowMemberManager(!showMemberManager)}>
            <Users className="w-4 h-4 mr-1" />
            成员管理
          </Button>
          <Button variant="outline" size="sm" disabled={exporting} onClick={async () => {
            setExporting(true);
            try { await exportExcel(); } catch { alert('导出失败'); }
            finally { setExporting(false); }
          }}>
            <Download className="w-4 h-4 mr-1" />
            {exporting ? '导出中...' : '导出 Excel'}
          </Button>
        </div>
      </header>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 overflow-auto">
          {loading ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              加载中...
            </div>
          ) : view === 'project' ? (
            <ProjectTimeline />
          ) : (
            <TeamTimeline />
          )}
        </main>

        {/* Member manager sidebar */}
        {showMemberManager && (
          <aside className="w-64 border-l bg-card overflow-auto">
            <MemberManager onClose={() => setShowMemberManager(false)} />
          </aside>
        )}
      </div>
    </div>
  );
}
