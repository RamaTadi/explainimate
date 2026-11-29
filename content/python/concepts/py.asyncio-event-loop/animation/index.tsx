import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.asyncio-event-loop',
  title: 'asyncio: coroutines and the event loop',
  assumes: 'Python 3',
  chapters: [
    { slug: 'one-thread', title: 'Two waits, one thread', load: () => import('./chapters/01-one-thread') },
    { slug: 'coroutines', title: 'Coroutines', load: () => import('./chapters/02-coroutines') },
    { slug: 'tasks', title: 'Tasks', load: () => import('./chapters/03-tasks') },
    { slug: 'the-event-loop', title: 'Inside the event loop', load: () => import('./chapters/04-the-event-loop') },
    { slug: 'blocking', title: 'One blocking call freezes everything', load: () => import('./chapters/05-blocking') },
    { slug: 'fixes-and-answer', title: 'Fixes, and the answer', load: () => import('./chapters/06-fixes-and-answer') },
  ],
});
