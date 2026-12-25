import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.segmentation',
  title: 'Segmentation',
  assumes: 'The classic textbook model; addresses and sizes are illustrative',
  chapters: [{ slug: 'base-and-limit-per-segment', title: 'Base and limit per segment', load: () => import('./chapters/01-base-and-limit-per-segment') }],
});
