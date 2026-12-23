import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.abstraction',
  title: 'Abstraction',
  assumes: 'Python 3 classes; the idea is the same in any object-oriented language',
  chapters: [{ slug: 'driver-and-engine', title: 'What the driver sees', load: () => import('./chapters/01-driver-and-engine') }],
});
