import { format, differenceInDays, eachDayOfInterval, startOfWeek, endOfWeek, isToday, isBefore, isAfter, getWeek } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export function formatDate(d: string | Date): string {
  return format(new Date(d), 'yyyy-MM-dd');
}

export function formatDateShort(d: string | Date): string {
  return format(new Date(d), 'M/d', { locale: zhCN });
}

export function getWeekLabel(d: Date): string {
  return `第${getWeek(d, { weekStartsOn: 1 })}周`;
}

export function getDaysInRange(start: string, end: string): string[] {
  return eachDayOfInterval({ start: new Date(start), end: new Date(end) }).map(formatDate);
}

export function daysBetween(start: string, end: string): number {
  return differenceInDays(new Date(end), new Date(start)) + 1;
}

export function isOverdue(endDate: string): boolean {
  return isBefore(new Date(endDate), new Date()) && !isToday(new Date(endDate));
}

export function isInRange(date: string, start: string, end: string): boolean {
  const d = new Date(date);
  return (isAfter(d, new Date(start)) || formatDate(d) === formatDate(start)) &&
         (isBefore(d, new Date(end)) || formatDate(d) === formatDate(end));
}

export const DAY_WIDTH = 36;
export const ROW_HEIGHT = 48;
export const HEADER_HEIGHT = 100;
export const SIDEBAR_WIDTH = 160;
