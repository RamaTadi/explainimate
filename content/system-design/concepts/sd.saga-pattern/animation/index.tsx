import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.saga-pattern',
  title: "Saga pattern",
  assumes: "Services that each own their own database",
  chapters: [{ slug: 'undo-backwards', title: "Undo backwards", load: () => import('./chapters/01-undo-backwards') }],
});
