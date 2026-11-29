import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.list-internals',
  title: 'How list works internally',
  assumes: 'CPython 3.12, 64-bit build (8-byte pointers); sizes measured with sys.getsizeof',
  chapters: [
    { slug: 'array-of-pointers', title: 'A list is an array of pointers', load: () => import('./chapters/01-array-of-pointers') },
    { slug: 'indexing', title: 'Indexing is arithmetic', load: () => import('./chapters/02-indexing') },
    { slug: 'over-allocation', title: 'Room to grow: over-allocation', load: () => import('./chapters/03-over-allocation') },
    { slug: 'amortized-append', title: 'Why append is amortized O(1)', load: () => import('./chapters/04-amortized-append') },
    { slug: 'front-of-list', title: 'The front is expensive: insert(0), pop(0) and deque', load: () => import('./chapters/05-front-of-list') },
    { slug: 'references', title: 'References, not values: the [[0]*3]*3 trap', load: () => import('./chapters/06-references') },
    { slug: 'sort', title: 'list.sort: stable Timsort, powersort merges', load: () => import('./chapters/07-sort') },
    { slug: 'one-liner', title: 'The cost sheet and the interview answer', load: () => import('./chapters/08-one-liner') },
  ],
});
