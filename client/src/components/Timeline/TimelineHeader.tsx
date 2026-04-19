import { format, startOfWeek, eachDayOfInterval, isToday, getWeek } from 'date-fns';
import { DAY_WIDTH, SIDEBAR_WIDTH } from '../../lib/date';

interface TimelineHeaderProps {
  startDate: Date;
  endDate: Date;
  totalWidth: number;
  showWeeks?: boolean;
}

function getWeekLabel(date: Date): string {
  return `第${getWeek(date, { weekStartsOn: 1 })}周`;
}

export function TimelineHeader({ startDate, endDate, totalWidth, showWeeks = true }: TimelineHeaderProps) {
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const todayIndex = days.findIndex((d) => isToday(d));

  const months: { label: string; days: Date[] }[] = [];
  let currentMonthStart = new Date(days[0].getFullYear(), days[0].getMonth(), 1);
  for (const day of days) {
    const ms = new Date(day.getFullYear(), day.getMonth(), 1);
    if (ms.getTime() !== currentMonthStart.getTime()) {
      months.push({ label: `${currentMonthStart.getMonth() + 1}月`, days: days.filter((d) => d >= currentMonthStart && d < ms) });
      currentMonthStart = ms;
    }
  }
  months.push({ label: `${currentMonthStart.getMonth() + 1}月`, days: days.filter((d) => d >= currentMonthStart) });

  const weeks: { label: string; days: Date[] }[] = [];
  let currentWeekStart = startOfWeek(days[0], { weekStartsOn: 1 });
  for (const day of days) {
    const ws = startOfWeek(day, { weekStartsOn: 1 });
    if (ws.getTime() !== currentWeekStart.getTime()) {
      weeks.push({ label: getWeekLabel(currentWeekStart), days: days.filter((d) => d >= currentWeekStart && d < ws) });
      currentWeekStart = ws;
    }
  }
  weeks.push({ label: getWeekLabel(currentWeekStart), days: days.filter((d) => d >= currentWeekStart) });

  const timelineAreaWidth = totalWidth - SIDEBAR_WIDTH;

  return (
    <div className="sticky top-0 z-30 bg-background border-b" style={{ width: totalWidth }}>
      <div className="flex">
        {/* Sidebar header cell */}
        <div
          className="flex-shrink-0 border-r bg-background sticky left-0 z-40"
          style={{ width: SIDEBAR_WIDTH }}
        />
        {/* Timeline header area */}
        <div className="relative flex-shrink-0" style={{ width: timelineAreaWidth }}>
          {/* Month row */}
          <div className="flex border-b bg-muted/50" style={{ height: '26px' }}>
            {months.map((m, i) => (
              <div key={i} className="text-sm font-semibold text-foreground text-center border-r flex items-center justify-center" style={{ width: m.days.length * DAY_WIDTH }}>
                {m.label}
              </div>
            ))}
          </div>
          {/* Week row */}
          {showWeeks && (
            <div className="flex border-b" style={{ height: '20px' }}>
              {weeks.map((w, i) => (
                <div key={i} className="text-xs text-muted-foreground text-center border-r border-dashed flex items-center justify-center" style={{ width: w.days.length * DAY_WIDTH }}>
                  {w.label}
                </div>
              ))}
            </div>
          )}
          {/* Day row */}
          <div className="flex" style={{ height: '44px' }}>
            {days.map((day, i) => {
              const todayFlag = isToday(day);
              const dayNames = ['日', '一', '二', '三', '四', '五', '六'];
              return (
                <div key={i} className={`flex-shrink-0 text-xs text-center border-r flex flex-col items-center justify-center ${todayFlag ? 'bg-blue-50 text-blue-600 font-bold' : 'text-muted-foreground'}`} style={{ width: DAY_WIDTH }}>
                  <div className="leading-none">{format(day, 'd')}</div>
                  <div className={`text-[10px] ${todayFlag ? 'text-blue-500' : 'opacity-50'}`}>{dayNames[day.getDay()]}</div>
                </div>
              );
            })}
          </div>
          {/* Today line */}
          {todayIndex >= 0 && (
            <div
              className="absolute top-0 w-0.5 bg-red-400 z-10 pointer-events-none"
              style={{ height: '100%', left: todayIndex * DAY_WIDTH }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
