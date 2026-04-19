import type { Task } from '../api/client';

// Compute lanes for overlapping tasks using interval graph coloring
// Returns an array of arrays, where each inner array is a lane of non-overlapping tasks
export function computeLanes(tasks: Task[]): Task[][] {
  if (tasks.length === 0) return [];

  const sorted = [...tasks].sort(
    (a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime()
  );

  const lanes: Task[][] = [];
  const laneEnds: string[] = [];

  for (const task of sorted) {
    let assigned = false;
    for (let i = 0; i < lanes.length; i++) {
      if (task.start_date > laneEnds[i]) {
        lanes[i].push(task);
        laneEnds[i] = task.end_date;
        assigned = true;
        break;
      }
    }
    if (!assigned) {
      lanes.push([task]);
      laneEnds.push(task.end_date);
    }
  }

  return lanes;
}
