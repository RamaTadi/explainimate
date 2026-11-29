import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.asyncio-event-loop',
  title: 'asyncio: coroutines and the event loop',
  assumes: 'CPython 3.12, asyncio default event loop on Linux (selector = epoll)',
  chapters: [
    { slug: 'one-thread', title: 'Two waits, one thread', load: () => import('./chapters/01-one-thread') },
    { slug: 'coroutine-objects', title: 'Coroutine objects: paused calls', load: () => import('./chapters/02-coroutine-objects') },
    { slug: 'tasks', title: 'Tasks put coroutines on the loop', load: () => import('./chapters/03-tasks') },
    { slug: 'inside-the-loop', title: 'Inside the loop: ready queue, timers, selector', load: () => import('./chapters/04-inside-the-loop') },
    { slug: 'what-await-does', title: 'What await actually does', load: () => import('./chapters/05-what-await-does') },
    { slug: 'blocking', title: 'One blocking call freezes everything', load: () => import('./chapters/06-blocking') },
    { slug: 'to-thread', title: 'Escape hatches: to_thread and executors', load: () => import('./chapters/07-to-thread') },
    { slug: 'gather-taskgroup', title: 'Many at once: gather vs TaskGroup', load: () => import('./chapters/08-gather-taskgroup') },
  ],
});
