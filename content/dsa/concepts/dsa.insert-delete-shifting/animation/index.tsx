import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.insert-delete-shifting',
  title: 'Insert and delete in the middle: shifting cost',
  assumes: 'arrays store items side by side; Python lists',
  chapters: [{ slug: 'make-room', title: 'Make room, close the gap', load: () => import('./chapters/01-make-room') }],
});
