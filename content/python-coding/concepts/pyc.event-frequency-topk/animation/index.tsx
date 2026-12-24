import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.event-frequency-topk',
  title: "Top K most frequent events",
  assumes: 'Python 3',
  chapters: [{ slug: 'count-rank-cut', title: "Top K most frequent events", load: () => import('./chapters/01-count-rank-cut') }],
});
