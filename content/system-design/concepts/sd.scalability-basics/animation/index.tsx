import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.scalability-basics',
  title: 'What scalability means',
  assumes: 'web services under load',
  chapters: [{ slug: 'load-grows', title: 'Load grows', load: () => import('./chapters/01-load-grows') }],
});
