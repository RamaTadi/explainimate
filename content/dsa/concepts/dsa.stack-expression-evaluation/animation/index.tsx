import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.stack-expression-evaluation',
  title: 'Postfix evaluation and infix-to-postfix',
  assumes: 'Python 3; what a stack is',
  chapters: [{ slug: 'read-push-combine', title: 'Read, push, combine', load: () => import('./chapters/01-read-push-combine') }],
});
