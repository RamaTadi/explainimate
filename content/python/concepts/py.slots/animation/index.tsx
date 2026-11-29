import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.slots',
  title: '__slots__',
  assumes: 'CPython 3.12, 64-bit build (8-byte pointers); byte counts measured on 3.12.3',
  chapters: [
    { slug: 'where-attributes-live', title: 'Where do attributes live?', load: () => import('./chapters/01-where-attributes-live') },
    { slug: 'object-layout', title: 'Inside the object: dict pointer vs fixed slots', load: () => import('./chapters/02-object-layout') },
    { slug: 'slot-descriptors', title: 'Slots are descriptors on the class', load: () => import('./chapters/03-slot-descriptors') },
    { slug: 'measuring', title: 'Measuring the savings honestly', load: () => import('./chapters/04-measuring') },
    { slug: 'inheritance', title: 'Inheritance caveats', load: () => import('./chapters/05-inheritance') },
    { slug: 'weakref-and-dict', title: 'The __weakref__ and __dict__ slots', load: () => import('./chapters/06-weakref-and-dict') },
    { slug: 'dataclass-slots', title: '@dataclass(slots=True)', load: () => import('./chapters/07-dataclass-slots') },
    { slug: 'trade-offs', title: 'Trade-offs and the interview answer', load: () => import('./chapters/08-trade-offs') },
  ],
});
