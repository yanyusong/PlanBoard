import { cn } from '../../lib/utils';

interface ViewToggleProps {
  view: 'project' | 'team';
  onViewChange: (view: 'project' | 'team') => void;
}

export function ViewToggle({ view, onViewChange }: ViewToggleProps) {
  return (
    <div className="inline-flex rounded-md border bg-muted p-0.5">
      <button
        className={cn(
          'px-3 py-1 text-sm rounded-md transition-all',
          view === 'project' ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground'
        )}
        onClick={() => onViewChange('project')}
      >
        项目总览
      </button>
      <button
        className={cn(
          'px-3 py-1 text-sm rounded-md transition-all',
          view === 'team' ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground'
        )}
        onClick={() => onViewChange('team')}
      >
        团队总览
      </button>
    </div>
  );
}
