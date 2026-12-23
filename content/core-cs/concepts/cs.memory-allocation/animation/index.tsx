import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.memory-allocation',
  title: 'Dynamic allocation: malloc, free and fragmentation',
  assumes: 'a C-style heap allocator (malloc and free)',
  chapters: [{ slug: 'carving-the-heap', title: 'Carving up the heap', load: () => import('./chapters/01-carving-the-heap') }],
});
