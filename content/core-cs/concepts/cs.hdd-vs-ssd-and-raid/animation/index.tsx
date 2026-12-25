import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.hdd-vs-ssd-and-raid',
  title: 'HDD vs SSD and RAID levels',
  assumes: 'Ordinary server or desktop storage',
  chapters: [{ slug: 'pull-a-disk', title: 'Pull a disk', load: () => import('./chapters/01-pull-a-disk') }],
});
