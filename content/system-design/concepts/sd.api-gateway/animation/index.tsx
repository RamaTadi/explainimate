import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.api-gateway',
  title: 'API gateway',
  assumes: 'web applications',
  chapters: [{ slug: 'one-front-door', title: 'One front door', load: () => import('./chapters/01-one-front-door') }],
});
