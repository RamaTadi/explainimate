import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.single-point-of-failure',
  title: 'Single point of failure',
  assumes: 'a web system with servers and a database',
  chapters: [{ slug: 'one-box-takes-all-down', title: 'One box takes all down', load: () => import('./chapters/01-one-box-takes-all-down') }],
});
