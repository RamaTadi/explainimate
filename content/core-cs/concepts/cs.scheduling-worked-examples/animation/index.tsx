import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.scheduling-worked-examples',
  title: 'Worked scheduling problems: Gantt charts and waiting time',
  assumes: 'a single CPU; non-preemptive SJF; round robin with a 2 ms quantum; illustrative milliseconds',
  chapters: [{ slug: 'one-table-three-schedules', title: 'One table, three schedules', load: () => import('./chapters/01-one-table-three-schedules') }],
});
