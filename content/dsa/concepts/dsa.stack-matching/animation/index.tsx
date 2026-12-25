import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.stack-matching',
  title: 'Matching brackets with a stack',
  assumes: 'Python 3; what a stack is',
  chapters: [{ slug: 'push-opens-pop-closes', title: 'Push opens, pop closes', load: () => import('./chapters/01-push-opens-pop-closes') }],
});
