import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.disk-scheduling',
  title: 'Disk scheduling: FCFS, SSTF, SCAN',
  assumes: 'A spinning hard disk with tracks numbered 0 to 199',
  chapters: [{ slug: 'three-head-paths', title: 'Three paths for one head', load: () => import('./chapters/01-three-head-paths') }],
});
