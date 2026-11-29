import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.interning-and-caching',
  title: 'Small-int cache and string interning',
  assumes: 'CPython 3.12 (64-bit, default build). Every caching behavior shown is a CPython implementation detail, not a Python language guarantee.',
  chapters: [
    { slug: 'the-hook', title: '256 is 256, but 257 is not', load: () => import('./chapters/01-the-hook') },
    { slug: 'small-int-cache', title: 'The small-int cache: −5 to 256', load: () => import('./chapters/02-small-int-cache') },
    { slug: 'constant-merging', title: 'One compile, shared constants', load: () => import('./chapters/03-constant-merging') },
    { slug: 'string-interning', title: 'String interning', load: () => import('./chapters/04-string-interning') },
    { slug: 'sys-intern', title: 'sys.intern and the dict fast path', load: () => import('./chapters/05-sys-intern') },
    { slug: 'never-is-for-values', title: 'Never use `is` for values', load: () => import('./chapters/06-never-is-for-values') },
  ],
});
