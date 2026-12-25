import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.vertical-vs-horizontal-scaling',
  title: 'Vertical vs horizontal scaling',
  assumes: 'web services under load',
  chapters: [{ slug: 'bigger-or-more', title: 'Bigger or more', load: () => import('./chapters/01-bigger-or-more') }],
});
