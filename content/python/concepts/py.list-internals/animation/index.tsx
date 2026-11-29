import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.list-internals',
  title: 'How a list works',
  assumes: 'Python 3',
  chapters: [
    { slug: 'a-row-of-references', title: 'A list is a row of references', load: () => import('./chapters/01-a-row-of-references') },
    { slug: 'indexing', title: 'Indexing vs searching', load: () => import('./chapters/02-indexing') },
    { slug: 'room-to-grow', title: 'Room to grow', load: () => import('./chapters/03-room-to-grow') },
    { slug: 'why-append-is-fast', title: 'Why append is still fast', load: () => import('./chapters/04-why-append-is-fast') },
    { slug: 'front-of-list', title: 'The front of a list is slow', load: () => import('./chapters/05-front-of-list') },
    { slug: 'sort', title: 'Sorting', load: () => import('./chapters/06-sort') },
    { slug: 'one-liner', title: 'The list, in one answer', load: () => import('./chapters/07-one-liner') },
  ],
});
