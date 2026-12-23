import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.paging-basics',
  title: 'Paging: logical vs physical addresses, pages, frames',
  assumes: 'A general-purpose OS on a CPU with paging hardware',
  chapters: [{ slug: 'pages-into-frames', title: 'Pages into any free frame', load: () => import('./chapters/01-pages-into-frames') }],
});
