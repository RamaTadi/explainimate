import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.names-objects-and-binding',
  title: 'Names, objects and assignment',
  assumes: 'CPython 3.12+ (semantics are the same in every Python 3)',
  chapters: [
    { slug: 'boxes-or-labels', title: 'Boxes or labels?', load: () => import('./chapters/01-boxes-or-labels') },
    { slug: 'what-assignment-does', title: 'What `=` actually does', load: () => import('./chapters/02-what-assignment-does') },
    { slug: 'rebind-vs-mutate', title: 'Rebinding vs mutating', load: () => import('./chapters/03-rebind-vs-mutate') },
    { slug: 'augmented-assignment', title: '`+=` and the tuple trap', load: () => import('./chapters/04-augmented-assignment') },
    { slug: 'containers-hold-references', title: 'Containers hold references', load: () => import('./chapters/05-containers-hold-references') },
    { slug: 'the-model', title: 'The model, and the interview answer', load: () => import('./chapters/06-the-model') },
  ],
});
