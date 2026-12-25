import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.design-patterns-overview',
  title: 'Design patterns: what they are, three families',
  assumes: 'Object-oriented classes and SOLID',
  chapters: [{ slug: 'three-shelves', title: 'Three shelves', load: () => import('./chapters/01-three-shelves') }],
});
